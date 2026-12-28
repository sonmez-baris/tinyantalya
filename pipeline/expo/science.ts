// The south-east of the Green Zone: hall E and the small white tents, the Children's Science Centre under its blue ball, the lake with its island and
// parasol terraces, the green pond, the palm avenues, the zero-waste workshops in the corner and the woods along the fence. Read off the aerial photograph
// of November 2026, satellite images of summer 2026 and photographs of the Science Centre from 2016.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f3ee, CREAM = 0xf0e6d4, TILE = 0xb4553c, GREEN = 0x3f9f6f, TIMBER = 0xb98a5c, ALONG: P = [0.906, 0.423];

/** The white tents by their corners: south-west, south-east, north-east, north-west. The first is hall E. */
const TENTS: [P, P, P, P][] = [
  [[10892, 14345], [10939, 14326], [10970, 14399], [10922, 14420]], [[10964, 14283], [10998, 14294], [10986, 14328], [10952, 14317]],
  [[11038, 14313], [11070, 14325], [11061, 14355], [11027, 14343]], [[10922, 14249], [10950, 14238], [10964, 14272], [10934, 14283]],
  [[11131, 14359], [11160, 14372], [11150, 14387], [11124, 14379]], [[11012, 14405], [11035, 14384], [11055, 14406], [11032, 14428]],
];
/** The red-roofed houses, and the little green-roofed ones. */
const HOUSES: [P[], number, number][] = [
  [[[10975.4, 14351.9], [10981.1, 14337.1], [11028.7, 14355.5], [11023, 14370.3]], 5.4, TILE], [[[10890.6, 14294.1], [10901.8, 14266], [10913.4, 14270.6], [10902.1, 14298.7]], 4.6, 0xa9503a],
  [[[10919.4, 14253.5], [10908.4, 14249.6], [10919.5, 14218.4], [10930.4, 14222.2]], 4.6, TILE], [[[11034, 14369], [11042, 14366], [11046, 14375], [11038, 14378]], 3.2, 0x8a9a86],
  [[[11067, 14165], [11076, 14163], [11078, 14172], [11069, 14174]], 3.2, 0xa9b8a0],
];
/** The Science Centre: a triangle of rock, its long side to the south; the glass pyramid on its roof; its ball at the north corner. */
const SCI: P[] = [[11059, 14374], [11129.5, 14399.2], [11093.4, 14430.3], [11086, 14422.5], [11074.6, 14417.3], [11064.3, 14421.1], [11062.7, 14401.4], [11068.7, 14398.6]];
const PYRAMID: P[] = [[11071.7, 14385.3], [11102.2, 14396.7], [11083.7, 14412]], APEX: P = [11086, 14398], BALL: P = [11085, 14433];
/** The stream from the pond widens into a lake round an island and runs on to the north-east. */
const STREAM: P[] = [[11001.6, 14257.9], [11015.5, 14254.9], [11003, 14263], [11009, 14270], [11026, 14288], [11045, 14295], [11051, 14303], [11061, 14309], [11076, 14305], [11090, 14302], [11102, 14295], [11116, 14296],
  [11122, 14288], [11129.5, 14283], [11131, 14292], [11137, 14299], [11147, 14296], [11158, 14297], [11166, 14301], [11170, 14310], [11165, 14320], [11158, 14326], [11153, 14340], [11156, 14346], [11161, 14351], [11161, 14360],
  [11170, 14365], [11178, 14372], [11193, 14376], [11202, 14387], [11206, 14391], [11225, 14391], [11234, 14392], [11242, 14400], [11230, 14395], [11215, 14396], [11203, 14391], [11199, 14391], [11192, 14381], [11179, 14379],
  [11169, 14372], [11159, 14362], [11150, 14361], [11143, 14357], [11137, 14350], [11135, 14341], [11134.5, 14334], [11124, 14328], [11113, 14323], [11103, 14316], [11094, 14311], [11083, 14312], [11071, 14313.5], [11063, 14317.6],
  [11056, 14317], [11052, 14310], [11045, 14302], [11023, 14295], [11015, 14293], [11013, 14283], [11008, 14279], [10997, 14272], [10992, 14265], [10996, 14258]];
