// Antalya Belek University (once AKEV), Kadriye. Plans off the satellite picture of 2026: tall things lean about 0.7 m up the picture for every metre of their height,
// so the footprints here are what the picture shows moved back down. Looks and heights off photographs of the campus (drone pictures from the east, the entrance front,
// the gate) and Street View of Celal Bayar Caddesi: two white buildings shaped like sails under salmon and dark red roofs with a round "eye" each, a white gate with
// three pointed arches, a round lawn ringed with trees, a curved white grandstand, four white houses of four storeys, a sports hall with a pitch of artificial turf.
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { arc, curve, type Ground, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf2f0ea, SHADE = 0xdfdcd4, GLASS = 0x34526e, SALMON = 0xdd8c83, DARKRED = 0xb25f5c, RED = 0xc3272f, BLUE = 0x2d4f9e;

// The north building (the rectorate, with the name on its roof): all of it up to the terraces, and the raised sail of its roof, hollow on both long sides.
const A_BODY: P[] = [[22634, 13196], [22648, 13197.5], [22663, 13202], [22668, 13204], [22669, 13216], [22671.5, 13219], [22672.2, 13232], [22674, 13246], [22671.5, 13252], [22663, 13254], [22655, 13257], [22650.5, 13266], [22645, 13262], [22640, 13250], [22636, 13240], [22632, 13232], [22634, 13221], [22636, 13206]];
const A_SOUTH: P[] = [[22641.7, 13195.7], [22646, 13200], [22650, 13205.7], [22655.6, 13210.7], [22662.8, 13215], [22670, 13217]], A_NORTH: P[] = [[22672, 13232], [22665, 13238.6], [22659.2, 13246], [22654.2, 13256.4], [22650.3, 13265]];
const A_SAIL: P[] = [...A_SOUTH, ...A_NORTH, [22647.2, 13260], [22641.2, 13246], [22636.7, 13238.6], [22638.2, 13221.4], [22640, 13205.7]];
// The south building, its front to the north-east, its eye to the south-west: the same two layers.
const B_BODY: P[] = [[22643, 13178], [22650, 13166], [22658, 13154], [22662, 13149], [22668, 13145], [22674, 13142.5], [22699, 13133], [22702, 13142], [22705, 13147], [22708, 13156.5], [22705, 13159], [22709, 13163], [22695.5, 13176], [22684, 13185], [22672, 13193.5], [22667, 13193], [22652, 13182], [22646, 13181.5]];
const B_EAST: P[] = [[22701.8, 13138], [22697, 13150.5], [22695, 13156.5], [22694, 13163], [22694.7, 13169.5], [22696, 13174.5]], B_NORTH: P[] = [[22685, 13183], [22675, 13179.5], [22668, 13178], [22660, 13178], [22652.6, 13179.5], [22646, 13181]];
const B_SAIL: P[] = [[22646, 13181], [22655, 13166], [22663, 13158.5], [22675, 13147.7], [22684, 13144.5], [22693.8, 13140.5], ...B_EAST, ...B_NORTH.slice(0, -1)];

/** The four houses of the north edge (dormitories): their middles; the long side runs 30 degrees up from the x axis. */
const HOUSES: P[] = [[22736.5, 13345.5], [22763.5, 13361], [22790, 13376.5], [22817, 13392]], HU: P = [0.866, 0.5];
/** The lawn inside the ring of trees. */
const LAWN: P[] = [[22697, 13263], [22705, 13274], [22718, 13277], [22733, 13281], [22750, 13280], [22765, 13272], [22776, 13262], [22783, 13250], [22787, 13232], [22788, 13214], [22785, 13195], [22778, 13178], [22768, 13163], [22756, 13154], [22744, 13159], [22733, 13167], [22721, 13174], [22709, 13181], [22700, 13188], [22696, 13200], [22696, 13230]];
const TERRACE: P[] = [[22669, 13200], [22696, 13199], [22697, 13258], [22690, 13262], [22672, 13252], [22668, 13216]];
const DRIVE: P[] = [[22640, 13299], [22648, 13283], [22659, 13274], [22675, 13266], [22695, 13252]];
const RING: P[] = [[22646, 13292], [22677, 13309], [22707, 13320], [22737, 13320], [22749, 13316], [22776, 13302], [22800, 13281], [22806, 13262], [22808, 13233], [22808, 13198], [22800, 13172], [22796, 13141], [22796, 13128]];
const DIRT: P[] = [[22702, 13184], [22716, 13172], [22733, 13160], [22750, 13150], [22766, 13143], [22785, 13137], [22792, 13128]];
const PITCH_AT: P = [22837, 13348], PITCH_U: P = [0.555, -0.832];
/** Sports hall: north-west, north-east, south-east and south-west corners of its walls. */
const HALL: P[] = [[22781.5, 13326], [22820, 13347], [22832.5, 13326], [22794.5, 13304.5]];
/** Celal Bayar Caddesi: a point of its middle, the way it runs, and the way to its south-east side. */
const ROAD: P = [22634, 13316], RU: P = [0.861, 0.508], RS: P = [0.508, -0.861];
const road = (t: number, out = 0): P => [ROAD[0] + RU[0] * t + RS[0] * out, ROAD[1] + RU[1] * t + RS[1] * out];
const PARKING: P[] = [[22596, 13258], [22627, 13240], [22644, 13278], [22632, 13292], [22626, 13298], [22592, 13280]];

/** Ground: the lawn and its ring path, the red terrace before the fronts, drives, the car park, the road with its red pavements, forest floor everywhere else. */
function ground(g: Ground) {
  const Z = ZONES.university;
  // dark floor under the woods, green grass over the rest of the campus, dry patches where the pictures show them
  g.paint(Z, C.REEDS);
  g.paint([[22592, 13268], [22622, 13232], [22665, 13198], [22700, 13190], [22716, 13170], [22750, 13148], [22786, 13136], [22800, 13175], [22814, 13208], [22814, 13290], [22860, 13330], [22833, 13398], [22800, 13418], [22755, 13388], [22720, 13328], [22645, 13343], [22600, 13323], [22562, 13310]], C.LAWN);
  for (const [x, y, r] of [[22712, 13194, 6], [22768, 13257, 4], [22726, 13226, 7]]) g.paint(curve([[x - r, y], [x - r * 0.3, y + r * 0.7], [x + r, y + r * 0.2], [x + r * 0.2, y - r * 0.6]]), C.FIELD);
  g.way(RING, 3.4, C.PATH);
  g.way(DIRT, 5.5, C.LOOSE);
  // the trodden sand round the south building and the rubble bank beside it
  g.paint([[22640, 13180], [22655, 13150], [22676, 13134], [22702, 13128], [22712, 13150], [22722, 13170], [22700, 13190], [22670, 13200], [22650, 13188]], C.LOOSE);
  g.paint(TERRACE, C.BRICKS);
  g.paint([[22682, 13286], [22690, 13268], [22710, 13271], [22733, 13277], [22732, 13285], [22690, 13278]], C.PAVE);
  g.way([[22695.5, 13201], [22696.5, 13258]], 1.6, C.GRAVEL);
  g.way(DRIVE, 9.5, C.PAVERS);
  g.paint([[22640, 13299], [22634, 13290], [22646, 13268], [22655, 13268], [22652, 13285]], C.PAVERS);
  g.paint(PARKING, C.PAVE);
  // the lane behind the houses and before the sports hall, the green strip between
  g.paint([[22722, 13331], [22826, 13393], [22832, 13384], [22729, 13321]], C.PAVE);
  g.paint([[22742, 13321], [22824, 13368], [22828, 13360], [22748, 13314]], C.PAVERS);
  g.way([[22750, 13336], [22824, 13379]], 3, C.LAWN);
  for (const c of HOUSES) g.paint(rect(c, HU, 24, 21), C.PAVE);
  g.paint([[22776, 13322], [22800, 13296], [22836, 13310], [22838, 13322], [22820, 13352]], C.CONCRETE);
  // the pitch and its red running strip
  g.paint(rect(PITCH_AT, PITCH_U, 50, 27), C.CLAY);
  g.paint(rect([22815, 13268], [0.35, -0.94], 44, 17), C.FIELD);
  // the road: asphalt with a kerb and red brick pavements, painted only where this zone reaches
  for (let t = -80; t < 215; t += 4) {
    for (const [out, w, c] of [[6, 2.8, C.BRICKS], [-6, 2.8, C.BRICKS], [0, 9.4, C.ASPHALT], [4.7, 0.4, C.KERB], [-4.7, 0.4, C.KERB]] as const) {
      if (!inside(Z, ...road(t + 2, out))) continue;
      g.paint([road(t, out - w / 2), road(t + 4.1, out - w / 2), road(t + 4.1, out + w / 2), road(t, out + w / 2)], c, () => true);
    }
    for (const out of [3.9, -3.9, 0]) if (inside(Z, ...road(t + 2, out)) && (out || t % 8 === 0)) g.paint([road(t, out - 0.09), road(t + 3.9, out - 0.09), road(t + 3.9, out + 0.09), road(t, out + 0.09)], C.LINE, () => true);
  }
}

/** A white rim along a curve, and dark glass shows below it: the edge of a sail roof. */
function rim(s: Stage, l: P[], z: number) {
  walk(l, 1, 0.5, (x, y, dx, dy) => s.box(x, y, [dx, dy], 1.15, 1.1, z - 0.15, z + 0.75, plain(WHITE, 0xfaf8f2)));
}
/** A ring of white round a hole in a roof, the hole in shade. */
function eye(s: Stage, at: P, r: number, z: number, roof: number) {
  const g = s.heightAt(...at);
  s.prism(arc(at, r, 0, 342, 19), g + z, g + z + 0.1, { roof: Roof.PLAIN, wc: 0x6d4a4a, rc: roof });
  rim(s, arc(at, r, 0, 360, 24), g + z - 0.2);
  s.prism(arc([at[0] + 0.5, at[1] - 0.5], r * 0.55, 0, 340, 17), g + z, g + z + 0.16, plain(0x5c5052, 0x6b5b5e));
}
/** A round white column with a base and a capital. */
function column(s: Stage, at: P, from: number, to: number, r = 0.55) {
  const g = s.heightAt(...at);
  s.turn(...at, [[g + from, r * 1.3], [g + from + 0.5, r * 1.3], [g + from + 0.55, r], [g + to - 0.5, r], [g + to - 0.45, r * 1.3], [g + to, r * 1.3]], 0xfaf8f3);
}

/** The north building: plinth and steps, white storeys with ribbon windows, the colonnade and the curved bay of the front, the sail roof with its eye and letters. */
function north(s: Stage) {
  const { prism, box, turn, rod } = s, g = s.heightAt(22655, 13228);
  prism(offset(A_BODY, 0.5), g - 1, g + 1.8, plain(0xd9d3c8, 0xd5cfc3));
  prism(A_BODY, g + 0.8, g + 13, { wall: Wall.RIBBON, floor: 3.7, wc: WHITE, rc: 0xe6e2da });
  s.plant(A_SOUTH.concat([[22668, 13206], [22645, 13197]]), g + 13, 4, 71);
  s.plant([[22655, 13255], [22672, 13245], [22668, 13240], [22656, 13250]], g + 13, 3, 72);
  // the sail: a storey of dark glass, its salmon roof, white rims along the two hollow sides
  prism(A_SAIL, g + 12, g + 16, { wall: Wall.GLASS, wc: WHITE, rc: SALMON, roof: Roof.PLAIN });
  rim(s, A_SOUTH, g + 15.6); rim(s, A_NORTH, g + 15.6);
  rim(s, [[22650.3, 13265], [22647.2, 13260], [22641.2, 13246], [22636.7, 13238.6]], g + 15.5); rim(s, [[22638.2, 13221.4], [22640, 13205.7], [22641.7, 13195.7]], g + 15.5);
  for (const [a, b] of [[[22644, 13200], [22650, 13222]], [[22651, 13218], [22668, 13224]], [[22647, 13243], [22662, 13236]]] as [P, P][]) rod(a, g + 16.15, b, g + 16.15, 0.12, 0xc7746c);
  // the eye on the west side: a drum with its own disc of roof
  prism(arc([22640.6, 13230.4], 9.3, 0, 342, 24), g + 12, g + 16.6, { wall: Wall.GLASS, wc: WHITE, rc: SALMON, roof: Roof.PLAIN });
  rim(s, arc([22640.6, 13230.4], 9, 70, 300, 30), g + 16.2);
  eye(s, [22645.2, 13230], 4.3, 16.65, SALMON);
  // ducts on the roof
  for (const [x, y, l, w] of [[22664, 13225.5, 8, 0.8], [22666, 13228, 0.8, 3.4], [22657, 13212, 2.2, 1.4], [22655, 13250, 1.8, 1.8]]) box(x, y, [0.97, -0.24], l, w, g + 16, g + 16.7, plain(0xb9b2ae, 0xcac4bf));
  // the name in red letters on a frame along the ridge, facing east
  const from: P = [22646, 13208.5], to: P = [22651.6, 13249.5], u = unit(from, to), name = "ANTALYA BELEK UNIVERSITESI", len = Math.hypot(to[0] - from[0], to[1] - from[1]), step = len / name.length;
  for (const z of [16.6, 18.5]) rod(from, g + z, to, g + z, 0.08, 0x8a8f94);
  for (let k = 0; k <= name.length; k += 3) rod([from[0] + u[0] * step * k, from[1] + u[1] * step * k], g + 16, [from[0] + u[0] * step * k, from[1] + u[1] * step * k], g + 18.6, 0.07, 0x8a8f94);
  for (let k = 0; k < name.length; k++) if (name[k] !== " ") box(from[0] + u[0] * step * (k + 0.5), from[1] + u[1] * step * (k + 0.5), u, step * 0.72, 0.5, g + 16.7, g + 18.5, plain(RED, 0xd8404a, { neon: 0xff4a55 }));
  // the front, to the east: tall white columns before dark glass, an upper storey over them with a curved bay in the middle
  prism([[22668.8, 13205], [22672.8, 13205.5], [22676.3, 13250], [22672, 13251]], g + 9.4, g + 13.6, { wall: Wall.CUBES, floor: 3.8, wc: 0xeceae4, rc: WHITE });
  for (let k = 0; k <= 9; k++) if (k !== 4 && k !== 5) column(s, [22672.6 + k * 0.33, 13207 + k * 4.6], 1.8, 9.6, 0.62);
  for (const y of [13222.5, 13230.5]) column(s, [22675.8, y], 1.8, 9.6, 0.55);
  const bay: P[] = [[22670, 13216.5], [22674, 13218], [22676.8, 13221.5], [22677.8, 13226.5], [22677.2, 13231.5], [22675, 13236], [22671, 13238]];
  prism(bay, g + 9.4, g + 10.8, plain(RED, RED, { neon: 0x9a2028 })); prism(offset(bay, -0.25), g + 10.8, g + 12.7, { wall: Wall.GLASS, wc: WHITE, rc: WHITE });
  prism(bay, g + 12.7, g + 13.5, plain(BLUE, BLUE)); prism(bay, g + 13.5, g + 14.3, plain(WHITE, 0xfaf8f2));
  // the red doorway under it, the red carpet down the steps, a white ramp on either side
  box(22673.6, 13226.5, [0, 1], 9, 2.4, g + 1.8, g + 5.4, plain(RED, 0xd2323a)); box(22675, 13226.5, [0, 1], 3, 0.3, g + 1.8, g + 4.4, plain(0x272f3a));
  for (let k = 0; k < 7; k++) {
    const x = 22674.4 + k * 0.85, z = g + 1.55 - k * 0.25;
    box(x, 13228, [0, 1], 46, 0.9, g - 0.5, z, plain(0xc9c3b8, k % 2 ? 0xd8d3c9 : 0xe4e0d8));
    box(x, 13226.5, [0, 1], 2.6, 0.92, z, z + 0.05, plain(RED, 0xc4303a));
    for (const y of [13217.5, 13236]) box(x + 1.2, y, [0, 1], 3.2, 0.95, g - 0.5, z + 0.35, plain(0xe6e2da, 0xf2efe8));
  }
  for (const y of [13216, 13219, 13234.5, 13237.5]) rod([22674.5, y], g + 2.8, [22681.5, y], g + 1.1, 0.1, 0x5f666d);
  // west: the lower roofed wing by the gate drive, two steel escape stairs
  prism([[22637.5, 13250], [22646.5, 13263], [22643, 13266], [22635, 13253]], g - 1, g + 5, { wc: SHADE, rc: 0xcbbfae, roof: Roof.PLAIN });
  for (const [x, y] of [[22634, 13244], [22632.5, 13222]]) for (let f = 0; f < 4; f++) box(x, y, [0.97, 0.24], 3, 4, g + 2.6 + f * 3.2, g + 2.8 + f * 3.2, plain(0x8f969c, 0xb9bdc0, { airy: true }));
  turn(22633, 13222, [[g, 0.16], [g + 13, 0.16]], 0x8f969c);
  s.rooms([A_BODY[0], A_BODY[1], A_BODY[2], A_BODY[3]], g + 1.8, 3, 3.7, 3.4, 0.35);
}

/** The south building: white storeys and white piers, the dark red sail with its eye shaped like a drop, the round stair tower, the front to the north-east. */
function south(s: Stage) {
  const { prism, box, rod } = s, g = s.heightAt(22675, 13162);
  prism(offset(B_BODY, 0.4), g - 1, g + 1.2, plain(0xd9d3c8, 0xcfc9bd));
  prism(B_BODY, g + 0.2, g + 13, { wall: Wall.RIBBON, floor: 3.2, wc: WHITE, rc: 0x97949a });
  prism(B_SAIL, g + 12, g + 16, { wall: Wall.GLASS, wc: WHITE, rc: DARKRED, roof: Roof.PLAIN });
  rim(s, B_EAST, g + 15.6); rim(s, B_NORTH, g + 15.6); rim(s, B_SAIL.slice(0, 6), g + 15.4);
  // the eye: a drop of roof standing higher, its point to the north-east
  const drop = curve([[22663.2, 13155], [22666, 13163], [22673, 13165.8], [22680.5, 13168], [22682.3, 13166], [22680.5, 13158], [22680, 13150.5], [22672.5, 13146.6], [22666, 13148.5]], 4);
  prism(drop, g + 15, g + 17, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: WHITE, rc: DARKRED });
  rim(s, [...drop, drop[0]], g + 16.6);
  eye(s, [22674.6, 13159.6], 3.9, 17.05, DARKRED);
  rod([22678, 13167], g + 17.1, [22686, 13171.5], g + 17.1, 0.25, 0xd9b0aa);
  // the lower flat roofs of the south bays and the white piers between their windows
  for (const l of [[[22676, 13147.5], [22686, 13143], [22688.5, 13147.5], [22678.5, 13152]], [[22688, 13142], [22699.5, 13137], [22701, 13141.5], [22690.5, 13146.5]]] as P[][]) prism(l, g + 12.6, g + 14.2, plain(WHITE, 0x8f8c92));
  const sw = B_BODY.slice(0, 7);
  for (let i = 0; i + 1 < sw.length; i++) {
    const u = unit(sw[i], sw[i + 1]), d = Math.hypot(sw[i + 1][0] - sw[i][0], sw[i + 1][1] - sw[i][1]), n = Math.round(d / 6);
    for (let k = 0; k <= n; k++) { const t = (k / Math.max(1, n)) * d; box(sw[i][0] + u[0] * t + u[1] * 0.35, sw[i][1] + u[1] * t - u[0] * 0.35, u, 0.8, 0.7, g, g + 13.1, plain(0xfaf8f3)); }
  }
  // the round tower of stairs at the south-west corner: floor upon floor of white and dark glass
  const at: P = [22665.6, 13147.8];
  for (let f = 0; f < 4; f++) { prism(arc(at, 4.6, 0, 340, 17), g + f * 3.25 - (f ? 0 : 1), g + f * 3.25 + 1.2, plain(WHITE)); prism(arc(at, 4.2, 0, 340, 17), g + f * 3.25 + 1.2, g + f * 3.25 + 3.25, { wc: GLASS, rc: WHITE, neon: f % 2 ? 0xc9a060 : undefined }); }
  prism(arc(at, 4.7, 0, 340, 17), g + 13, g + 14, plain(WHITE, 0xfaf8f2));
  // the front to the north-east: columns, the red doorway
  const front: P[] = [[22695.5, 13176], [22684, 13185], [22672, 13193.5]], u = unit(front[0], front[2]), out: P = [u[1], -u[0]];
  walk(front, 4.2, 0.5, (x, y) => column(s, [x + out[0] * 1.8, y + out[1] * 1.8], 0, 10, 0.5));
  box(22684.8 + out[0] * 1.2, 13185 + out[1] * 1.2, u, 6, 2.4, g, g + 4.6, plain(RED, 0xd2323a));
  s.rooms(sw, g + 0.2, 4, 3.2, 3.6, 0.3);
  s.rooms([B_BODY[6], B_BODY[7], B_BODY[8], B_BODY[9]], g + 0.2, 4, 3.2, 3.6, 0.3);
}

