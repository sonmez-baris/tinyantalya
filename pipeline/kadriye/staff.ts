// The park's back yard between Inonu Caddesi and the coasters, measured off the satellite pictures of 2026: rows of white tent halls with grey sides, each under a ridge
// roof of its own, the lane in front of them, the drive with its planted loop, the dark green court behind its fence, the two-storey house with concrete roofs, the big
// pinkish tent at the south-eastern end, lawns, paths, parked vans. Roofs are set back to their feet (they lean about 2 m up the picture).
import type { P } from "../geo.ts";
import { area, hash, lengthOf, thick, walk } from "../grid.ts";
import { curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xffffff, PINK = 0xf8e4e6, SHADE = 0xfcfcff, SIDE = 0xbfc5c9, RIB = 0x98a0a5;

/** A tent hall: its two long sides as they stand on the ground, [start, end] of the left one and of the right one; eaves and ridge above the ground. `south`: the colour of the slope that looks south. */
interface Hall { l: [P, P]; r: [P, P]; eave?: number; ridge?: number; south?: number; north?: number; vents?: boolean }
/** A hall read off the picture by its ridge's two ends and its width. */
const along = (a: P, b: P, w: number, o: Partial<Hall> = {}): Hall => { const u = unit(a, b), n: P = [-u[1] * w / 2, u[0] * w / 2]; return { l: [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]]], r: [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]]], ...o }; };

const HALLS: Hall[] = [
  // the pair by the loop
  along([22992.5, 12600.6], [23009.6, 12574.4], 12.4), along([23005.6, 12609.2], [23022.1, 12582.6], 12.6),
  // three pairs end to end down the lane
  along([23027, 12576], [23052, 12558.6], 12.2), along([23018.5, 12564.4], [23043.4, 12546.4], 12.8),
  along([23055.3, 12555.6], [23080.8, 12538.7], 12.4), along([23046.8, 12543.4], [23072, 12525.6], 13),
  along([23084, 12535.2], [23109.5, 12518], 12.6), along([23076.2, 12523.2], [23100.6, 12506.2], 13),
  // the three behind the court, and the little one below them
  along([23022.4, 12611], [23065, 12622.4], 14.4, { ridge: 6.4, vents: true }), along([23039, 12599.6], [23069.4, 12607.4], 13.2, { vents: true }), along([23043, 12584.2], [23074, 12592.4], 14.6, { ridge: 6.4, vents: true }),
  along([23061.4, 12574.4], [23077, 12578], 9.6, { eave: 3.4, ridge: 4.8 }),
  // the one across the end of the lawn with the chairs
  along([23112.8, 12480], [23137, 12498], 15.4, { ridge: 6.4 }),
  // the small halls side by side, ridges across the row
  along([23152.8, 12425.8], [23173.6, 12442], 12.8), along([23161.6, 12413.5], [23180.4, 12427.8], 12.2), along([23170.6, 12402.3], [23192, 12418], 12.8), along([23179.8, 12390.5], [23200.6, 12406.9], 12.8),
  along([23188.7, 12380.8], [23201, 12390.4], 4.8, { eave: 3, ridge: 3.8 }), along([23193.8, 12371.6], [23215.4, 12387.8], 13.6),
  // the two long ones beside the last
  along([23219, 12378.6], [23237.8, 12353.6], 12.2), along([23205.2, 12367.6], [23224.6, 12343.2], 12.2),
  // the pinkish tent at the south-eastern end, broad at its south-western end and narrow at the other
  { l: [[23222.3, 12335.4], [23251.4, 12358.4]], r: [[23236.6, 12316.2], [23258.2, 12348.8]], eave: 5, ridge: 8, south: PINK, north: 0xe3d3d8 },
];