const ISLE: P[] = curve([[11109, 14311], [11112, 14317], [11119, 14321], [11129, 14324], [11136, 14328.5], [11142, 14326], [11149, 14324], [11151.5, 14319], [11149, 14313], [11144, 14311], [11137, 14311.5], [11132, 14308], [11130, 14303], [11125, 14301], [11119, 14304], [11112, 14306]], 3);
/** The green pond; its south-western tail passes under the neighbours' bridge. */
const POND: P[] = [[10952, 14196], [10959, 14208], [10962, 14220], [10969, 14240], [10976, 14256], [10980, 14266], [10988, 14265], [11004, 14259], [11018, 14252], [11030, 14244], [11037, 14236], [11036, 14229], [11018, 14222], [11000, 14217], [10979, 14207], [10962, 14196]];
/** Brick walks, after the paths on the maps. */
const WALKS: [number, P[]][] = [
  [5, [[10885, 14306], [10908, 14307], [10923, 14300.6], [10938, 14292.4], [10964, 14281], [11016, 14259.5], [11046, 14245.6]]],
  [4.4, [[11000.9, 14340.4], [11036, 14280], [11052, 14253.6]]], [4.4, [[11016.6, 14346], [11049, 14286], [11064, 14260.6]]],
  [5, [[10966, 14328], [10990, 14337], [11016.6, 14346], [11157.7, 14400.2], [11182, 14409.4], [11191.5, 14412.8], [11263, 14436]]],
  [4, [[11032, 14198], [11044, 14189], [11060.5, 14185], [11082, 14187], [11119, 14206], [11178, 14232], [11191, 14240], [11202, 14259], [11205, 14285], [11194, 14315]]],
  [3, [[11016, 14259.5], [11025, 14271], [11036, 14280], [11049, 14286], [11067, 14289.5], [11084, 14287.6], [11101, 14281], [11114, 14269.5], [11124, 14255], [11129, 14240], [11130, 14225], [11127, 14210]]],
  [3, [[11119, 14206], [11095, 14218]]], [3.4, [[10940.9, 14226], [10959, 14268.5], [10964, 14281], [10990, 14337]]], [3, [[10931.5, 14204], [10941, 14226], [10925, 14265], [10908, 14307]]],
  [5, [[11150, 14413], [11140.6, 14420], [11128, 14430.5], [11112, 14439], [11093, 14442], [11073, 14442.7], [11052, 14437], [11035.5, 14428], [11026.6, 14421], [11006, 14402], [10993, 14386], [10971, 14364], [10965, 14355.6], [10953, 14331], [10945.5, 14310], [10938, 14292]]],
  [3, [[11191.5, 14413], [11203, 14410], [11210, 14405], [11221, 14388], [11223, 14374], [11220, 14364.5], [11221, 14359], [11231.5, 14344], [11233, 14332], [11229, 14327], [11223, 14322.5], [11221, 14310], [11224, 14298], [11220, 14293], [11205, 14285], [11162.5, 14268], [11139, 14260], [11109, 14248], [11097, 14245]]],
  [2.6, [[11138.9, 14270], [11138, 14278], [11142, 14284], [11156, 14294], [11170, 14296.5], [11177, 14305], [11176, 14315.5], [11168, 14329], [11166.5, 14340], [11176, 14350.5], [11187, 14355], [11202, 14367], [11211, 14367], [11220, 14364.5]]],
  [2.6, [[11187, 14355], [11187, 14347], [11191.5, 14336], [11198, 14328], [11197, 14318], [11190.6, 14312.6], [11177.6, 14310]]], [2.6, [[11176, 14350.5], [11158, 14400]]],
  [2.2, [[11087, 14257], [11101, 14281]]], [2.2, [[11100.7, 14281], [11111, 14281], [11128, 14278.5], [11139, 14270], [11143, 14261]]], [2.4, [[11035.5, 14428], [11044, 14421], [11063.6, 14412]]],
];
/** The round walk among the palms. */
const RING: P = [11072, 14233], R = 27.5;
/** Palms in file, on both sides of the walks and across the grove. */
const PALMS: P[][] = [
  [[10996, 14335], [11024, 14287], [11046, 14250]], [[11009, 14343], [11040, 14288], [11058, 14257]], [[11022, 14346], [11054, 14288], [11071, 14263]],
  [[11044, 14244], [11056, 14222], [11068, 14198]], [[11055, 14249], [11067, 14227], [11083, 14198]], [[11067, 14252], [11080, 14230], [11090, 14215]], [[11002, 14208], [11020, 14214], [11040, 14224], [11046, 14236]], [[11010, 14197], [11030, 14204], [11042, 14211]],
  [[11030, 14345], [11060, 14355], [11100, 14370], [11130, 14382], [11154, 14393]], [[11036, 14355], [11056, 14363]],
  [[11134, 14398], [11150, 14407], [11178, 14418], [11215, 14430], [11255, 14443]], [[11160, 14395.5], [11192, 14406], [11228, 14418], [11258, 14428]], [[11132, 14420], [11152, 14430]],
  [[11152, 14391], [11164, 14352], [11178, 14310]], [[11162, 14396], [11176, 14352], [11190, 14313], [11196, 14293]], [[11178, 14298], [11192, 14290], [11204, 14291], [11230, 14301], [11256, 14310]],
  [[11060, 14194], [11100, 14201], [11140, 14222]], [[11146, 14286], [11170, 14283], [11192, 14283]],
];
/** Woods along the southern fence, planted in rows, and along the eastern. */
const BELT: P[] = [[11075, 14168], [11092, 14145], [11253, 14208], [11272, 14235], [11280, 14268], [11276, 14292], [11262, 14292], [11257, 14262], [11263, 14247], [11250, 14240], [11232, 14231], [11210, 14222], [11192, 14216], [11170, 14201], [11140, 14196], [11110, 14180], [11090, 14178]];
const EAST: P[] = [[11213, 14301], [11245, 14312], [11275, 14310], [11263, 14424], [11240, 14427], [11236, 14405], [11245, 14395], [11232, 14368], [11250, 14350], [11236, 14330], [11228, 14314], [11213, 14318]];
/** The zero-waste workshops' yard, and the ground where the Science Centre's dinosaurs stand. */
const YARD: P[] = [[11204, 14271], [11211, 14283], [11240, 14292], [11254, 14288], [11261, 14270], [11263, 14250], [11252, 14241], [11232, 14233], [11212, 14227], [11207, 14240], [11203, 14260]];
const DINOS: P[] = [[11038, 14384], [11058, 14378], [11067, 14399], [11062, 14418], [11046, 14420], [11036, 14402]];
/** The open ground before the rock face, and the paved yards among the western tents. */
const FRONT: P[] = [[11056, 14360], [11132, 14386], [11130, 14401], [11058, 14375]];
const FORECOURT: P[] = ccw([[10879, 14299], [10869, 14401], [10885, 14421], [11000, 14421], [11000, 14388], [10992, 14378], [10980, 14372], [10976, 14362], [10992, 14340], [10998, 14296], [11001, 14281], [10985, 14270], [10975, 14262], [10962, 14232], [10948, 14220], [10930, 14208], [10904, 14236], [10888, 14266]]);
/** The little amphitheatre with yellow seats beside the round walk, and the dark-roofed pavilion by it. */
const SEATS: P = [11101, 14236], SEAT_U: P = [0.86, 0.51], PAV: P = [11137, 14250], PAV_U: P = [0.6, 0.8];
/** The parasols of the lake terraces: place, radius, cloth. */
const LILAC = 0xd9dbe8, YELLOW = 0xeecb84, SAGE = 0xd6d8aa;
const PARASOLS: [number, number, number, number][] = [
  [11112.8, 14355.2, 2.7, LILAC], [11102.7, 14349, 2.6, LILAC], [11110.3, 14342, 2.6, LILAC], [11114, 14338.5, 2.6, LILAC], [11098.3, 14338.2, 2.7, LILAC], [11133.5, 14344.2, 2.7, LILAC], [11131.5, 14339.2, 2.6, LILAC], [11116, 14328.7, 2.6, LILAC], [11107.3, 14323.3, 2.6, LILAC],
  [11100.3, 14356.5, 2.1, YELLOW], [11093.7, 14350.4, 2.1, YELLOW], [11106.4, 14351.4, 2.1, YELLOW], [11101, 14344.6, 2.1, YELLOW], [11113.5, 14345.6, 2.1, YELLOW], [11121.4, 14344.2, 2.1, YELLOW], [11122.4, 14340.4, 2.1, YELLOW], [11104.6, 14339.8, 2.2, SAGE], [11127.8, 14335, 2.1, SAGE],
  [11099.2, 14351.8, 1.5, SAGE], [11109.7, 14347.8, 1.7, SAGE], [11107, 14345, 1.6, SAGE], [11108.3, 14337.8, 1.5, SAGE], [11114, 14333.5, 1.5, CREAM], [11119, 14338.5, 1.5, CREAM], [11121.8, 14334.2, 1.6, SAGE], [11110.5, 14330.2, 1.5, CREAM], [11114.5, 14350, 1.3, CREAM],
  [11172.8, 14321, 2.6, LILAC], [11175.2, 14308.5, 2.7, LILAC], [11180, 14307.8, 2.4, LILAC], [11167.5, 14296.5, 2.6, LILAC],
  [11176.2, 14316.2, 1.9, CREAM], [11174.5, 14302.8, 1.7, SAGE], [11171.3, 14298.7, 1.6, SAGE], [11178.3, 14300.7, 2.1, YELLOW], [11181.5, 14313.5, 1.5, CREAM],
];
const nearPalms = (x: number, y: number) => PALMS.some(l => l.some((b, i) => { if (!i) return false; const a = l[i - 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < 4.5; }));

/** A tent hall: white walls, a roof of small peaks in bays, doors and a green banner on the side towards the reader. */
function tent(s: Stage, [a, b, c, d]: [P, P, P, P], h: number, seed: number) {
  const { prism, box, heightAt, plain } = s, g = heightAt((a[0] + c[0]) / 2, (a[1] + c[1]) / 2), at = (i: number, j: number): P => [a[0] + (b[0] - a[0]) * i + (d[0] - a[0]) * j + (c[0] - d[0] - b[0] + a[0]) * i * j, a[1] + (b[1] - a[1]) * i + (d[1] - a[1]) * j + (c[1] - d[1] - b[1] + a[1]) * i * j];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.hypot(d[0] - a[0], d[1] - a[1]), nx = Math.round(l / 5.6), ny = Math.round(w / 5.6), u = unit(a, b), v = unit(a, d);
  prism([a, b, c, d], g - 1, g + h, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xeeede7, rc: 0xe4e3dd });
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) prism([at(i / nx, j / ny), at((i + 1) / nx, j / ny), at((i + 1) / nx, (j + 1) / ny), at(i / nx, (j + 1) / ny)], g + h - 0.1, g + h + 0.3, { roof: Roof.HIP, slope: 0.34, wc: 0xdcdcd6, rc: (i + j) & 1 ? 0xf7f6f1 : WHITE });
  // the frame's posts, the doors, the banner and lamps over the doors
  for (let k = 0; k <= nx; k++) { const q = at(k / nx, 0); box(q[0] + u[1] * 0.2, q[1] - u[0] * 0.2, u, 0.35, 0.35, g, g + h, plain(0xc9ccca)); }
  for (const t of [0.24, 0.7]) { const q = at(t, 0); box(q[0] + u[1] * 0.25, q[1] - u[0] * 0.25, u, 3.4, 0.3, g, g + 3.2, plain(0x44525c, 0x44525c, { neon: 0xffd48a })); box(q[0] + u[1] * 0.9, q[1] - u[0] * 0.9, u, 4.4, 1.4, g + 3.4, g + 3.65, plain(0xe9ebea)); }
  { const q = at(0.47, 0); box(q[0] + u[1] * 0.3, q[1] - u[0] * 0.3, u, Math.min(12, l * 0.32), 0.25, g + 3.6, g + 5.6, plain(GREEN, GREEN, { neon: 0x2f8f62 })); box(q[0] + u[1] * 0.46, q[1] - u[0] * 0.46, u, Math.min(7, l * 0.18), 0.1, g + 4.3, g + 4.9, plain(0xffffff)); }
  // air units along the western wall
  for (let k = 0; k < 3; k++) { const q = at(0, 0.2 + k * 0.28); box(q[0] - v[1] * 1.6, q[1] + v[0] * 1.6, v, 3, 1.6, g, g + 1.8 + (hash(seed, k, 3101) < 0.5 ? 0.4 : 0), plain(0xb9bec1, 0xd9dcdb)); }
}