/** The white gate over the drive: four round columns, three pointed arches, a pediment, the porter's lodge under the middle one. */
function gate(s: Stage) {
  const { box, turn } = s, a: P = [22628.5, 13293.5], b: P = [22650, 13304.5], u = unit(a, b), n: P = [-u[1], u[0]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = s.heightAt(22640, 13300);
  const at = (t: number, d: number): P => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d];
  const cols = [0.7, 8.2, L - 8.2, L - 0.7], bays = [4.45, L / 2, L - 4.45];
  for (let t = 0.3; t < L; t += 0.5) {
    const e = Math.min(...bays.map(c => Math.abs(t - c) / 3.35)), low = e < 1 ? 4.4 + 3.4 * (1 - e ** 1.8) : 4, top = 8.6 + 2.5 * (1 - Math.abs(t - L / 2) / (L / 2));
    for (const d of [0.3, 3.9]) box(...at(t, d), u, 0.62, 0.6, g + low, g + top, plain(0xf4f1e8));
    box(...at(t, 2.1), u, 0.62, 4.8, g + top - 0.3, g + top, plain(0xfaf8f2, 0xd9c9b2));
  }
  for (const t of cols) for (const d of [-0.5, 4.7]) {
    turn(...at(t, d), [[g, 0.72], [g + 0.6, 0.72], [g + 0.65, 0.55], [g + 7.6, 0.5]], 0xfaf7ee);
    box(...at(t, d + (d < 0 ? 0.25 : -0.25)), u, 1.7, 1.4, g + 7.6, g + 8.1, plain(0xfaf7ee));
  }
  for (const t of [1.9, L - 1.9]) box(...at(t, 2.1), u, 1.6, 3.4, g - 0.5, g + 4.8, plain(0xf4f1e8, 0xfaf8f2));
  // the porter's lodge, its windows and its flat roof
  box(...at(L / 2, 2.1), u, 6.2, 2.6, g, g + 3.3, plain(0xf6f3ea));
  box(...at(L / 2, 0.76), u, 5.6, 0.1, g + 1.1, g + 2.8, plain(0x2b3440, 0x2b3440, { neon: 0xd0a868 }));
  for (let t = -2.8; t <= 2.8; t += 0.95) box(...at(L / 2 + t, 0.7), u, 0.1, 0.12, g + 1.1, g + 2.8, plain(0xf6f3ea));
  box(...at(L / 2, 2.1), u, 7, 3.4, g + 3.3, g + 3.7, plain(0xfaf8f2, 0xe9e5dc));
  box(...at(L / 2, 0.4), u, 7.2, 1.2, g, g + 0.3, plain(0xd9d3c8));
  // red and blue banners, gate pillars with round lamps at the roadside
  for (const [t, c] of [[8.2, BLUE], [L - 8.2, RED]]) box(...at(t + 0.6, -1.2), u, 1.1, 0.15, g + 1, g + 4.6, plain(c, c));
  for (const t of [-3.5, L + 3.5]) { box(...at(t, 3), u, 1, 1, g, g + 3, plain(0xf4f1e8)); turn(...at(t, 3), [[g + 3, 0.15], [g + 3.2, 0.42], [g + 3.6, 0.42], [g + 3.8, 0.1]], 0xfdf6d8); }
}