/** The house with two flat roofs of bare concrete, and the white gallery along its lane side: outlines on the ground. */
const HOUSE: P[][] = [[[23126.4, 12470], [23146.4, 12486], [23156.8, 12472.4], [23135.6, 12457]], [[23136.4, 12454.6], [23157.2, 12470], [23170.4, 12453], [23148.4, 12437.4]]];
const GALLERY: P[] = [[23121.6, 12466], [23144, 12432], [23148.4, 12437.4], [23126.4, 12470]];

// the lane in front of the halls, from the loop to the park's south-eastern road
const LANE: P[] = [[22968, 12622], [22970, 12608], [22978, 12594], [22990, 12577], [23000, 12564], [23012, 12554.4], [23035, 12537.6], [23060, 12519.5], [23085, 12501], [23099, 12488], [23117, 12465], [23139, 12437], [23165, 12406], [23194, 12372], [23222, 12337], [23238, 12316]];
// the loop: an island with rounded ends, the drive round it
const ISLAND: P[] = (() => { const c: P = [22986, 12615], u: P = [0.88, 0.475], n: P = [-u[1], u[0]]; return Array.from({ length: 24 }, (_, k): P => { const a = -Math.PI / 2 + (k < 12 ? (k / 11) * Math.PI : Math.PI + ((k - 12) / 11) * Math.PI), e = k < 12 ? 7.5 : -7.5, x = e + Math.cos(a) * 5.4, y = Math.sin(a) * 5.4; return [c[0] + u[0] * x + n[0] * y, c[1] + u[1] * x + n[1] * y]; }); })();
// the court's green ground inside its fence, and the lines on it
const COURT: P[] = [[22991, 12647.2], [23054.6, 12658], [23060.4, 12631.4], [23009, 12620]];

function ground(g: Parameters<NonNullable<Resort["ground"]>>[0]) {
  g.paint(ZONES.staff, C.YARD);
  // bare trodden earth north of the court and behind the long hall beyond the loop, where things are stored
  g.paint([[22955, 12660], [22990, 12690], [23012, 12690], [23030, 12662], [23062, 12655], [23060, 12640], [23056, 12658.6], [22991, 12647.6], [22990, 12647]], C.LOOSE);
  g.paint([[22958, 12655], [22990, 12676], [23000, 12686], [22990, 12690]], C.LOOSE);
  // the lawns: behind the halls of the lane and round the three by the court, the chairs' lawn, the strip under the coaster
  g.paint([[23022, 12603], [23035, 12583], [23058, 12566], [23080, 12549], [23086, 12549.6], [23078, 12566], [23082, 12590], [23074, 12622], [23062, 12636], [23058, 12627], [23030, 12620]], C.LAWN);
  g.paint([[23098, 12509], [23112, 12490], [23131, 12504], [23118, 12522], [23108, 12519]], C.LAWN);
  g.paint([[23150, 12447], [23165, 12458], [23240, 12366], [23225, 12355]], C.GARDEN);
  // the planted strip beside the lane on the road's side
  g.way(LANE.map(([x, y]): P => [x - 5.6, y - 5.6]), 4.4, C.GARDEN);
  // the lane and the drive round the loop are the yard's own concrete, not the town's asphalt: they are painted over OpenStreetMap's
  const over = (l: P[], w: number, c: number) => { for (const q of thick(l, w, true)) g.paint(q, c, () => true); };
  over(LANE, 7.2, C.CONCRETE);
  over([...ISLAND, ISLAND[0]], 11.5, C.CONCRETE); over([[22985, 12599], [22992, 12579]], 7, C.CONCRETE); over([[22999, 12616], [23012, 12603], [23026, 12596]], 6, C.CONCRETE);
  over([...ISLAND, ISLAND[0]], 1.2, C.RIM); g.paint(ISLAND, C.LAWN, () => true);
  // the planted bed north of the loop
  g.paint(curve([[22961, 12622], [22972, 12625], [22983, 12633], [22990, 12639], [22986, 12642], [22975, 12636], [22965, 12630]]), C.GARDEN);
  // the walk behind the halls, to the round place under the coaster
  g.way([[23025, 12601], [23032.5, 12585], [23054, 12568], [23070, 12557.4], [23086, 12556], [23100, 12561]], 3.4, C.PLAZA);
  for (const l of [[[23034, 12584], [23040, 12588]], [[23054, 12568.6], [23060, 12574]], [[23014, 12598], [23024, 12606]]] as P[][]) g.way(l, 2, C.PLAZA);
  // the narrow green strips between the small halls
  for (const [a, b] of [[[23157, 12420], [23177, 12436]], [[23166, 12408], [23185, 12423]], [[23175, 12396], [23196, 12412]]] as [P, P][]) g.way([a, b], 1.3, C.LAWN);
}