/** A dinosaur of the Science Centre's garden, facing along `u`: a long-necked hunter, or a horned one on four legs. */
function dino(s: Stage, q: P, u: P, horned: boolean) {
  const g = s.heightAt(...q), n: P = [-u[1], u[0]], c = horned ? 0x736a60 : 0x5f6b3a, k = 1.3, at = (f: number, e: number, z: number): [number, number, number] => [q[0] + (u[0] * f + n[0] * e) * k, q[1] + (u[1] * f + n[1] * e) * k, g + z * k];
  const limb = (a: [number, number, number], b: [number, number, number], r0: number, r1: number, col = c) => s.add({ k: "limb", from: a, to: b, r0: r0 * k, r1: r1 * k, c: col, dark: true });
  s.boulder(q[0], q[1], 3, 3200, [0x8f8578, 0xa0968a]);
  const z = horned ? 1.9 : 3;
  limb(at(-1.6, 0, z + 0.3), at(1.2, 0, z + (horned ? 0.2 : 0.9)), 1.25, 1);
  limb(at(-1.6, 0, z + 0.3), at(-5, 0, horned ? 1 : 1.8), 0.8, 0.15);
  for (const e of [-0.8, 0.8]) for (const f of horned ? [-1.4, 1] : [-0.6]) limb(at(f, e, z), at(f + 0.4, e * 1.1, 0.5), 0.55, 0.3);
  if (horned) { limb(at(1.2, 0, 2.2), at(2.8, 0, 2), 0.85, 0.6); limb(at(2, 0, 2.6), at(2.2, 0, 2.8), 1.35, 1.1, 0x857a6c); for (const e of [-0.45, 0.45]) limb(at(2.6, e, 2.5), at(4.2, e * 1.4, 3.6), 0.18, 0.05, 0xf0e6d0); limb(at(3, 0, 2), at(3.7, 0, 2.5), 0.2, 0.05, 0xf0e6d0); }
  else { limb(at(1, 0, z + 0.9), at(2.2, 0, z + 3.4), 0.75, 0.5); limb(at(2.1, 0, z + 3.5), at(4, 0, z + 3.2), 0.75, 0.32); limb(at(2.4, 0, z + 2.9), at(3.6, 0, z + 2.3), 0.28, 0.15); for (const e of [-0.7, 0.7]) limb(at(1.2, e, z + 0.5), at(2.2, e, z), 0.22, 0.12); }
}