/** The grandstand: a curved bank of seats under a white roof of sheet metal, facing the lawn. */
function stand(s: Stage) {
  const { prism, box } = s, g = s.heightAt(22710, 13288);
  const front: P[] = [[22690, 13277.5], [22700, 13280.8], [22710, 13282.8], [22721, 13283.6], [22732, 13284]], back: P[] = [[22685, 13290.5], [22694, 13294.3], [22705, 13296.8], [22719, 13298], [22733, 13298]];
  const mix = (i: number, t: number): P => [front[i][0] + (back[i][0] - front[i][0]) * t, front[i][1] + (back[i][1] - front[i][1]) * t];
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < 4; k++) prism([mix(i, 0.1 + k * 0.12), mix(i + 1, 0.1 + k * 0.12), mix(i + 1, 0.22 + k * 0.12), mix(i, 0.22 + k * 0.12)], g - 0.5, g + 0.4 + k * 0.45, plain(0xcbbba6, k % 2 ? 0xd7c7ae : 0xbfa98e));
    prism([mix(i, 0.62), mix(i + 1, 0.62), back[i + 1], back[i]], g - 0.5, g + 5.9, plain(0x9a8a78, 0xf2efea));
  }
  const eaves: P[] = front.map((_, i) => mix(i, 0.36));
  prism([...eaves, ...[...back].reverse()], g + 5.9, g + 6.5, { roof: Roof.METAL, wall: Wall.PLAIN, wc: 0xfaf8f4, rc: 0xf1ece6 });
  // the row of bays along the front: white piers, a tan canvas hung under the roof in each
  walk(eaves, 4.1, 0.1, (x, y, dx, dy) => {
    box(x + dy * 1.6, y - dx * 1.6, [dx, dy], 0.55, 0.5, g, g + 4.9, plain(0xfaf8f4));
    box(x + dx * 2.05 + dy * 0.9, y + dy * 2.05 - dx * 0.9, [dx, dy], 3.3, 2, g + 4.4, g + 4.6, plain(0xc7a986, 0xd3b894));
    box(x + dx * 2.05 + dy * 2, y + dy * 2.05 - dx * 2, [dx, dy], 4.1, 0.35, g + 4.5, g + 4.9, plain(0xfaf8f4));
  });
  for (const i of [0, 4]) box((front[i][0] + back[i][0]) / 2, (front[i][1] + back[i][1]) / 2, unit(front[i], back[i]), Math.hypot(back[i][0] - front[i][0], back[i][1] - front[i][1]), 0.5, g, g + 6.4, plain(0xf2efe8));
  // benches and tables of the terrace in front
  for (let k = 0; k < 12; k++) { const q: P = [22693 + k * 3.2, 13274.5 + hash(k, 601) * 3 + k * 0.45]; box(...q, [1, 0.15], 1.4, 0.8, g, g + 0.75, plain(0x6a5a4c, 0x8a7a68)); if (k % 2) s.person(q[0] + 1.3, q[1], 610 + k); }
}