/** Walls of pale cloth with ribs, a ridge roof whose gables close themselves, doors in the ends that are seen. */
function hall(s: Stage, h: Hall, k: number) {
  const { prism, box, plain, heightAt, rod } = s, { l, r, eave = 4.2, ridge = 5.9, south = WHITE, north = SHADE } = h;
  let p: P[] = [r[0], r[1], l[1], l[0]]; if (area(p) < 0) p = [...p].reverse();
  const g = heightAt(...l[0]), mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = mid(l[0], r[0]), m1 = mid(l[1], r[1]);
  prism(p, g - 0.5, g + eave, plain(SIDE, SHADE));
  for (const side of [l, r]) {
    let q: P[] = [side[0], side[1], m1, m0]; if (area(q) < 0) q = [...q].reverse();
    // the plane through the eave and the ridge's first end
    const [ax, ay] = side[0], [bx, by] = side[1], [cx, cy] = m0, det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay), dz = ridge - eave, a = (-dz * (by - ay)) / det, b = (dz * (bx - ax)) / det;
    const faces = side[0][1] + side[1][1] < m0[1] + m1[1];   // this slope looks down the picture
    prism(q, g + eave - 0.1, g + ridge, { roof: Roof.SEAM, wall: Wall.PLAIN, wc: 0xd8dbdd, rc: faces ? south : north, plane: [a, b, g + eave - a * ax - b * ay] });   // tent cloth, its seams running down the slope
    // the halls behind the court have a row of little cowls low on the slope that looks south
    if (h.vents && faces) for (let t = 0.1; t < 0.95; t += 0.14) { const x = ax + (bx - ax) * t + (cx - ax) * 0.3, y = ay + (by - ay) * t + (cy - ay) * 0.3; box(x, y, unit(side[0], side[1]), 0.6, 0.6, g + eave + dz * 0.3 - 0.1, g + eave + dz * 0.3 + 0.3, plain(0x7d858c)); }
  }
  s.add({ k: "limb", from: [...m0, g + ridge + 0.05], to: [...m1, g + ridge + 0.05], r0: 0.16, r1: 0.16, c: 0xc9ced1, dark: true });
  // ribs and a dark foot on the long side that is seen, a door and two windows in the end that is seen
  for (const side of [l, r]) {
    const u = unit(side[0], side[1]), other = side === l ? r : l, out: P = [side[0][0] - other[0][0], side[0][1] - other[0][1]];
    if (out[1] >= 0) continue;
    const d = Math.hypot(out[0], out[1]), nx = out[0] / d, ny = out[1] / d;
    walk(side, 5, 0.2, (x, y) => rod([x + nx * 0.12, y + ny * 0.12], g, [x + nx * 0.12, y + ny * 0.12], g + eave, 0.09, RIB));
    const len = lengthOf(side);
    box((side[0][0] + side[1][0]) / 2 + nx * 0.08, (side[0][1] + side[1][1]) / 2 + ny * 0.08, u, len, 0.1, g, g + 0.55, plain(0x8a9094));
    for (let t = 6; t < len - 3; t += 11) box(side[0][0] + u[0] * t + nx * 0.14, side[0][1] + u[1] * t + ny * 0.14, u, 1.3, 0.1, g, g + 2.3, plain(hash(k, t, 6101) < 0.5 ? 0x5d666e : 0x78828a));
  }
  for (const [a, b, far] of [[l[0], r[0], l[1]], [l[1], r[1], l[0]]] as [P, P, P][]) {
    const out: P = [a[0] - far[0], a[1] - far[1]];
    if (out[1] >= 0) continue;
    const u = unit(a, b), d = Math.hypot(out[0], out[1]), nx = out[0] / d, ny = out[1] / d, c = mid(a, b), w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    box(c[0] + nx * 0.1, c[1] + ny * 0.1, u, Math.min(3.2, w * 0.4), 0.1, g, g + 3.1, plain(0x6b757e, 0x6b757e, { neon: hash(k, 6102) < 0.3 ? 0xffdc9a : undefined }));
    for (const e of [-0.32, 0.32]) box(c[0] + u[0] * w * e + nx * 0.1, c[1] + u[1] * w * e + ny * 0.1, u, 1.2, 0.1, g + 1.4, g + 2.5, plain(0x44525f, 0x44525f, { neon: hash(k, e, 6103) < 0.25 ? 0xffd08a : undefined }));
    box(c[0] + nx * 0.2, c[1] + ny * 0.2, u, 1.1, 0.14, g + 3.3, g + 3.55, plain(0xf4f1e2, 0xd9dcdb, { neon: 0xfff0c8 }));   // the lamp over the door
  }
}