function draw(s: Stage) {
  const { prism, turn, box, rod, block, canopy, table, board, boulder, bush, heightAt, clear, plain, add, on, palm, tree, person, crowd, playground, hedge, flags, coach, car, solar, slide, lamp } = s;
  const tri = (a: P, b: P, c: P, za: number, zb: number, zc: number): [number, number, number] => { const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), p = ((zb - za) * (c[1] - a[1]) - (zc - za) * (b[1] - a[1])) / d, q = ((zc - za) * (b[0] - a[0]) - (zb - za) * (c[0] - a[0])) / d; return [p, q, za - p * a[0] - q * a[1]]; };
  TENTS.forEach((t, i) => tent(s, t, i ? 6.2 : 7.4, 3100 + i));
  // ---- the houses: cream walls, arched windows, tiled hip roofs
  for (const [p, h, rc] of HOUSES) { const z = block(ccw(p), h, CREAM, rc, { wall: h > 4 ? Wall.PALACE : Wall.PLAIN, roof: Roof.HIP, slope: 0.36, floor: 4.4 }); if (h > 4) { const [a, b] = [ccw(p)[0], ccw(p)[1]], u = unit(a, b); box((a[0] + b[0]) / 2 + u[1], (a[1] + b[1]) / 2 - u[0], u, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.6, 2, z + 2.9, z + 3.15, plain(0x8a6242, 0xa9503a)); } }
  // ---- the Children's Science Centre: rock strata stepping in from the south, a dark roof with its glass pyramid, the blue ball
  { const g = heightAt(11090, 14400), n: P = [-0.338, 0.941], STRATA = [0x9c7456, 0x85603f, 0xab8766, 0x906b4b, 0xb4946f, 0x7f5c40], south = (k: number) => SCI.map(([x, y], i): P => (i < 2 ? [x + n[0] * k * 1.25 + (i ? -k * 0.7 : k * 0.5), y + n[1] * k * 1.25] : [x, y]));
    /** A point of the south face's ledge `k`, `t` of the way along it. */
    const face = (k: number, t: number): P => { const r = south(k); return [r[0][0] + (r[1][0] - r[0][0]) * t, r[0][1] + (r[1][1] - r[0][1]) * t]; };
    STRATA.forEach((c, k) => {
      // each ledge ragged in its own way along the south
      const r = south(k), ledge = [r[0], ...Array.from({ length: 13 }, (_, i): P => { const q = face(k, (i + 1) / 14), e = (hash(k, i, 3304) - 0.5) * 1.5; return [q[0] + n[0] * e, q[1] + n[1] * e]; }), ...r.slice(1)];
      prism(ledge, k ? g + k * 2 - 0.3 : g - 1, g + k * 2 + 2, plain(c, [0xbd9c78, 0xa98763][k % 2], { bright: false }));
    });
    // slanting ribs of dark and pale rock down the face, lumps of it, shrubs on the ledges, boulders along the crest
    for (let k = 0; k < 44; k++) { const t = hash(k, 3305) * 0.9, f = k % 4, p = face(f, t), q = face(f + 2, t + 0.035 + hash(k, 3306) * 0.04); add({ k: "limb", from: [p[0], p[1] - 0.5, g + f * 2 + 0.4], to: [q[0], q[1] - 0.4, g + f * 2 + 4.2], r0: 0.2 + hash(k, 3307) * 0.2, r1: 0.1, c: [0x7a583c, 0xbc9b76, 0x8f6c4c][k % 3], dark: true }); }
    for (let k = 0; k < 46; k++) { const f = k % 6, q = face(f, hash(k, 3308)); box(q[0], q[1] - 0.3, [0.94, 0.33], 1 + hash(k, 3309) * 2.4, 1.1, g + f * 2 + 0.6, g + f * 2 + 1.4 + hash(k, 3311) * 0.9, plain(STRATA[(k * 5) % 6], 0xbfa07c, { bright: false })); }
    for (let k = 0; k < 22; k++) { const f = 1 + (k % 5), q = face(f, hash(k, 3301)); bush(q[0], q[1] + 0.45, 0.7 + hash(k, 3302) * 0.55, 3300 + k, g + f * 2 + 0.1); }
    const top = south(5);
    prism(offset(top, -1.2), g + 12, g + 12.3, plain(0x3a4354, 0x414b5e, { bright: false }));
    for (let i = 0; i < top.length; i++) { const a = top[i], b = top[(i + 1) % top.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 1; d < l; d += 3) { const t = d / l, r = 0.7 + hash(i, Math.round(d), 3303) * 0.7; box(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, unit(a, b), 2.2 + r, r + 0.3, g + 11.4, g + 12.5 + r, plain(i % 2 ? 0xa9886a : 0x93745a, 0xb49a7c)); } }
    solar([[11100, 14392], [11120, 14400], [11094, 14423], [11089, 14413], [11104, 14399]], g + 12.3, [0.92, 0.39], 2.4);
    for (let k = 0; k < 9; k++) box(11067 + k * 0.9, 14390 + k * 3.1, [0.28, 0.96], 1.8, 1.6, g + 12.3, g + 13.5, plain(0xe9ebea, 0xf4f4f0));
    for (let i = 0; i < 3; i++) { const a = PYRAMID[i], b = PYRAMID[(i + 1) % 3]; prism([a, b, APEX], g + 12.2, g + 17.2, { wall: Wall.GLASS, roof: Roof.SLAB, plane: tri(a, b, APEX, g + 12.6, g + 12.6, g + 17.2), wc: 0x2c3c52, rc: [0x35496a, 0x40567a, 0x2b3b56][i], neon: 0x34627f }); }
    for (const a of PYRAMID) { add({ k: "limb", from: [a[0], a[1], g + 12.8], to: [APEX[0], APEX[1], g + 17.4], r0: 0.22, r1: 0.22, c: 0xcfd6da, dark: true }); }
    for (let i = 0; i < 3; i++) { const a = PYRAMID[i], b = PYRAMID[(i + 1) % 3]; rod(a, g + 12.8, b, g + 12.8, 0.2, 0xcfd6da); for (const t of [0.33, 0.67]) rod([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], g + 12.8, APEX, g + 17.3, 0.08, 0x8d9aa6); }
    // the ball on its black legs
    { const r = 7, c = g + 13, prof: P[] = Array.from({ length: 13 }, (_, k): P => { const a = -1.5708 + (k / 12) * 3.1416; return [c + Math.sin(a) * r, Math.max(0.3, Math.cos(a) * r)]; }); add({ k: "lathe", x: BALL[0], y: BALL[1], prof, tex: 0, c: 0x3f9fca, seed: 3310, neon: 0x2f7fc8 }); for (const [e, f] of [[-4, -3], [4, -3], [-3, 4], [3, 4]]) rod([BALL[0] + e, BALL[1] + f], g, [BALL[0] + e * 0.7, BALL[1] + f * 0.7], c - 3, 0.45, 0x2b3036); }
    // the white arch over the door in the western face, the dinosaurs on the lawn before it
    { const a: P = [11058.6, 14378], b: P = [11067.6, 14397], o: P = [-0.9, 0.43]; let was: [number, number, number] | undefined; for (let k = 0; k <= 12; k++) { const t = k / 12, p: [number, number, number] = [a[0] + (b[0] - a[0]) * t + o[0] * 2.4, a[1] + (b[1] - a[1]) * t + o[1] * 2.4, g + Math.sin(t * 3.1416) * 7.4]; if (was) add({ k: "limb", from: was, to: p, r0: 0.75, r1: 0.75, c: 0xf6f4ee }); was = p; } box((a[0] + b[0]) / 2 + o[0] * 0.3, (a[1] + b[1]) / 2 + o[1] * 0.3, unit(a, b), 11, 0.6, g, g + 4.4, plain(0x2e3c48, 0x2e3c48, { neon: 0xffd48a })); }
    dino(s, [11051, 14388], [-0.98, -0.2], false); dino(s, [11058, 14417], [-0.4, -0.92], true);
  }
  // ---- the lake terraces: flat round parasols with tables under them, stepped timber stands and pale platforms round them
  for (const [i, [x, y, r, c]] of PARASOLS.entries()) { const z = heightAt(x, y), h = r > 2.3 ? 3.3 : r > 1.8 ? 2.8 : 2.2; if (!on([x, y])) continue; turn(x, y, [[z, 0.12], [z + h, 0.1]], 0xd9d3c6); add({ k: "lathe", x, y, prof: [[z + h, r * 0.95], [z + h + 0.18, r], [z + h + 0.55, 0.15]], tex: 0, c, seed: 3400 + i, neon: c === LILAC ? 0x6e6a8c : c === YELLOW ? 0xb98a44 : 0x8c8450 }); if (r > 1.8) table([x + 1.1, y - 0.5], 0xf8f6f0, i); if (i % 3 === 0) person(x - 1.2, y - 1, 3400 + i); }
  // small lights along the foot of the rock face, round the island and on the yard's posts
  for (let k = 0; k < 11; k++) { const x = 11062 + k * 6.5, y = 14373.6 + k * 2.36; box(x, y, [0.94, 0.33], 1, 0.5, heightAt(x, y), heightAt(x, y) + 0.5, plain(0x6b5a48, 0xffd9a0, { neon: 0xffc070 })); }
  for (let i = 0; i < ISLE.length; i += 5) { const [x, y] = ISLE[i], z = heightAt(11128, 14314); box(x, y, [1, 0], 0.6, 0.6, z, z + 1, plain(0xd9d3c6, 0xfff0c8, { neon: 0xffd48a })); }
  for (const [x, y] of [[11209, 14274], [11240, 14289], [11258, 14268], [11247, 14238], [11212, 14231]] as P[]) { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 7, 0.14, 0xd9dcdb); box(x, y, ALONG, 1.3, 0.8, z + 6.9, z + 7.4, plain(0x3a4350, 0x4c555b, { neon: 0xfff0d0 })); }
  const stand = (l: P[], rows: number, w = 1.1) => { for (let k = 0; k < rows; k++) for (let i = 0; i + 1 < l.length; i++) { const u = unit(l[i], l[i + 1]), n: P = [-u[1], u[0]], d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]), x = (l[i][0] + l[i + 1][0]) / 2 + n[0] * k * w, y = (l[i][1] + l[i + 1][1]) / 2 + n[1] * k * w, z = heightAt(x, y); box(x, y, u, d + 0.3, w, z - 0.3, z + 0.35 * (k + 1), plain(k % 2 ? 0xb9926a : 0xc9a57c, k % 2 ? 0xc6a47a : 0xdab98e)); } };
  stand([[11090, 14362], [11100, 14361], [11108, 14360], [11115, 14358], [11120, 14355.5], [11127, 14353.5]], 4);
  stand([[11100, 14325], [11094, 14334], [11088, 14340], [11085, 14349], [11081.5, 14355]], 4);
  stand([[11152.5, 14290], [11161, 14291.5], [11170, 14292], [11181, 14296]], 4);
  { const deck = (p: P[], h: number) => { const z = heightAt(...p[0]); prism(ccw(p), z - 0.5, z + h, plain(0xd9cfbc, 0xe6dccb)); for (const q of thick(p.slice(1, 4), 0.35, false)) prism(q, z + h, z + h + 0.8, plain(0xf0ebe0)); };
    deck([[11098, 14366], [11104.5, 14369.5], [11114, 14368.5], [11119, 14365], [11122.5, 14360], [11119, 14359.5], [11110, 14363.5], [11100, 14363.5]], 1.4);
    deck([[11081, 14343], [11080.5, 14339], [11083, 14333], [11089, 14330], [11093, 14332], [11086, 14337], [11084.5, 14343]], 1.3);
    deck([[11160, 14288], [11163, 14285.5], [11175, 14287], [11182, 14293], [11178, 14292.5], [11169, 14290]], 1.1); }
  // ---- water things: lily mats and reeds, rocks round the pond and the island, its little jets
  for (const [x, y, rx, ry] of [[11154.5, 14335, 2.2, 7], [11157, 14325, 2.6, 3], [11155, 14312, 1.8, 1.6]] as [number, number, number, number][]) { const z = heightAt(x, y); prism(Array.from({ length: 11 }, (_, i): P => { const a = (i / 11) * 6.2832, q = 0.75 + hash(x, i, 3501) * 0.45; return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]; }), z - 0.2, z + 0.12, plain(0x4f7f3a, 0x6b9a48)); }
  { const z = heightAt(11128, 14314); prism(ISLE, z - 0.6, z + 0.35, plain(0xc9bda8, 0x5f9440)); prism(offset(ISLE, -1.7), z + 0.3, z + 0.7, plain(0x548a38, 0x6fa648)); }
  walk([...ISLE, ISLE[0]], 4.2, 1, (x, y) => boulder(x, y, 0.7 + hash(x, y, 3502) * 0.6, Math.round(x + y), [0xc9bda8, 0xb4a892]));
  for (const [x, y, r, k] of [[11115, 14311, 3, 0], [11120, 14315, 2.4, 1], [11127, 14317, 3.2, 0], [11136, 14318, 2.2, 2], [11143, 14317, 2.6, 1], [11147, 14320, 1.8, 2], [11121, 14307, 2, 2]]) tree([x, y], r, k === 2 ? "bush" : k ? "leaf" : "pine", 3510 + Math.round(x));
  walk([...POND.slice(0, 16), POND[0]], 2.7, 0.5, (x, y, _dx, _dy, at) => { if (y > 14199) boulder(x + (hash(at, 3503) - 0.5) * 1.4, y + (hash(at, 3504) - 0.5) * 1.4, 0.7 + hash(at, 3505) * 0.8, Math.round(at), [0xb9ae9c, 0xa89c8a, 0xcabfac]); });
  { const z = heightAt(11000, 14236); for (let k = 0; k < 7; k++) { const x = 10982 + k * 7, y = 14228 + k * 2.6; turn(x, y, [[z, 0.5], [z + 1.6, 0.16], [z + 2.4, 0.3]], 0xe2f7fb); } }
  // the wooden steps over the head of the pond, a footbridge over the stream, another to the island's walk
  for (let k = 0; k < 9; k++) { const x = 10995.5 + k * 1.25, y = 14269.6 - k * 0.55, z = heightAt(x, y); box(x, y, unit([10995, 14270], [11006, 14265]), 1.1, 6, z, z + 0.2 + k * 0.06, plain(TIMBER, k % 2 ? 0xc6a075 : 0xb99266)); }
  s.footbridge([11033, 14286], [11024, 14298], 3.6, 0.9);
  s.footbridge([11056, 14305], [11050, 14322], 3, 0.8);
  // ---- the little amphitheatre: tiers of yellow seats in a white shell, a round stage before them
  { const u = SEAT_U, n: P = [-u[1], u[0]], at = (a: number, b: number): P => [SEATS[0] + u[0] * a + n[0] * b, SEATS[1] + u[1] * a + n[1] * b], z = heightAt(...SEATS);
    for (let k = 0; k < 6; k++) { box(...at(12.5, k * 1.6 + 2), u, 23, 1.7, z - 0.4, z + 0.4 + k * 0.5, plain(0xe9e6de, 0xd9d5ca)); for (let i = 0; i < 6; i++) box(...at(3.4 + i * 3.65, k * 1.6 + 1.9), u, 3, 1.1, z + 0.4 + k * 0.5, z + 0.75 + k * 0.5, plain(0xd9961e, 0xf2bb2e)); }
    for (let i = 0; i <= 6; i++) add({ k: "limb", from: [...at(1.6 + i * 3.65, 1.4), z + 1.3], to: [...at(1.6 + i * 3.65, 10.4), z + 4], r0: 0.18, r1: 0.18, c: 0x8a3a24, dark: true });
    box(...at(12.5, 11.8), u, 25, 1.2, z - 0.4, z + 4.6, plain(0xd9dcdb, 0xfaf9f6));
    for (const e of [0, 25]) for (let k = 0; k < 5; k++) box(...at(e, 2.4 + k * 2), u, 1.2, 2.1, z - 0.4, z + 1.2 + k * 0.75, plain(0xe9ebea, 0xfaf9f6));
    prism(ccw([at(-1, 1), at(26, 1), at(22, -3.6), at(12, -5.4), at(2, -3.6)]), z - 0.5, z + 0.5, plain(0xd9d3c6, 0xf0ebe0));
    for (const a of [1, 24]) { rod(at(a, -2), z, at(a, -2), z + 5.5, 0.14, 0xe9ebea); box(...at(a, -2), u, 1, 0.7, z + 5.4, z + 6, plain(0x3a4350, 0x3a4350, { neon: 0xffe6b0 })); }
    crowd(ccw([at(2, -12), at(24, -12), at(24, -5), at(2, -5)]), 14, 3600); }
  // ---- the pavilion beside it: a dark roof over a front of pale blue and colours
  { const u = PAV_U, n: P = [u[1], -u[0]], at = (a: number, b: number): P => [PAV[0] + u[0] * a + n[0] * b, PAV[1] + u[1] * a + n[1] * b], z = heightAt(...PAV);
    box(...PAV, u, 26, 9.6, z - 0.6, z + 4.4, { wall: Wall.GLASS, wc: 0xcfe3e8, rc: 0x2f3944 }); box(...at(0, 0.6), u, 28, 12, z + 4.4, z + 4.9, plain(0x35414c, 0x2f3944));
    for (let i = 0; i < 9; i++) box(...at(-11 + i * 2.75, 6.3), u, 2.5, 0.2, z, z + 2.6, plain([0x8fd0e0, 0xf4f4f0, 0xe58fa8, 0xbfe6ee, 0x9fd08a][i % 5], 0xf4f4f0, { airy: true }));
    for (let i = 0; i < 3; i++) box(...at(-8 + i * 8, 0), u, 4.6, 0.3, z + 4.9, z + 5.1, plain(0x8d979c, 0x6f7d86)); }
  // ---- the zero-waste workshop centre: a long low hall, its dark canopy, sorting bins, work tables and the red truck in the yard
  { const u = ALONG, z = heightAt(11222, 14268), m: P = [11221, 14270];
    box(...m, u, 38, 13, z - 0.8, z + 4.8, { wall: Wall.RIBBON, wc: 0xd9d3c4, rc: 0xdedad0, floor: 4.6 });
    for (const e of [-6.6, 6.6]) box(m[0] - u[1] * e, m[1] + u[0] * e, u, 38.4, 0.5, z + 4.8, z + 5.25, plain(0x6a7076, 0x7d848a));
    for (const e of [-19, 19]) box(m[0] + u[0] * e, m[1] + u[1] * e, u, 0.5, 13.6, z + 4.8, z + 5.25, plain(0x6a7076, 0x7d848a));
    for (let i = 0; i < 4; i++) box(m[0] - 12 + i * 8.2, m[1] - 5.6 + i * 3.8, u, 3, 2.2, z + 4.8, z + 5.6, plain(0xb9bec1, 0xd9dcdb));
    board(11219, 14256.5, z + 3.1, "SIFIR ATIK", 1.2, 0xffffff, GREEN);
    const c: P = [11235, 14254.5]; for (const a of [-12.5, 0, 12.5]) for (const b of [-4.6, 4.6]) { const q: P = [c[0] + u[0] * a - u[1] * b, c[1] + u[1] * a + u[0] * b]; rod(q, heightAt(...q), q, z + 3.6, 0.14, 0x3a4350); }
    box(...c, u, 26, 10, z + 3.6, z + 3.95, plain(0x333d47, 0x46525e, { airy: true }));
    for (let i = 0; i < 5; i++) { const a = -9 + i * 4.6; table([c[0] + u[0] * a, c[1] + u[1] * a - 1], [0xc9a57c, 0xd9d3c6][i % 2], 0.43); person(c[0] + u[0] * a + 1.4, c[1] + u[1] * a - 3, 3700 + i); }
    // the gateway of dark timber at the western end
    for (const b of [-5, 0, 5]) rod([11201 - u[1] * b, 14261 + u[0] * b], z, [11201 - u[1] * b, 14261 + u[0] * b], z + 4.4, 0.25, 0x3f342c); box(11201, 14261, [-0.423, 0.906], 11.6, 1.6, z + 4.4, z + 4.9, plain(0x4b4038, 0x5a4c42));
    // the truck: red cab and body
    box(11243.5, 14268, [0.5, -0.866], 6.4, 3, z + 0.7, z + 3.3, plain(0xa8332a, 0xc0433a)); box(11246, 14263.6, [0.5, -0.866], 2.4, 2.9, z + 0.6, z + 2.9, plain(0xc8372d, 0xe05a4c)); for (const [x, y] of [[11242, 14269], [11245, 14264]] as P[]) box(x, y, [0.5, -0.866], 1.2, 3.3, z, z + 1.1, plain(0x23282c, 0x2d3338));
    // the sorting stations, one colour a kind of waste
    for (let i = 0; i < 10; i++) { const q: P = [11213 + i * 2.5, 14244 + i * 0.9], col = [0x2f6fae, 0xf0c33c, 0x3f9a4f, 0xd23b2e, 0x8a6242][i % 5]; box(q[0], q[1] - 3, u, 1.6, 1.4, heightAt(...q), heightAt(...q) + 1.4, plain(col, col)); box(q[0], q[1] - 3, u, 1.7, 1.5, heightAt(...q) + 1.4, heightAt(...q) + 1.55, plain(0x4b5258)); }
    // compost boxes, pallets and planting tables, a rack of panels
    for (let i = 0; i < 4; i++) { const x = 11246 + i * 3.4, y = 14282 + i * 0.4, g = heightAt(x, y); box(x, y, u, 2.6, 2.6, g, g + 1.2, plain(0x8a6242, 0x5a4634)); }
    for (let i = 0; i < 5; i++) { const x = 11211 + i * 4.2, y = 14279 + i * 2, g = heightAt(x, y); box(x, y, u, 3, 1.5, g, g + 0.9, plain(TIMBER, i % 2 ? 0x5f8a3a : 0x6b9a48)); }
    solar([[11247, 14246], [11258, 14251], [11255, 14259], [11244, 14254]], heightAt(11250, 14252) + 0.8, u, 2.4);
    coach(11213, 14233.5, u, 6, 0xf4f5f3); car(11222, 14237, u, 3710, 0xf4f4f0);
    canopy(rect([11250, 14274], u, 7, 5), 3, GREEN, { roof: Roof.TENT, slope: 0.4 }); crowd(YARD, 16, 3720);
  }
  // the eastern service gate on the drive into the yard
  for (const [x, y] of [[11280, 14302], [11279, 14312.5]] as P[]) { const z = heightAt(x, y); box(x, y, [1, 0], 1.2, 1.2, z - 0.5, z + 3.6, plain(GREEN, 0xf4f4f0)); lamp([x - 1.2, y], 4); }
  { const z = heightAt(11276, 14307); box(11274.5, 14303.5, [0.33, 0.944], 2.4, 2.4, z, z + 2.6, { wall: Wall.GLASS, wc: WHITE, rc: GREEN }); }
  // ---- the eastern gardens: the house with white walls, long glasshouses, earth huts and a channel, beds of the regions
  for (const [p, h, wc, rc, hip] of [[[[11209, 14384], [11219, 14380], [11223, 14390], [11213, 14394]], 4.2, 0xd9c4a8, 0x9a8f86, 0], [[[11219.5, 14385], [11228, 14387], [11226, 14399], [11218, 14397]], 6.8, 0xf6f4ee, 0xe9e6de, 0], [[[11211, 14375], [11218, 14373], [11220, 14379], [11213, 14381]], 3.4, CREAM, 0xb4745a, 1], [[[11228, 14390], [11233, 14391], [11232, 14398], [11227, 14397]], 3.6, 0xf0ede6, 0xd9d4ca, 0]] as [P[], number, number, number, number][]) { block(ccw(p), h, wc, rc, hip ? { roof: Roof.HIP, slope: 0.4 } : { wall: Wall.SCHOOL, floor: 3.2 }); }
  for (const [a, b] of [[[11182, 14359], [11205, 14375]], [[11184, 14367], [11193, 14373]]] as P[][]) for (const q of thick([a, b], 3.4, false)) { const z = heightAt(...a); prism(q, z - 0.4, z + 2.4, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE, wc: 0xb6cbd0, rc: 0x9fb8c2, neon: 0x6f8f7a }); }
  for (const [x, y, r] of [[11190, 14357, 3], [11198, 14361, 2.6], [11203, 14368, 2.2], [11183, 14353, 2]]) { const z = heightAt(x, y); turn(x, y, [[z, r], [z + r * 0.5, r * 0.95], [z + r * 0.85, r * 0.55], [z + r, 0.2]], 0xa87a54); box(x, y - r, [1, 0], 1, 0.4, z, z + 1.4, plain(0x4a3628)); }
  for (const q of thick([[11185, 14379], [11193, 14382], [11201, 14381]], 2.2, false)) { const z = heightAt(11193, 14381); prism(q, z - 0.3, z + 0.5, plain(0x2f6fae, 0x3f86c0)); }
  for (const q of thick([[11235, 14358], [11241, 14341]], 1.2, false)) { const z = heightAt(11238, 14350); prism(q, z - 0.4, z + 2, plain(0xc9bda8, 0xd9cfbc)); }
  // stones and clipped rounds of the region gardens: each patch its own flower and marker
  for (const [i, [x, y]] of ([[11180, 14385], [11199, 14402], [11215, 14339], [11206, 14305], [11192, 14325], [11240, 14425], [11100, 14264], [11079, 14270], [11110, 14195], [11150, 14250], [11052, 14274]] as P[]).entries()) {
    const c = [0xd9485a, 0xf0c33c, 0x8a4fa8, 0xf4f4f0, 0xe97f2e][i % 5], z = heightAt(x, y);
    for (let k = 0; k < 14; k++) { const a = k * 0.449, q: P = [x + Math.cos(a) * 3.4, y + Math.sin(a) * 2.6]; if (clear(...q, 0.6)) turn(...q, [[z, 0.55], [z + 0.45, 0.5], [z + 0.7, 0.1]], k % 3 ? c : 0x4f8a3a); }
    if (i % 2) boulder(x, y, 1.3, 3800 + i, [0xd9c3a4, 0xc9ab8c, 0xb9b4a8]); else if (clear(x, y, 1)) turn(x, y, [[z, 0.8], [z + 0.9, 0.55], [z + 1.3, 0.9], [z + 2.4, 0.5], [z + 2.7, 0.2]], 0xc9744a);
  }
  // the small pond with its white figure, the spiral seat by the southern walk, the little track beside it
  { const z = heightAt(11188, 14271); turn(11188.5, 14268.5, [[z, 1.4], [z + 0.6, 1.3]], 0xe9e6de); turn(11188.5, 14268.5, [[z + 0.6, 0.5], [z + 2.4, 0.35], [z + 2.9, 0.6], [z + 3.3, 0.1]], 0xf6f4ee); }
  for (const [r0, a0, a1] of [[6.4, 20, 300], [3.6, 200, 470]]) { const p = arc([11110, 14191], r0, a0, a1, 14), z = heightAt(11110, 14191); for (const q of thick(p, 0.8, false)) prism(q, z - 0.3, z + 0.7, plain(0xd9d3c6, 0xf0ebe0)); }
  block(rect([11106, 14182.5], ALONG, 7, 5), 3, 0x8a8a84, 0x5a646c);
  { const z = heightAt(11168, 14213); block(rect([11178, 14219], [0.7, -0.71], 6, 4), 2.8, WHITE, 0x9aa0a4); for (let k = 0; k < 6; k++) { const a = k * 1.047; box(11168 + Math.cos(a) * 11, 14213 + Math.sin(a) * 6, [-Math.sin(a), Math.cos(a) * 0.6], 1.6, 0.9, z, z + 0.8, plain([0xd23b2e, 0x2f6fae, 0xf0c33c][k % 3])); } }
  // the pale-roofed pavilion by the eastern terraces and the drive's parked caravan
  { const p = ccw([[11198, 14311], [11206, 14313], [11212, 14294], [11204, 14292]]), z = block(p, 4, WHITE, 0xb9cad4, { wall: Wall.GLASS }); canopy(ccw([[11198.5, 14296], [11204.5, 14297.5], [11203, 14303], [11197, 14301.5]]), 3, 0xd9e6ee, { roof: Roof.TENT, slope: 0.3 }); box(11205, 14302, [0.3, -0.954], 12, 3, z + 4, z + 4.5, plain(0xc6d6de, 0xd9e6ee)); }
  box(11209, 14290, ALONG, 8, 2.8, heightAt(11209, 14290) + 0.6, heightAt(11209, 14290) + 2.9, plain(0xf4f5f3, 0xfaf9f6));
  // ---- the playground: timber towers linked by nets under orange bows, a steel tube slide
  { const u: P = [0.5, -0.866], n: P = [0.866, 0.5], at = (a: number, b: number): P => [11170 + u[0] * a + n[0] * b, 14254 + u[1] * a + n[1] * b], z = heightAt(11170, 14254);
    for (const [a, h] of [[-9, 6.4], [1, 5.2], [10, 7.6]]) { for (const e of [-2, 2]) for (const f of [-2, 2]) rod(at(a + e, f), z, at(a + e, f), z + h + 2.2, 0.22, 0xc69a55); for (const y of [h * 0.5, h]) box(...at(a, 0), u, 4.4, 4.4, z + y, z + y + 0.3, plain(0xb98a4a, 0xd9ae6a)); box(...at(a, 0), u, 4.4, 4.4, z + h + 2.2, z + h + 2.45, plain(0xc69a55, 0xe0bc80, { airy: true })); for (const f of [-2.1, 2.1]) box(...at(a, f), u, 4, 0.15, z + h + 0.3, z + h + 1.6, plain(0x9fd0d8, 0xcfe8ec, { airy: true })); }
    for (const [a, b] of [[-7, -1], [3, 8]]) { for (const f of [-1.6, 0, 1.6]) rod(at(a, f), z + 3.4, at(b, f), z + 3.4, 0.09, 0x9a7a4a); for (let t = a; t <= b; t += 1.3) { rod(at(t, -1.6), z + 3.4, at(t, -1.6), z + 5, 0.06, 0xa88a5a); rod(at(t, 1.6), z + 3.4, at(t, 1.6), z + 5, 0.06, 0xa88a5a); rod(at(t, -1.6), z + 3.4, at(t, 1.6), z + 3.4, 0.07, 0xa88a5a); } }
    for (const b of [-2.4, 2.4]) { let was: [number, number, number] | undefined; for (let k = 0; k <= 10; k++) { const t = k / 10, p: [number, number, number] = [...at(-9 + t * 19, b), z + 6.5 + Math.sin(t * 3.1416) * 4]; if (was) add({ k: "limb", from: was, to: p, r0: 0.55, r1: 0.55, c: 0xe8741e, dark: true }); was = p; } }
    slide([[...at(10, 2), 7.6], [...at(12, 6), 6], [...at(7, 9), 4], [...at(1, 8), 2.4], [...at(-3, 10), 0.3]], 0xc3cacd, 1.5, true);
    turn(...at(-13, 3), [[z, 1.6], [z + 7, 1.6], [z + 7.2, 0.2]], 0xd9c8a4); }
  playground([11150, 14268], 7, 3900); playground([11153, 14236], 5, 3901); playground([11192, 14236], 6, 3902);
  // ---- green ground among the walks: hedges, shrubs, benches and the Green Zone's banners
  for (const l of [[[11040, 14196], [11058, 14188], [11083, 14190.5], [11116, 14208]], [[11196, 14263], [11201, 14272], [11201.5, 14284]], [[11088, 14361], [11078, 14356], [11076, 14345]]] as P[][]) hedge(l, 0.7, 1, 3910);
  for (const [w, l] of WALKS) if (w >= 4) walk(l, 23, 9, (x, y, dx, dy, at) => { const q: P = [x - dy * (w / 2 + 0.6), y + dx * (w / 2 + 0.6)]; if (!clear(...q, 0.4)) return; const z = heightAt(...q); if (Math.round(at / 23) % 2) { rod(q, z, q, z + 5, 0.09, 0xd9dcdb); box(q[0] + 0.45, q[1], [1, 0], 0.85, 0.12, z + 2.4, z + 4.8, plain(Math.round(at / 23) % 4 === 1 ? GREEN : 0x2c8fa0, GREEN)); } else box(q[0], q[1], [dx, dy], 1.8, 0.6, z, z + 0.55, plain(0x8a6242, TIMBER)); });
  flags([[11092, 14447], [11120, 14447]], 6, [0xf4f4f0, GREEN, 0x2c8fa0]);
  // a white totem between the tents
  { const x = 10949, y = 14301, z = heightAt(x, y); box(x, y, ALONG, 1.6, 0.8, z, z + 9, plain(WHITE, GREEN)); box(x, y - 0.45, ALONG, 1.4, 0.1, z + 5.5, z + 8.4, plain(GREEN, GREEN, { neon: GREEN })); }
  // the yards: a long white trailer by hall E, planters along its eastern side, plant and crates at its back, a low curved wall west of it
  { const u: P = [0.6, -0.8], z = heightAt(10930, 14313); box(10930, 14312, u, 15, 2.8, z + 0.7, z + 3.2, plain(0xf4f4f0, 0xfaf9f6)); for (const e of [-5, 4, 6]) box(10930 + u[0] * e, 14312 + u[1] * e, u, 1.1, 3, z, z + 0.8, plain(0x23282c, 0x2d3338)); }
  for (let k = 0; k < 7; k++) { const x = 10969 + k * 3.3 - (k > 4 ? (k - 4) * 2.4 : 0), y = 14346 + k * 7.6, z = heightAt(x, y); if (!clear(x, y, 1.2)) continue; box(x, y, [0.38, 0.92], 3.4, 1.8, z, z + 0.7, plain(0xd9d3c6, 0x6f9a44)); bush(x, y, 0.9, 3970 + k, z + 0.5); }
  for (let k = 0; k < 9; k++) { const x = 10964 + (hash(k, 3971) - 0.5) * 3 - k * 0.2, y = 14338 + k * 4.4, z = heightAt(x, y); box(x, y, [0.38, 0.92], 1.4 + hash(k, 3972) * 1.6, 1.4, z, z + 0.9 + hash(k, 3973), plain(0xb9bec1, k % 3 ? 0xd9dcdb : 0x8fa6b4)); }
  for (const q of thick([[10877, 14340], [10887, 14337], [10894, 14330], [10898, 14321]], 0.9, false)) { const z = heightAt(10890, 14332); prism(q, z - 0.5, z + 1.3, plain(0xd9d3c6, 0xf0ebe0)); }
  // planters with young trees before the doors, the electric carts of the summit
  for (const [a, b, m] of [[[10899, 14336], [10936, 14321], 6], [[10968, 14277], [10996, 14287], 4], [[10975, 14399], [10992, 14390], 3]] as [P, P, number][]) for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, q: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], z = heightAt(...q); box(...q, unit(a, b), 2.2, 1.2, z, z + 0.7, plain(0xd9d3c6, 0x6f9a44)); tree(q, 0.9, "citrus", 3980 + k, 2.6); }
  for (const [x, y] of [[10972, 14318], [10977, 14325], [10966, 14296], [10899, 14345], [11012, 14338]] as P[]) { const z = heightAt(x, y); box(x, y, [0.55, 0.83], 2.8, 1.6, z + 0.3, z + 1.1, plain(0xf4f4f0, 0xfaf9f6)); for (const e of [-1.2, 1.2]) rod([x + 0.55 * e, y + 0.83 * e], z + 1, [x + 0.55 * e, y + 0.83 * e], z + 2.2, 0.08, 0x3a4350); box(x, y, [0.55, 0.83], 3, 1.8, z + 2.2, z + 2.4, plain(GREEN, GREEN)); }
  // containers and stacked crates behind the tents
  for (const [x, y, u, c] of [[11153, 14420, [0.35, -0.94], 0xf4f4f0], [11158, 14416, [0.35, -0.94], 0xd9dcdb], [10899, 14321, [0.38, 0.92], 0xf4f4f0], [10975, 14352, [0.38, 0.92], 0xd9dcdb], [10908, 14400, [0.38, 0.92], 0xf4f4f0]] as [number, number, P, number][]) { const z = heightAt(x, y); box(x, y, u, 6, 2.5, z, z + 2.6, plain(c, c)); box(x, y, u, 5.4, 2.6, z + 1, z + 1.9, plain(0x5b6b76, 0x5b6b76, { airy: true })); }
  coach(10979, 14372, [0.38, 0.92], 6, 0xf4f5f3); coach(10944, 14330, [0.38, 0.92], 5.4, 0xc8372d);
  // ---- palms in file, the planted woods
  for (const [i, l] of PALMS.entries()) walk(l, 5.6, 1.5, (x, y, _dx, _dy, at) => { if (on([x, y])) palm([x, y], 10.5 + hash(i, Math.round(at), 3920) * 3.6, i * 97 + Math.round(at), 2.3); });
  for (const [p, step, kinds] of [[BELT, 4.9, ["leaf", "citrus"]], [EAST, 5.4, ["pine", "leaf"]]] as [P[], number, ("leaf" | "citrus" | "pine")[]][]) {
    const u = p === BELT ? ALONG : [0.24, 0.97] as P, n: P = [-u[1], u[0]];
    for (let i = -40; i < 45; i++) for (let j = -18; j < 19; j++) { const k = i * 61 + j, x = p[0][0] + u[0] * i * step + n[0] * j * step + (hash(k, 3921) - 0.5) * 1.4, y = p[0][1] + u[1] * i * step + n[1] * j * step + (hash(k, 3922) - 0.5) * 1.4, r = 2.2 + hash(k, 3923) * 0.9; if (inside(p, x, y) && on([x, y]) && clear(x, y, 1.2)) tree([x, y], r, kinds[hash(k, 3924) < 0.68 ? 0 : 1], 3930 + k, r * 2.3 + 1.4 + hash(k, 3925) * 1.6); }
  }
  // ---- the summit's visitors
  for (const [i, [w, l]] of WALKS.entries()) walk(l, 11, 4, (x, y, dx, dy, at) => { const h = hash(i, Math.round(at), 3940); if (h < 0.6 && on([x, y])) { const e = (hash(i, Math.round(at), 3941) - 0.5) * w * 0.8; person(x - dy * e, y + dx * e, 3950 + i * 41 + Math.round(at)); } });
  crowd(ccw([[10975, 14325], [10998, 14336], [11010, 14300], [10995, 14290]]), 18, 3960); crowd(ccw([[10900, 14300], [10935, 14312], [10945, 14296], [10915, 14284]]), 12, 3961); crowd(ccw([[11040, 14362], [11058, 14368], [11064, 14358], [11046, 14352]]), 10, 3962);
}