/** One of the white houses: four storeys, balconies at both ends of the south front, a glazed stair in the middle, two low hipped roofs, a red steel fire stair on the west end. */
function house(s: Stage, c: P, k: number) {
  const { prism, box, rod } = s, g = s.heightAt(...c), n: P = [-HU[1], HU[0]], q = (a: number, b: number): P => [c[0] + HU[0] * a + n[0] * b, c[1] + HU[1] * a + n[1] * b];
  prism(rect(c, HU, 20, 15.4), g - 1, g + 12.6, { wall: Wall.CUBES, floor: 3.15, wc: WHITE, rc: 0xdedbd4 });
  for (const e of [-6.6, 6.6]) {
    prism(rect(q(e, -8.3), HU, 5.6, 1.4), g - 1, g + 12.6, { wall: Wall.CUBES, floor: 3.15, wc: 0xfaf8f3, rc: 0xe6e3dc });
    for (let f = 1; f < 4; f++) { box(...q(e, -9.6), HU, 6, 1.4, g + f * 3.15 - 0.22, g + f * 3.15, plain(0xfaf8f3, 0xe9e5dc)); box(...q(e, -10.25), HU, 6, 0.12, g + f * 3.15, g + f * 3.15 + 1, plain(0xb9c9d1, 0xf4f1ea, { airy: true })); }
  }
  box(...q(0, -7.75), HU, 3.4, 0.2, g + 0.2, g + 12.4, plain(0x4a6274, 0x4a6274, { neon: 0xa88a58 }));
  for (let f = 0; f < 5; f++) box(...q(0, -7.9), HU, 3.6, 0.2, g + f * 3.15, g + f * 3.15 + 0.25, plain(0xfaf8f3));
  for (let j = 0; j < 4; j++) box(...q(0, -8.4 - j * 0.6), HU, 3.6, 0.65, g - 0.5, g + 1.2 - j * 0.3, plain(0xd9d3c8));
  for (const e of [-5.4, 5.4]) prism(rect(q(e, 0), HU, 8.6, 15.8), g + 12.6, g + 13.1, { roof: Roof.HIP, slope: 0.36, wc: 0xfaf8f3, rc: 0xe4e2de });
  prism(rect(q(0, 2), HU, 3.6, 6.4), g + 12.6, g + 15.4, { wall: Wall.CUBES, floor: 2.6, wc: 0xfaf8f3, rc: 0xd9d6cf });
  for (const e of [-1.4, 1.4]) box(...q(e, 6.4), HU, 0.9, 0.9, g + 12.6, g + 16, plain(0xf4f1ea, 0x9a9690));
  // the fire stair: a round cage of red steel, a landing to every storey
  const at = q(-11.6, -2.5);
  for (let j = 0; j < 8; j++) { const a = j * 0.785, p: P = [at[0] + Math.cos(a) * 1.6, at[1] + Math.sin(a) * 1.6]; rod(p, g, p, g + 12.8, 0.08, 0xa8452f); }
  for (let j = 0; j < 40; j++) { const a = j * 0.8, z = g + j * 0.3; rod(at, z, [at[0] + Math.cos(a) * 1.55, at[1] + Math.sin(a) * 1.55], z, 0.11, 0xb4533a); }
  for (const e of [-7.6, -5.4, 5.4, 7.6]) box(...q(e, 7.85), HU, 0.9, 0.3, g + 7.2, g + 7.8, plain(0xd9d9d4, 0xd9d9d4, { airy: true }));
  s.rooms([q(-10, -7.8), q(10, -7.8)], g, 4, 3.15, 3.4, 0.4);
  if (k === 1 || k === 2) s.canopy(rect(q(12.2, 1), HU, 4.4, 7), 2.9, 0xf2efe8);
}