export const staff: Resort = {
  name: "staff", zone: ZONES.staff,
  ground,
  // the fence round the court, a white wall on its far side
  edges: [
    { l: [COURT[1], COURT[2], COURT[3], COURT[0]], kind: "fence", h: 4, c: 0x39574a },
    { l: [COURT[0], COURT[1]], kind: "wall", h: 2.2, c: 0xeeeae0 },
    { l: [[23080.5, 12622], [23074, 12600], [23072, 12586]], kind: "fence", h: 1.8, c: 0x3f464c },
  ],
  // lamps along the road's side of the lane, round the loop, on the walk behind the halls and in the yard of the house
  lamps: [LANE.slice(1, -2).map(([x, y]): P => [x - 2.8, y - 2.8]), [[22968, 12606], [22984, 12625], [23000, 12622]], [[23030, 12592], [23060, 12566], [23088, 12558]], [[23070, 12618], [23073, 12590]], [[23103, 12494], [23122, 12514]], [[23165, 12458], [23240, 12366]]],
  shapes(s: Stage) {
    const { prism, box, plain, heightAt, rod, palm, tree, bush, car, coach, parasol, table, turn, crowd, canopy, plant, block } = s;
    for (const [k, h] of HALLS.entries()) hall(s, h, k);
    // the little vestibules where two halls meet end to end
    for (const [x, y] of [[23012.4, 12573.6], [23049, 12553.4], [23078, 12534.4]] as P[]) {
      const u: P = [0.82, -0.57], g = heightAt(x, y), p = rect([x, y], u, 4.4, 9.5);
      prism(p, g - 0.4, g + 3, plain(SIDE, SHADE)); prism(rect([x, y], u, 5, 10), g + 3, g + 3.3, { roof: Roof.HIP, slope: 0.3, wc: WHITE, rc: WHITE });
      box(x - 0.57 * 4.8, y - 0.82 * 4.8, u, 1.6, 0.1, g, g + 2.4, plain(0x4a545c));
    }
    // the long white hall beyond the loop, three lengths under one ridge
    for (const [i, a] of [[0, 0], [1, 1 / 3], [2, 2 / 3]]) {
      const q = (t: number, side: 0 | 1): P => (side ? [22958.8 + (23008 - 22958.8) * t, 12645 + (12675 - 12645) * t] : [22965.4 + (23013.6 - 22965.4) * t, 12630.6 + (12663 - 12630.6) * t]);
      hall(s, { l: [q(a, 1), q(a + 0.323, 1)], r: [q(a, 0), q(a + 0.323, 0)], eave: i === 2 ? 4.2 : 3.6, ridge: i === 2 ? 5.8 : 5 }, 40 + i);
    }
    // behind it a low red-brown roof, a dark blue container, and the small white hall north of the court
    block([[22990.6, 12670.4], [22992.4, 12674], [23002.6, 12679.4], [23001, 12675.8]], 2.6, 0xc9c4ba, 0x9a5a48);
    box(23014.6, 12675, [0.42, -0.91], 12.5, 3, heightAt(23014.6, 12675), heightAt(23014.6, 12675) + 2.7, plain(0x2f3d5a, 0x3a4a68));
    hall(s, along([23037.4, 12679.6], [23046.4, 12663.6], 9, { eave: 3, ridge: 4.2 }), 45);
    // the heaps of stored material behind the long hall, and a small white cabin by the track
    for (let k = 0; k < 34; k++) { const x = 22971 + hash(k, 6132) * 19, y = 12667 + hash(k, 6133) * 6 + (x - 22971) * 0.55, z = heightAt(x, y); box(x, y, [0.86, 0.5], 0.8 + hash(k, 6134) * 2.2, 0.6 + hash(k, 6135), z, z + 0.3 + hash(k, 6136) * 1.1, plain([0x8a8f94, 0xd8d5cd, 0x6b5a4a, 0x4a5058, 0xa9a49a][k % 5])); }
    box(23001.4, 12687.4, [0.42, -0.91], 6, 3, heightAt(23001.4, 12687.4), heightAt(23001.4, 12687.4) + 2.6, plain(0xdfe3e4, 0xf4f4f0));

    // ---- the house with concrete roofs ----
    { const g = heightAt(23146, 12460);
      for (const [i, p] of HOUSE.entries()) {
        prism(p, g - 0.5, g + 6.6, { wall: Wall.SCHOOL, wc: 0xe9e6df, rc: i ? 0xaba89e : 0xa29f95, roof: Roof.FLAT, floor: 3.2 });
        plant(p, g + 6.6, 7, 6200 + i);
        for (let k = 0; k < 3; k++) { const a: P = [p[0][0] + (p[1][0] - p[0][0]) * (0.2 + k * 0.3), p[0][1] + (p[1][1] - p[0][1]) * (0.2 + k * 0.3)], b: P = [p[3][0] + (p[2][0] - p[3][0]) * (0.3 + k * 0.22), p[3][1] + (p[2][1] - p[3][1]) * (0.3 + k * 0.22)]; rod(a, g + 6.75, b, g + 6.75, 0.09, 0x55585a); }
      }
      prism(GALLERY, g - 0.5, g + 4, { wall: Wall.SCHOOL, wc: 0xf2f0ea, rc: 0xf4f2ec, roof: Roof.SLAB, floor: 3.8 }); }
    // the red-brown shed by the lane
    block([[23181.6, 12377.4], [23185.4, 12372.8], [23189.6, 12376.2], [23185.8, 12380.8]], 2.8, 0xb9a99c, 0x8a4a42);

    // ---- the court: its dark green floor and lines, its net, two goals, a light at each corner ----
    { const u: P = [0.965, 0.263], c: P = [23034.4, 12637.8], at = (a: number, b: number): P => [c[0] + u[0] * a - u[1] * b, c[1] + u[1] * a + u[0] * b], z = heightAt(...c);
      prism(COURT, z - 0.2, z + 0.03, plain(0x3f6b58, 0x43705c));
      prism(rect(c, u, 39, 22), z - 0.2, z + 0.05, plain(0x4a7a66, 0x4a7a66));
      const line = (...l: P[]) => { for (const q of thick(l, 0.3, true)) prism(q, z - 0.2, z + 0.09, plain(0xdfe6e0, 0xdfe6e0)); };
      line(at(-18.5, -10), at(18.5, -10), at(18.5, 10), at(-18.5, 10), at(-18.5, -10)); line(at(0, -10), at(0, 10)); line(at(-18.5, 7.4), at(18.5, 7.4));
      for (const e of [-1, 1]) line(at(18.5 * e, -5.6), at(13 * e, -5.6), at(13 * e, 5.6), at(18.5 * e, 5.6));
      for (const e of [-10.4, 10.4]) rod(at(0, e), z, at(0, e), z + 1.2, 0.09, 0x2d3238);
      for (const h of [0.45, 0.75, 1.05]) rod(at(0, -10.4), z + h, at(0, 10.4), z + h, 0.04, 0xf4f4f0);
      for (const e of [-18.4, 18.4]) { const a = at(e, -2), b = at(e, 2); rod(a, z, a, z + 2.1, 0.09, 0xf8f8f6); rod(b, z, b, z + 2.1, 0.09, 0xf8f8f6); rod(a, z + 2.1, b, z + 2.1, 0.09, 0xf8f8f6); }
      for (const q of COURT) { rod(q, z, q, z + 8, 0.14, 0x55606a); box(q[0], q[1], u, 1, 0.5, z + 8, z + 8.5, plain(0xf4f1e2, 0xd9dcdb, { neon: 0xfff2c8 })); } }

    // ---- the loop: four small palms and shrubs on the island ----
    for (const [i, q] of ([[22979.4, 12611.6], [22984.4, 12613.8], [22989.8, 12616.2], [22992.8, 12620.4]] as P[]).entries()) palm(q, 4.6 + hash(i, 6104), 61 + i, 2);
    for (const q of [[22981.5, 12610], [22986.6, 12618], [22995, 12618.4], [22977.6, 12609.6]] as P[]) bush(q[0], q[1], 0.9, Math.round(q[0]));
    // the things stacked on the bed north of it: crates, drums, a small cabin
    for (let k = 0; k < 44; k++) { const t = hash(k, 6105), x = 22963 + t * 25 + (hash(k, 6106) - 0.5) * 3, y = 12625 + t * 14 + (hash(k, 6107) - 0.5) * 5, z = heightAt(x, y), c = [0xe9e6e0, 0x3f6fae, 0x8a8f94, 0xf4f4f0, 0x6b5a4a, 0x2f4f7a][k % 6];
      if (k % 5 === 0) turn(x, y, [[z, 0.5], [z + 1.1, 0.5]], c); else box(x, y, [0.88, 0.47], 0.8 + hash(k, 6108) * 1.6, 0.8 + hash(k, 6109), z, z + 0.4 + hash(k, 6110) * 0.9, plain(c)); }
    box(22975.6, 12630, [0.88, 0.47], 4.2, 2.4, heightAt(22975.6, 12630), heightAt(22975.6, 12630) + 2.5, plain(0xdfe3e4, 0xf4f4f0));

    // ---- the little gardens ----
    // between the pair by the loop and the halls by the court: two round tables under parasols, shrubs
    for (const q of [[23030.4, 12599.4], [23033.4, 12592.6]] as P[]) { table(q, 0xf4f1ea, 0.4, 0x8a6a4a); parasol(q, 0xefe6d4, 1.7); }
    for (let k = 0; k < 14; k++) bush(23024 + hash(k, 6111) * 10, 12590 + hash(k, 6112) * 14, 0.6 + hash(k, 6113) * 0.6, k);
    // the lawn with the chairs: low tables, seats, a square parasol, shrubs round it
    for (let k = 0; k < 9; k++) { const x = 23103 + hash(k, 6114) * 17, y = 12497 + hash(k, 6115) * 16; table([x, y], hash(k, 6116) < 0.5 ? 0xf4f1ea : 0x9a7a5a, k * 1.3, 0x4a3a30); }
    { const q: P = [23118.6, 12510.4], z = heightAt(...q); rod(q, z, q, z + 2.5, 0.1, 0xd9d3c6); box(...q, [0.82, -0.57], 3.6, 3.6, z + 2.4, z + 2.65, { roof: Roof.HIP, slope: 0.3, wc: 0xf4efe2, rc: 0xf4efe2 }); }
    for (const q of [[23099, 12506], [23100.4, 12502.6], [23114, 12519.4], [23117.6, 12517.4]] as P[]) bush(q[0], q[1], 1.1, Math.round(q[1]));
    // shrubs on the lawn behind the halls and under the coaster's side
    for (let k = 0; k < 46; k++) { const t = hash(k, 6117), x = 23064 + hash(k, 6118) * 14, y = 12563 + t * 58; if (x > 23066 + (y - 12590) * 0.1 - 4 && y > 12596) bush(x, y, 0.5 + hash(k, 6119) * 0.7, 300 + k); }
    for (let k = 0; k < 40; k++) { const t = k / 40, x = 23157 + 72 * t + (hash(k, 6120) - 0.5) * 5 + 4, y = 12452 - 88 * t + (hash(k, 6121) - 0.5) * 5 + 3; bush(x, y, 0.5 + hash(k, 6122) * 0.8, 400 + k); }
    // trees and shrubs on the strip between the lane and the road
    walk(LANE, 4.2, 1, (x, y, _dx, _dy, at) => { const k = Math.round(at), q: P = [x - 5 - hash(k, 6123) * 1.6, y - 5.4 - hash(k, 6124) * 1.6]; if (hash(k, 6125) < 0.16) tree(q, 1.8, "leaf", k); else if (hash(k, 6126) < 0.75) bush(q[0], q[1], 0.8 + hash(k, 6127) * 0.5, k); });

    // ---- what is parked: white vans and cars along the halls' doors, a coach by the loop ----
    const vans: [number, number, number, number][] = [[23131.4, 12449.6, 5.6, 0xf4f4f2], [23151.2, 12424.4, 5.4, 0x3a4048], [23157.6, 12416.6, 6.4, 0xf4f4f2], [23172.4, 12398.8, 5, 0xf4f4f2], [23199, 12367.6, 7, 0xdfe3e4], [23212, 12351, 5.2, 0xf4f4f2], [23229, 12328.4, 5.4, 0x3a4048], [23093, 12497.6, 5, 0xf4f4f2]];
    for (const [x, y, long, c] of vans) coach(x, y, [0.63, -0.775], long, c);
    for (const [x, y] of [[23005.6, 12622.6], [23007.4, 12619.4], [23009.4, 12616.4], [23080, 12576], [22967, 12636]] as P[]) car(x, y, [0.86, 0.5], Math.round(x + y));
    coach(23079.4, 12576.6, [0.2, -0.98], 6, 0xf4f4f2);

    // people about their work
    crowd([[23012, 12550], [23060, 12516], [23064, 12520], [23016, 12556]], 4, 6128);
    crowd([[23136, 12436], [23194, 12368], [23198, 12372], [23140, 12440]], 6, 6129);
    crowd([[23103, 12497], [23120, 12497], [23120, 12513], [23103, 12513]], 7, 6130);
    crowd([[23030, 12583], [23070, 12554], [23073, 12558], [23033, 12587]], 3, 6131);
    crowd([[23015, 12628], [23052, 12636], [23048, 12652], [23012, 12642]], 5, 6132);

    // a covered walk at the door of the big tent
    canopy([[23219.4, 12333], [23224.4, 12326.6], [23227.8, 12329.4], [23222.8, 12335.8]], 2.8, 0xe9e2e2);
  },
  // nothing here by itself: what grows is set by hand, and the finder takes the halls' shadows for crowns
  tree: () => null,
};