export const science: Resort = {
  name: "science", zone: ZONES.science,
  pools: [{ p: POND, c: C.POND, rim: 0.9 }, { p: STREAM, c: C.POND }, { p: curve([[11186, 14278], [11190, 14273], [11192, 14266], [11188, 14263], [11184, 14268], [11183, 14275]], 4), c: C.POND }],
  edges: [{ l: [[11091, 14141], [11254.5, 14205.5], [11275, 14233.5], [11283.5, 14269], [11279.5, 14300]], kind: "fence", h: 2.4 }, { l: [[11278, 14314.5], [11264, 14428], [11261, 14440]], kind: "fence", h: 2.4 }],
  // lamps along the walks, round the ring, the lake's banks, the terraces, the stage's plaza and the playgrounds
  lamps: [...WALKS.map(([, l]) => l), arc(RING, R + 3.2, 40, 320, 12), [[10905, 14330], [10930, 14322], [10960, 14345], [10990, 14382]], [[11206, 14284], [11240, 14298], [11272, 14307]],
    [[11012, 14276], [11048, 14300], [11066, 14320], [11092, 14317], [11120, 14330], [11134, 14352], [11152, 14362], [11178, 14382], [11205, 14396]], [[11072, 14299], [11096, 14296], [11124, 14280], [11140, 14295], [11166, 14296], [11174, 14322], [11158, 14345]],
    [[11086, 14360], [11100, 14370], [11120, 14366]], [[11096, 14218], [11118, 14222], [11130, 14232], [11148, 14268], [11166, 14276], [11188, 14252], [11182, 14232], [11150, 14232]]],
  tree: (x, y, r, k) => (inside(BELT, x, y) || inside(EAST, x, y) || inside(YARD, x, y) || inside(DINOS, x, y) || inside(FRONT, x, y) || nearPalms(x, y) || Math.hypot(x - 11112, y - 14243) < 17 || Math.hypot(x - 11170, y - 14254) < 13 || Math.hypot(x - 11137, y - 14250) < 12 ? null : k < 0.28 && r < 3 ? "palm" : k < 0.52 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(ZONES.science, C.LAWN);
    // the paved yards between the tents and round the houses, the walk round the Science Centre
    paint(FORECOURT, C.KORDON);
    // chequered paving where the walks meet between the tents, slabs before their doors, green corners and the grove behind the long house
    paint(curve([[10968, 14336], [10986, 14350], [11000, 14338], [10996, 14314], [10984, 14324], [10972, 14322]], 4), C.PAVE);
    for (const [a, b] of [[[10896, 14343], [10938, 14324]], [[10965, 14281], [10997, 14292]], [[10923, 14247], [10949, 14236]]] as P[][]) way([a, b], 4.5, C.PLAZA);
    paint(curve([[10972, 14372], [10984, 14378], [11000, 14386], [11012, 14392], [11030, 14378], [11040, 14364], [11026, 14360], [10998, 14368], [10980, 14366]], 3), C.LAWN);
    for (const [x, y, a, b] of [[10880, 14330, 9, 12], [10952, 14330, 6, 8], [10978, 14402, 7, 8], [10900, 14284, 4, 4], [10938, 14222, 6, 9], [10990, 14276, 6, 6], [10916, 14300, 8, 5]]) paint(curve([[x - a, y], [x, y - b], [x + a, y], [x, y + b]], 4), C.LAWN);
    for (const [x, y, a, b] of [[10952, 14330, 3, 4.5], [10978, 14402, 3.5, 4], [10916, 14300, 4, 2.5]]) paint(curve([[x - a, y], [x, y - b], [x + a, y], [x, y + b]], 4), C.BEDS);
    paint(ccw([[11000, 14419], [11013, 14432], [11056, 14448], [11100, 14450], [11130, 14436], [11150, 14416], [11157, 14402], [11132, 14392], [11062, 14366], [11028, 14362], [11006, 14382]]), C.KORDON);
    paint(ccw([[11026, 14343], [11036, 14318], [11072, 14318], [11078, 14332], [11074, 14362], [11060, 14362]]), C.KORDON);
    paint(ccw([[11122, 14380], [11150, 14390], [11164, 14372], [11150, 14362], [11132, 14356], [11120, 14362]]), C.KORDON);
    paint(ccw([[11079, 14346], [11086, 14364], [11100, 14371], [11120, 14366], [11130, 14354], [11134, 14346], [11133, 14334], [11122, 14327], [11108, 14318], [11100, 14322], [11087, 14332]]), C.PLAZA);
    paint(ccw([[11164, 14324], [11176, 14324], [11186, 14310], [11184, 14294], [11172, 14286], [11152, 14288], [11146, 14294], [11160, 14296], [11170, 14304]]), C.PLAZA);
    paint(DINOS, C.LAWN);
    // beds of the dinosaur lawn, earth gardens and dry spots of the east
    paint(curve([[11040, 14386], [11050, 14384], [11056, 14392], [11048, 14396]], 3), C.BEDS);
    paint(curve([[11177, 14358], [11192, 14353], [11204, 14362], [11208, 14377], [11196, 14384], [11182, 14372]], 4), C.SOIL);
    for (const [x, y, a, b] of [[11042, 14300, 5, 4], [11096, 14272, 6, 4], [11153, 14226, 7, 5], [11214, 14326, 5, 8], [11150, 14278, 6, 3], [11044, 14181, 6, 3]]) paint(curve([[x - a, y], [x, y - b], [x + a, y], [x, y + b]], 4), C.BEDS);
    for (const [x, y, a, b] of [[11088, 14266, 7, 5], [11060, 14227, 8, 11], [11230, 14420, 9, 5], [11120, 14185, 8, 5]]) paint(curve([[x - a, y], [x, y - b], [x + a, y], [x, y + b]], 4), C.SOIL);
    // the zero-waste yard and the drive to it from the eastern gate
    paint(YARD, C.CONCRETE); way([[11279, 14307], [11258, 14301], [11240, 14293.5], [11212, 14281], [11204, 14266]], 8, C.CONCRETE); way([[11204, 14266], [11196, 14246], [11188, 14238], [11178, 14232]], 4, C.CONCRETE);
    // walks edged in brick
    for (const [w, l] of WALKS) if (w >= 4) way(l, w + 1, C.BRICKS);
    ring(arc(RING, R, 0, 345, 46), 6, C.BRICKS);
    for (const [w, l] of WALKS) way(l, w >= 4 ? w - 0.2 : w, C.KORDON);
    ring(arc(RING, R, 0, 345, 46), 4.8, C.KORDON);
    way([[11045, 14233], [11066, 14233], [11094, 14226]], 3.4, C.KORDON); paint(arc(RING, 6, 0, 345, 20), C.PAVE);
    paint(curve([[11092, 14221], [11094, 14252], [11114, 14258], [11130, 14254], [11132, 14232], [11116, 14218]], 4), C.PLAZA);
    paint(curve([[11125, 14239], [11134, 14266], [11150, 14268], [11150, 14248], [11140, 14232]], 4), C.PLAZA);
    // the playground's sand, the little track beside the southern walk
    paint(curve([[11158, 14265], [11170, 14270], [11184, 14252], [11182, 14238], [11170, 14236], [11160, 14250]], 4), C.SAND); paint(arc([11150, 14268], 9, 0, 345, 24), C.RUBBER); paint(arc([11192, 14236], 7.5, 0, 345, 20), C.RUBBER); paint(arc([11153, 14236], 6, 0, 345, 18), C.RUBBER);
    ring(Array.from({ length: 24 }, (_, k): P => [11168 + Math.cos(k / 3.82) * 11, 14213 + Math.sin(k / 3.82) * 6]), 2.2, C.PAVERS);
  },

  shapes: draw,
};