/** The sports hall with its two slopes of white sheet, the low flat wing south of it, and the sheds behind the pitch. */
function hall(s: Stage) {
  const { prism, box } = s, [a, b, c, d] = HALL, g = s.heightAt(22808, 13325), w = unit(d, a), half = Math.hypot(a[0] - d[0], a[1] - d[1]) / 2, mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m = mid(a, d), n = mid(b, c), u = unit(a, b);
  prism([d, c, b, a], g - 1, g + 7.4, plain(0xece9e2, 0xf4f2ee));
  for (const [edge, out, sign] of [[a, -w[0], -1], [d, w[0], 1]] as [P, number, number][]) {
    const kx = (sign * w[0] * 2.4) / half, ky = (sign * w[1] * 2.4) / half;
    prism(sign < 0 ? [m, n, b, a] : [d, c, n, m], g + 7.2, g + 9.8, { roof: Roof.SEAM, wc: 0xf0eee8, rc: out < 0 ? 0xf6f4f0 : 0xdcd8d4, plane: [kx, ky, g + 7.4 - kx * edge[0] - ky * edge[1]], bright: true });
  }
  // high windows on the south front, doors below
  const len = Math.hypot(c[0] - d[0], c[1] - d[1]), v = unit(d, c), out: P = [v[1], -v[0]];
  for (let t = 3; t < len - 2; t += 4.4) box(d[0] + v[0] * t + out[0] * 0.08, d[1] + v[1] * t + out[1] * 0.08, v, 2.4, 0.16, g + 4.8, g + 6.4, plain(0x4a5c6c, 0x4a5c6c, { neon: hash(Math.round(t), 611) < 0.5 ? 0xd0a868 : undefined }));
  box((a[0] + d[0]) / 2 - u[0] * 0.1, (a[1] + d[1]) / 2 - u[1] * 0.1, w, 4, 0.3, g, g + 3, plain(0x6a747c));
  const annex: P = [22815.5, 13308.5];
  prism(rect(annex, u, 31, 9.5), g - 1, g + 3.8, { wc: 0xe4ddd0, rc: 0xb9b0a6 });
  box(annex[0] - 14, annex[1] - 9, u, 5, 4, g - 0.5, g + 3, plain(0xd9d2c6, 0xa89888));
  s.plant(rect(annex, u, 29, 8), g + 3.8, 4, 612);
  // the long white tunnel shed and the little red-roofed hut by the wood
  prism(rect([22850, 13319], u, 23, 4.4), g - 0.5, g + 1.8, { roof: Roof.VAULT, slope: 0.5, wc: 0xd9d6cf, rc: 0xe9e6de });
  prism(rect([22843, 13314], u, 14, 2.6), g - 0.5, g + 1.4, plain(0xb9b6ae, 0xc9c6c0));
  prism(rect([22853, 13301], u, 5.4, 4), g - 0.5, g + 2.6, { roof: Roof.HIP, slope: 0.5, wc: 0xe9e2d4, rc: 0xb4533a });
  // the roofed shed north of the road's trees, between the gate and the school's pitch
  prism(rect([22627, 13323], RU, 20, 9), g - 0.5, g + 3.2, { roof: Roof.HIP, slope: 0.2, wc: 0xcfc6b6, rc: 0x9d7f76 });
}

/** Terrace edge, statue, flags, the road's fence, poles, eucalyptus and palms, the gazebos along the ring path, rubble, people. */
function grounds(s: Stage) {
  const { box, turn, rod } = s;
  // the hedge and small round trees between terrace and lawn, the statue of Atatürk before the steps
  for (const [from, to] of [[13201, 13216], [13228, 13258]]) s.hedge([[22694, from], [22695, to]], 0.6, 1, 620);
  for (let k = 0; k < 9; k++) if (k !== 3) s.tree([22694.4 + k * 0.13, 13204 + k * 6.4], 1.5 + hash(k, 621) * 0.4, "leaf", 622 + k, 3.6);
  const g = s.heightAt(22693, 13223);
  box(22693.4, 13223, [0, 1], 1.6, 1.6, g, g + 1.8, plain(0x23262b, 0x33363b));
  turn(22693.4, 13223, [[g + 1.8, 0.34], [g + 2.8, 0.42], [g + 3.5, 0.5], [g + 3.8, 0.2]], 0x3c4440); turn(22693.4, 13223, [[g + 3.8, 0.24], [g + 4.2, 0.25], [g + 4.4, 0.08]], 0x3c4440);
  for (let k = 0; k < 6; k++) { const q: P = [22695.8, 13205 + k * 10]; rod(q, g, q, g + 6.5, 0.07, 0xc9cdd0); box(q[0] + 0.7, q[1], [1, 0], 1.3, 0.08, g + 5.4, g + 6.4, plain(k % 2 ? RED : WHITE, k % 2 ? RED : WHITE, { airy: true })); }
  s.flags([[22670, 13262], [22676, 13259]], 3, [WHITE, BLUE, RED]);
  for (let y = 13206; y < 13260; y += 13) s.lamp([22691.5, y], 4.6);
  for (let t = 0; t < 70; t += 17) s.lamp([22646 + t * 0.78, 13291 - t * 0.6], 4.6);
  for (const [i, q] of RING.entries()) if (i % 2) s.lamp([q[0] + 2.6, q[1]], 4);
  // the fence along the road: a low wall, white pillars, black railings; open at the gate
  for (let t = 24; t < 222; t += 3.6) {
    const q = road(t, 8.2), z = s.heightAt(...q);
    box(...road(t + 1.8, 8.2), RU, 3.7, 0.35, z - 0.5, z + 0.7, plain(0xbdb8ae, 0xd9d5cc));
    box(...q, RU, 0.6, 0.6, z, z + 2.2, plain(0xf0ede4, 0xfaf8f2));
    for (const h of [1.3, 1.9]) rod(q, z + h, road(t + 3.6, 8.2), z + h, 0.05, 0x23282c);
    for (let j = 0.6; j < 3.6; j += 0.6) rod(road(t + j, 8.2), z + 0.7, road(t + j, 8.2), z + 1.9, 0.04, 0x23282c);
  }
  // tall eucalyptus behind the fence and on both sides of the gate, palms before the houses
  for (let t = 24, k = 0; t < 225; t += 6.2, k++) {
    if (t > 110 && t < 225 && k % 3 === 0) s.palm(road(t, 9.6), 8 + hash(k, 631) * 3, 632 + k);
    else s.tree(road(t + hash(k, 633) * 2, 10.6 + hash(k, 634) * 2.5), 2.4 + hash(k, 635), "leaf", 636 + k, 10 + hash(k, 637) * 4);
  }
  for (let t = -62, k = 0; t < -30; t += 5.6, k++) for (const out of [9, 15]) s.tree(road(t + (out > 9 ? 2.6 : 0), out + hash(k, 641) * 1.5), 2.6 + hash(k, 642), k % 3 ? "leaf" : "pine", 643 + k * 2 + out, 8 + hash(k, out, 644) * 4);
  // the close wood: along the canal on the west and south of the lawn
  for (const [w, seed] of [[[[22601, 13258], [22608, 13232], [22626, 13192], [22640, 13170], [22656, 13148], [22634, 13188], [22640, 13200], [22630, 13240]], 690], [[[22660, 13141], [22676, 13127], [22710, 13127], [22760, 13133], [22786, 13136], [22766, 13139], [22740, 13152], [22712, 13170], [22700, 13131]], 691], [[[22706, 13128], [22786, 13136], [22764, 13139], [22748, 13147], [22725, 13161], [22710, 13170], [22706, 13150]], 692]] as [P[], number][]) {
    for (let y = 13124, j = 0; y < 13262; y += 5, j++) for (let x = 22596 + (j % 2) * 2.8; x < 22790; x += 5.6) {
      const k = Math.round(x * 3 + y * 7), q: P = [x + (hash(k, seed) - 0.5) * 2.4, y + (hash(k, seed + 7) - 0.5) * 2.4];
      if (inside(w, ...q) && inside(ZONES.university, ...q) && s.clear(...q, 2)) s.tree(q, 2.4 + hash(k, seed, 1) * 1.4, hash(k, seed, 2) < 0.55 ? "pine" : "leaf", k, 6 + hash(k, seed, 3) * 4);
    }
  }
  for (let t = 30; t < 210; t += 34) s.lamp(road(t, 6.6), 8.5);
  // the car park west of the gate: two rows of cars, a row of young trees between them
  for (let k = 0; k < 9; k++) { s.tree([22601 + k * 2.9, 13268 + k * 1.55], 1.3, "leaf", 650 + k, 3.4); }
  // the avenue of trees along the entrance drive's east side
  walk([[22653, 13291], [22662, 13281], [22676, 13272], [22694, 13261]], 5.4, 1, (x, y, _dx, _dy, at) => s.tree([x + 1.6, y + 3.4], 2 + hash(Math.round(at), 651), "leaf", 652 + Math.round(at), 5.5));
  // the trees that ring the lawn: firs and palms on both sides of the path
  walk(RING.slice(3), 6.6, 2, (x, y, dx, dy, at) => {
    const k = Math.round(at);
    for (const side of [-1, 1]) { const out = 4 + hash(k, side, 661) * 2.4, q: P = [x - dy * side * out, y + dx * side * out], v = hash(k, side, 662); if (!inside(ZONES.university, ...q)) continue; if (v < 0.2) s.palm(q, 6 + hash(k, 663) * 2, k * 2 + side); else s.tree(q, 2 + hash(k, side, 664) * 1.2, v < 0.45 ? "cypress" : v < 0.7 ? "pine" : "leaf", 665 + k * 3 + side, v < 0.45 ? 8 + hash(k, 666) * 3 : 6 + hash(k, 667) * 3); }
  });
  // wooden gazebos beside the path, under the trees
  for (const [i, q] of ([[22790.5, 13141], [22800.5, 13148], [22797, 13165], [22809.5, 13171], [22812.5, 13181], [22813, 13196], [22811, 13207], [22812, 13217]] as P[]).entries()) {
    const z = s.heightAt(...q);
    for (const e of [-1.4, 1.4]) for (const f of [-1.1, 1.1]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 2.4, 0.1, 0x8a6a4c);
    s.prism(rect(q, [1, i % 2 ? 0.3 : -0.2], 3.6, 3), z + 2.4, z + 2.55, { roof: Roof.HIP, slope: 0.45, wc: 0x9a7a5a, rc: 0xc0a283 });
    box(...q, [1, 0], 1.6, 0.8, z, z + 0.7, plain(0x7a5a3c, 0x9a7a5a));
  }
  // the stones heaped beside the south building
  walk([[22691, 13196], [22700, 13188], [22712, 13176], [22716, 13171]], 1.5, 0, (x, y, _dx, _dy, at) => { const k = Math.round(at * 5); s.boulder(x + hash(k, 675) * 1.6, y + hash(k, 676) * 1.6, 0.45 + hash(k, 677) * 0.5, 678 + k, [0xd9d5cb, 0xc3bdb0]); });
  // students
  s.crowd(TERRACE, 34, 681); s.crowd([[22642, 13286], [22668, 13264], [22680, 13268], [22652, 13294]], 10, 682); s.crowd(LAWN, 14, 683);
  for (const [x, y] of [[22688, 13272], [22704, 13216], [22736, 13318], [22760, 13347], [22800, 13376]]) s.person(x, y, x);
}

export const university: Resort = {
  name: "university",
  zone: ZONES.university,
  ground,
  courts: [{ kind: "football", at: PITCH_AT, u: PITCH_U, l: 46, w: 23, round: C.PITCH, fence: 6 }],
  lots: [{ l: [[22601, 13281], [22620, 13291.5]], full: 0.85 }, { l: [[22598, 13261], [22627, 13277]], full: 0.8 }, { l: [[22609, 13251], [22634, 13264]], full: 0.6 }],
  shapes(s) {
    north(s); south(s); gate(s); stand(s);
    for (const [k, c] of HOUSES.entries()) house(s, c, k);
    hall(s); grounds(s);
  },
  tree(x, y, _r, k) {
    const near = (p: P[], m: number) => inside(offset(p, m), x, y);
    if (near(A_BODY, 4) || near(B_BODY, 4) || near(LAWN, 1) || near(TERRACE, 1) || near(HALL.slice().reverse(), 3) || HOUSES.some(c => near(rect(c, HU, 24, 20), 0)) || inside(rect(PITCH_AT, PITCH_U, 50, 27), x, y) || inside(rect([22710, 13288], [1, 0.1], 50, 22), x, y) || inside(rect([22626, 13323], RU, 22, 11), x, y) || inside(rect([22848, 13311], [0.88, 0.48], 30, 22), x, y)) return null;
    const t = (x - ROAD[0]) * RU[0] + (y - ROAD[1]) * RU[1], out = (x - ROAD[0]) * RS[0] + (y - ROAD[1]) * RS[1];
    if (Math.abs(out) < 9 || (Math.hypot(x - 22640, y - 13300) < 14)) return null;
    if (DRIVE.some(q => Math.hypot(x - q[0], y - q[1]) < 8) || RING.concat(DIRT).some(q => Math.hypot(x - q[0], y - q[1]) < 4)) return null;
    if (x > 22822 && y < 13300) return "pine";
    if (y < 13170) return k < 0.6 ? "pine" : "leaf";
    if (x > 22775 && y < 13300) return k < 0.3 ? "cypress" : k < 0.6 ? "pine" : "leaf";
    return t > -60 && k < 0.12 ? "palm" : k < 0.45 ? "pine" : "leaf";
  },
};
