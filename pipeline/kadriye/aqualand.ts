// The west of Aqua Land: the Wave Shock Pool with its white beach and fan of loungers, the red rock mountain of Tower Falls with its needle and
// flag, the rock wall round the pool, the tangle of slides on steel legs (Sea Voyager, Starship, Rafting Rapids, Abyss) and their splash pool, the
// Aqua Tower's water play house in its shallow round pool, thatched huts, paths, palms, the road outside. Measured off the satellite pictures of
// 2026 (things high up lean about 0.6 m up the picture for every metre of height), OpenStreetMap's traces of the slides, huts and beach, and
// photographs of the park from the air and the ground.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { pick } from "../props.ts";
import { C, Roof } from "../shapes.ts";
import { type P3, parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

/** The middle of the circle the wave pool's beach is drawn round. */
const HUB: P = [23306, 12281];
const round = (r: number, deg: number): P => [HUB[0] + r * Math.cos((deg * Math.PI) / 180), HUB[1] + r * Math.sin((deg * Math.PI) / 180)];
/** The wave pool: the shore from the north corner round to the south, then the dam at its deep end and the foot of the rock wall. */
const SHORE: P[] = [[23299.5, 12311], [23304, 12309.6], [23308, 12308.8], [23312, 12307.6], [23316, 12305.8], [23320, 12303.6], [23323.6, 12301.2], [23327, 12298.4], [23329.6, 12295], [23331.6, 12291.2], [23333.4, 12287.6], [23334.6, 12283.8], [23335.4, 12280], [23335.8, 12276], [23335.6, 12272.6], [23335, 12269.2], [23333.2, 12263.4], [23329.6, 12258.6], [23325, 12257]];
const WAVE: P[] = [...SHORE, [23316.5, 12262.4], [23309.5, 12264.1], [23300, 12260], [23289.5, 12253], [23277, 12275.5], [23288, 12282.8], [23299, 12290], [23299, 12300], [23298.6, 12307]];
/** The splash pool the big slides end in, and the Aqua Tower's shallow pool with the paving round it. */
const SPLASH: P[] = [[23278.5, 12328.7], [23289.8, 12321.6], [23295.8, 12331.2], [23284.6, 12338.2]];
const PADDLE = curve([[23310.7, 12388.8], [23318, 12387], [23324.7, 12382], [23327.9, 12373], [23328.6, 12365], [23326, 12358], [23320, 12352.6], [23312.7, 12350], [23306, 12351.8], [23300, 12356], [23294, 12362.7], [23293, 12368.4], [23296, 12372.4], [23302, 12377.3], [23305.2, 12382.8], [23307.3, 12387.6]], 4);
const RING: P[] = [[23286.5, 12360], [23291, 12373], [23300, 12390.7], [23308.7, 12396], [23320, 12392], [23328.7, 12384], [23333.4, 12368], [23329, 12356.5], [23323, 12348.5], [23310, 12347.4], [23300, 12351], [23290, 12353]];
/** The road round the park's south-west corner (its middle line). */
const ROAD: P[] = [[23362, 12200.3], [23300.4, 12201.9], [23289.8, 12208.7], [23242.1, 12300.5], [23263.3, 12341.1]];
const MOUNTAIN: P[] = [[23285, 12243], [23290, 12250], [23295, 12256], [23301, 12260.5], [23309.5, 12263.5], [23317, 12262], [23321.5, 12255], [23319.5, 12247], [23312.5, 12243], [23305, 12240.5], [23296, 12236], [23289, 12237]];
const WALL_WEST: P[] = [[23270.5, 12276], [23277, 12275.6], [23288, 12282.8], [23299, 12290], [23299, 12300], [23298.6, 12308], [23297.5, 12316], [23295.5, 12322], [23291, 12319], [23293, 12310], [23293.6, 12300], [23292.6, 12293], [23284, 12286.5], [23274, 12281.5], [23270, 12280]];
const WALL_DAM: P[] = [[23264.5, 12277], [23270.5, 12276], [23273.4, 12271.6], [23284.6, 12252], [23287.6, 12244], [23284, 12240], [23276, 12254], [23270, 12265.5]];
const ROCKS_EAST: P[] = [[23318, 12262], [23325, 12257.3], [23330, 12259], [23329.5, 12253], [23336, 12251], [23333, 12247.5], [23325, 12246.5], [23319, 12250]];
const PAVILION: P[] = [[23345, 12316.5], [23359.2, 12325], [23370, 12306], [23359.3, 12299], [23355, 12297.5]];
const UNDER_SLIDES: P[] = [[23257, 12283], [23273, 12283], [23292, 12294], [23293, 12312], [23291, 12320], [23278, 12328], [23266, 12337], [23255, 12337], [23245, 12325], [23250, 12307]];
/** Thatched huts round the beach, as OpenStreetMap outlines them: middle, the way the long side runs, length, width. */
const HUTS: [P, number, number, number][] = [[[23308.3, 12326], 55, 5.4, 4.4], [[23312.3, 12328.6], 68, 3.4, 3.2], [[23315.3, 12333.2], 24, 5.4, 4.2], [[23325.8, 12334.9], 22, 5, 4.4], [[23337.6, 12328], 56, 6.4, 4.6], [[23342.2, 12324.2], 52, 5.2, 4.2], [[23344.4, 12240.8], -13, 5.4, 4.8], [[23350.4, 12239.7], 3, 4.6, 4.6], [[23356.4, 12243.6], -28, 4.8, 4.4]];
const BOARDWALKS = [72, 34, -8];

/** Rock cast in concrete: warm lit faces and tops. */
const ROCKS: [number, number][] = [[0xbd7f55, 0xd39e72], [0xae7049, 0xc58a60], [0xc99066, 0xe0ae82], [0xa46647, 0xbb7f58], [0xc2865c, 0xdaa678], [0xb47552, 0xcb9066]];
const ORANGE = 0xc7662a, BROWN = 0xb0522a, WHITE = 0xf3eee2, YELLOW = 0xf0b32a, GOLD = 0xe39a1c, CREAM = 0xf2dc97, STEEL = 0x93a5b2, STEELD = 0x6f8292, THATCH = 0x6f5c49;

/** A mass of rock over an outline: close-set crags, each drawn in three narrowing lifts, as high as `high` says at its spot. */
function massif(s: Stage, p: P[], high: (x: number, y: number) => number, step: number, seed: number) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  for (let y = Math.max(...ys), j = 0; y >= Math.min(...ys); y -= step * 0.78, j++) for (let x = Math.min(...xs) + (j % 2) * step * 0.5; x <= Math.max(...xs); x += step) {
    const k = Math.round(x * 13) * 31 + Math.round(y * 11), px = x + (hash(k, seed, 1) - 0.5) * step * 0.65, py = y + (hash(k, seed, 2) - 0.5) * step * 0.65;
    if (!inside(p, px, py) || !s.on([px, py])) continue;
    const h = high(px, py) * (0.82 + hash(k, seed, 3) * 0.3); if (h < 0.5) continue;
    crag(s, px, py, step * (0.66 + hash(k, seed, 4) * 0.28), h, k + seed);
  }
}
/** One crag: a ragged column that narrows to a point on its way up, leaning a little. */
function crag(s: Stage, x: number, y: number, r: number, h: number, k: number) {
  const g = s.heightAt(x, y), [wc, rc] = pick(ROCKS, hash(k, 1)), n = 4 + Math.floor(hash(k, 2) * 3), turnBy = hash(k, 3) * 6.28;
  const lift = (f: number, z0: number, z1: number, ox: number, oy: number) => s.prism(Array.from({ length: n }, (_, i): P => { const a = turnBy + (i / n) * 6.2832, q = r * f * (0.68 + hash(k, i, 4) * 0.6); return [x + ox + Math.cos(a) * q, y + oy + Math.sin(a) * q]; }), z0, z1, plain(wc, rc, { seed: k & 1023 }));
  const dx = (hash(k, 5) - 0.5) * r * 0.45, dy = (hash(k, 6) - 0.5) * r * 0.45;
  if (h < 2.4) { lift(1, g - 0.4, g + h * 0.75, 0, 0); lift(0.55, g + h * 0.7, g + h, dx, dy); return; }
  lift(1.15, g - 0.6, g + h * (0.42 + hash(k, 7) * 0.2), 0, 0);
  lift(0.9, g + h * 0.38, g + h * (0.68 + hash(k, 8) * 0.12), dx, dy);
  lift(0.66, g + h * 0.64, g + h * 0.88, dx * 1.6, dy * 1.6);
  lift(0.42, g + h * 0.86, g + h * 0.97, dx * 2, dy * 2);
  lift(0.2, g + h * 0.95, g + h * 1.04, dx * 2.3, dy * 2.3);
}

/** The mountain: peaks [x, y, height, how far they spread]; the first carries the needle and the flag. */
const PEAKS: [number, number, number, number][] = [[23298.5, 12248, 34, 13], [23304, 12246.5, 28, 8], [23309.5, 12249.5, 22, 9], [23294, 12248, 26, 9], [23304, 12256, 19, 9], [23315.5, 12253, 14, 8], [23290, 12244.5, 16, 7], [23293.5, 12241, 21, 8], [23299.5, 12240, 22, 8]];
function mountain(s: Stage) {
  const { box, turn, rod, add, heightAt } = s;
  massif(s, MOUNTAIN, (x, y) => {
    let h = 4; for (const [px, py, ph, r] of PEAKS) { const d = Math.hypot(x - px, y - py) / r; if (d < 1.2) h = Math.max(h, ph * Math.max(0.14, 1 - d ** 1.6 * 0.8)); }
    if (Math.abs(x - 23305.8) < 3.4 && y < 12247) h = Math.min(h, 13);   // the slide's tunnel stays in sight
    return h;
  }, 2.75, 11);
  // ribs standing proud of the faces
  for (const [i, [x, y, h]] of ([[23289.5, 12238.5, 13], [23293.5, 12236.8, 19], [23298.5, 12237, 15], [23286.5, 12242.5, 15], [23312.5, 12243.5, 18], [23316.5, 12246.5, 12], [23320, 12251, 9], [23301.5, 12239, 23]] as const).entries()) crag(s, x, y, 1.6, h, 900 + i);
  // shrubs that have taken root on its ledges
  for (const [i, [x, y, z]] of ([[23292, 12238, 8], [23296.5, 12236.5, 12], [23314, 12244, 7], [23286.5, 12243, 9], [23317.5, 12248.5, 6], [23300, 12237, 6]] as const).entries()) s.bush(x, y - 1.2, 1.1 + hash(i, 25) * 0.6, 990 + i, heightAt(x, y) + z);
  // the needles
  for (const [i, [x, y, b, t, r]] of ([[23298.4, 12248, 26, 38, 2.3], [23296, 12248.6, 22, 33, 1.4], [23304, 12246.6, 21, 31.5, 1.6], [23309.5, 12249.5, 17, 25.5, 1.3], [23293.5, 12247, 19, 29, 1.4], [23290, 12244.5, 11, 20, 1.2]] as const).entries()) for (let k = 0; k < 3; k++) crag(s, x + (hash(i, k, 21) - 0.5) * 0.7, y + (hash(i, k, 22) - 0.5) * 0.7, r * (1 - k * 0.24), b + ((t - b) * (k + 1)) / 3, 950 + i * 7 + k);
  const g = heightAt(23298.4, 12248);
  rod([23298.4, 12248], g + 38, [23298.4, 12248], g + 43.6, 0.14, 0xd9dcdb); add({ k: "flag", x: 23298.4, y: 12248, t: g + 43.4, g: 2.2 });
  // the tunnel the slide comes out of, and the spiral stair beside it
  const t = heightAt(23305.8, 12244.6), mouth: P = [23305.6, 12244.9];
  for (const [w, z0, z1] of [[3, 16.6, 19.6], [2.4, 19.6, 20.3], [1.4, 20.3, 20.7]]) box(...mouth, [1, 0], w, 0.9, t + z0, t + z1, plain(0x241a15));
  for (const e of [-2.1, 2.1]) crag(s, mouth[0] + e, mouth[1] + 0.3, 1.2, 21.5, 970 + Math.round(e));
  crag(s, mouth[0], mouth[1] + 2.2, 2.4, 25, 975);
  const q: P = [23310.4, 12242.2];
  for (const e of [-1.3, 1.3]) for (const f of [-1.3, 1.3]) rod([q[0] + e, q[1] + f], t, [q[0] + e, q[1] + f], t + 18, 0.12, STEEL);
  for (let z = 3, k = 0; z <= 18; z += 3, k++) { turn(q[0], q[1], [[t + z, 1.7], [t + z + 0.18, 1.7]], 0xc9d0d4); for (let a = 0; a < 8; a++) { const u = (a / 8) * 6.283, v = ((a + 1) / 8) * 6.283, p: P = [q[0] + Math.cos(u) * 1.7, q[1] + Math.sin(u) * 1.7]; rod(p, t + z + 1.1, [q[0] + Math.cos(v) * 1.7, q[1] + Math.sin(v) * 1.7], t + z + 1.1, 0.06, 0xe9ecec); rod(p, t + z, p, t + z + 1.1, 0.05, 0xe9ecec); box(q[0] + Math.cos(u + 0.39) * 1.1, q[1] + Math.sin(u + 0.39) * 1.1, [Math.cos(u + 0.39), Math.sin(u + 0.39)], 1.2, 0.5, t + z - 3 + a * 0.375, t + z - 3 + a * 0.375 + 0.12, plain(0xb9c2c8, 0xd9dee0, { airy: true })); } }
}

/** The rock wall round the pool's deep side, the rocks behind the dam and toward the beach, the islet. */
function walls(s: Stage) {
  const { box, rod, prism, heightAt, add } = s;
  massif(s, WALL_WEST, (x, y) => (Math.hypot(x - 23293, y - 12314) < 5 ? 11 : y < 12286 ? 8.5 : 6.5), 2.1, 31);
  massif(s, WALL_DAM, (x, y) => (Math.hypot(x - 23282.5, y - 12249) < 4 ? 10 : 4.5), 2.2, 37);
  massif(s, ROCKS_EAST, (x, y) => (Math.hypot(x - 23322, y - 12255) < 4 ? 6 : 3.6), 1.9, 41);
  for (const [i, [x, y, h, r]] of ([[23270, 12279, 10.5, 1.5], [23283.5, 12284, 10, 1.3], [23296.5, 12295, 8.5, 1.2], [23283, 12248, 13, 1.6], [23276.5, 12258, 7, 1.4], [23270, 12270, 7.5, 1.4], [23294, 12315, 13, 1.7]] as const).entries()) crag(s, x, y, r, h, 990 + i);
  // the islet: a low tongue of rock from the wall, and loose stones off its end
  massif(s, [[23298.8, 12295], [23303, 12294.6], [23309, 12294.2], [23311.6, 12296], [23309, 12298.6], [23303.5, 12299.6], [23299, 12301]], (x, y) => (x < 23302 ? 2.2 : 1.1 + hash(Math.round(x), Math.round(y)) * 0.6), 1.7, 43);
  for (const [i, [x, y]] of ([[23313.4, 12298.4], [23315.6, 12299.4]] as const).entries()) crag(s, x, y, 0.8, 0.7, 996 + i);
  // the dam at the deep end: a timber wall the waves come from under, a railed walk on top, water sheeting down its face
  const a: P = [23276.4, 12274.4], b: P = [23288.8, 12252.8], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = heightAt(...a);
  box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 1.8, g - 0.5, g + 3.2, plain(0x3f5148, 0x9a7a5a));
  for (let k = 0; k <= 9; k++) {
    const q: P = [a[0] + u[0] * (l * k) / 9 - u[1] * 1, a[1] + u[1] * (l * k) / 9 + u[0] * 1];
    rod(q, g, q, g + 4.4, 0.13, 0x54432f);
    if (k < 9) { const n: P = [q[0] + u[0] * l / 9, q[1] + u[1] * l / 9], m: P = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; rod(q, g + 4.3, n, g + 4.3, 0.1, 0x8a6a48); rod(q, g + 3.2, m, g + 4.3, 0.08, 0x8a6a48); rod(n, g + 3.2, m, g + 4.3, 0.08, 0x8a6a48); add({ k: "fall", x: m[0] + 0.3, y: m[1] + 0.2, dx: 0.87, dy: 0.5, w: 1.5, t: g + 2.9, out: 1.1, seed: 300 + k, low: g }); }
  }
  // falls off the rocks into the pool
  add({ k: "fall", x: 23274.5, y: 12276.6, dx: 0.75, dy: 0.66, w: 2.2, t: g + 9.5, out: 3.6, seed: 341, low: g });
  add({ k: "fall", x: 23290, y: 12253.6, dx: 0.3, dy: 0.95, w: 1.8, t: g + 7.5, out: 2.6, seed: 343, low: g });
  add({ k: "fall", x: 23283.4, y: 12281.2, dx: 0.5, dy: -0.87, w: 3.2, t: g + 8.6, out: 3, seed: 345, low: g });
  // the jet thrown from high on the mountain's side into the deep end
  add({ k: "fall", x: 23285.6, y: 12251.5, dx: 0.12, dy: 0.99, w: 1.5, t: g + 17, out: 15, seed: 347, low: g });
  // the walk with blue rails along the wall's foot on the pool side
  const walkway: P[] = [[23297.6, 12310], [23297.8, 12301], [23297.8, 12291.5], [23288, 12284.8], [23278, 12277.8]];
  walk(walkway, 1.6, 0.8, (x, y, dx, dy, at) => { const z = heightAt(x, y) + 1.2 + Math.max(0, 1 - at / 16) * 0; box(x, y, [dx, dy], 1.66, 1.1, z, z + 0.2, plain(0xc9cdd0, 0xd9dcdb)); box(x + dy * 0.55, y - dx * 0.55, [dx, dy], 1.66, 0.14, z + 0.9, z + 1.05, plain(0x2b63b5, 0x3a7fd0, { airy: true })); if (Math.round(at) % 3 === 0) rod([x + dy * 0.55, y - dx * 0.55], z - 1.2, [x + dy * 0.55, y - dx * 0.55], z + 1, 0.09, 0x2b63b5); });
  // the lifeguards' lodge on the rocks by the mountain's foot, with the park's board
  const gz = heightAt(23320, 12257);
  prism(rect([23319.5, 12258.4], [0.94, -0.34], 5.4, 3.4), gz, gz + 5.4, plain(0x8d6a45, 0x8d6a45, { wall: 16 }));
  prism(rect([23319.5, 12258.4], [0.94, -0.34], 6.4, 4.4), gz + 5.4, gz + 6.2, { roof: Roof.HIP, slope: 0.4, wc: 0x55705a, rc: 0x5c7a62 });
  box(23319.5, 12260.4, [0.94, -0.34], 4.8, 0.16, gz + 5.6, gz + 6.9, plain(0x2e2a28, 0x3a3634));
}

/** A ball of bright gores and bands, checkered: the slides' big round chambers. */
function ball(s: Stage, x: number, y: number, z: number, r: number, a: number, b: number) {
  const g = s.heightAt(x, y) + z, even = [a, b, a, b, a, b, a, b], odd = [b, a, b, a, b, a, b, a], lats = [-90, -48, -6, 36, 70, 90];
  for (let k = 0; k + 1 < lats.length; k++) {
    const at = (t: number): P => { const q = (t * Math.PI) / 180; return [g + Math.sin(q) * r, Math.max(0.35, Math.cos(q) * r)]; }, m = (lats[k] + lats[k + 1]) / 2;
    s.add({ k: "lathe", x, y, prof: [at(lats[k]), at(m), at(lats[k + 1])], tex: 0, c: a, seed: k, gores: k % 2 ? odd : even });
  }
}
/** An open dish slides swirl round in: a banded funnel with a thick rim. */
function dish(s: Stage, x: number, y: number, z: number, r: number, gores: number[], inner: number) {
  const g = s.heightAt(x, y) + z;
  s.add({ k: "lathe", x, y, prof: [[g - 1.5, r * 0.25], [g - 0.6, r * 0.75], [g + 0.55, r], [g + 0.75, r * 0.94]], tex: 0, c: gores[0], seed: 1, gores });
  s.turn(x, y, [[g + 0.76, r * 0.8], [g + 0.8, r * 0.76]], inner); s.turn(x, y, [[g + 0.82, r * 0.22], [g + 0.9, r * 0.16]], gores[0]);
}
/** A steel column with a foot and a collar. */
function column(s: Stage, x: number, y: number, h: number, c = STEEL, r = 0.3) { if (!s.on([x, y])) return; const g = s.heightAt(x, y); s.turn(x, y, [[g, r * 1.9], [g + 0.5, r * 1.8], [g + 0.55, r]], 0xe9ebea); s.turn(x, y, [[g + 0.5, r], [g + h, r]], c); }
/** A lattice tower: posts at the corners, a frame at every storey, braces crossing on each side. */
function lattice(s: Stage, p: P[], h: number, rise: number, c = STEEL) {
  const g = s.heightAt(...p[0]);
  for (const [i, a] of p.entries()) {
    const b = p[(i + 1) % p.length];
    column(s, a[0], a[1], h, c, 0.24);
    for (let z = 0; z + 0.5 < h; z += rise) { const t = Math.min(h, z + rise); s.rod(a, g + t, b, g + t, 0.09, c); s.rod(a, g + z, b, g + t, 0.07, STEELD); s.rod(b, g + z, a, g + t, 0.07, STEELD); }
  }
}

/** The four big slides: from a start deck twenty metres up, round and round, into one pool. */
function slides(s: Stage) {
  const k = parkKit(s), { box, prism, rod, heightAt } = s;
  const g = heightAt(23266, 12296), along = (l: [number, number, number][], w: number, colours: number[], tube = true, each = 3.2) => k.flume(l as P3[], w, colours, { tube, each, post: 8, legs: STEEL });
  // Sea Voyager: the great banded ring over everything, then the dish, then down in orange
  along([[23263, 12298, 19], [23258.2, 12308.4, 17.6], [23256.2, 12314.4, 16.6], [23258.4, 12320.6, 15.6], [23263.9, 12324, 14.6], [23269.8, 12324.8, 13.8], [23274.4, 12323, 13], [23276.6, 12318.6, 12.2], [23278, 12313.2, 11.6], [23276.4, 12309.8, 11.2], [23270, 12308.8, 10.4], [23266.5, 12312.6, 9.8]], 2.5, [ORANGE, WHITE]);
  along([[23266.5, 12312.6, 9.8], [23268, 12316, 9], [23272, 12317.6, 8.4], [23275.6, 12314, 7.8], [23272.6, 12311, 7], [23270.4, 12312.8, 6], [23276.3, 12315.6, 4.4], [23280.2, 12320.8, 2], [23282.6, 12325.4, 0.3]], 2.2, [ORANGE, ORANGE, BROWN]);
  // the stacked yellow coils high in the middle, fed from the deck and leaving for the loops by the wall
  along([[23266, 12301, 19], [23271, 12302.6, 18.2], ...s.coil([23275.6, 12304.6], 3.5, 200, 2.6, 17.6, 12.4), [23279.6, 12296.4, 10.6], [23283.6, 12296, 9.8]], 1.8, [YELLOW, YELLOW, CREAM]);
  along([[23283.6, 12296, 9.8], ...s.coil([23285.4, 12300.6], 3.6, -90, 1.5, 9.4, 6.4), [23283, 12310, 3.6], [23286.8, 12321.6, 1.2]], 1.6, [CREAM, CREAM, GOLD], false);
  // Starship: the yellow stacked coil on the west, the long yellow loops by the wall
  along([[23261, 12297, 20], [23257, 12303.8, 19], ...s.coil([23253.4, 12303.4], 3.7, 20, 2.55, 18.4, 12.6), [23260.4, 12303.4, 12], [23264.7, 12306.8, 11.6], [23272, 12308, 11]], 1.9, [YELLOW, YELLOW, GOLD]);
  along([[23272, 12308, 11], [23276.2, 12307, 10.6], [23279.6, 12299.2, 9.6], [23280, 12294, 9], [23282.6, 12291.6, 8.6], [23286.2, 12291.6, 8.2], [23288.9, 12295, 7.6], [23286.8, 12297.8, 7.2], [23283, 12299.8, 6.6], [23279.4, 12303.4, 5.8], [23280, 12307.8, 5], [23285, 12315, 3], [23288.6, 12321.8, 0.4]], 1.9, [CREAM, CREAM, YELLOW], false);
  // Rafting Rapids: banded, a tight turn under the deck and out
  along([[23267.4, 12297.5, 18.6], [23270.3, 12298.8, 17.8], [23272.8, 12301.4, 17], [23273.2, 12304.8, 16.2], [23271.2, 12306.4, 15.6], [23268.2, 12306, 15], [23267.2, 12303, 14.4], [23268.4, 12300.6, 14], [23270.4, 12300, 13.6], [23275.6, 12303, 12.4], [23279, 12306, 11], [23280.8, 12308.6, 9.8], [23278.8, 12312, 8.4], [23279, 12315, 7], [23280.4, 12317.6, 5.8], [23283, 12321.2, 3], [23284.7, 12324.6, 0.3]], 2.3, [WHITE, BROWN], true, 2.6);
  // Abyss: brown-orange, through the checkered ball and down a cream chute
  along([[23268.7, 12294.8, 18], [23275, 12297.2, 17], [23277.2, 12296, 16.2], [23277.7, 12293, 15.6], [23276.2, 12291, 15.2], [23273.4, 12291, 14.8], [23272, 12293.8, 14.4], [23272.6, 12298.6, 13.8], [23277.4, 12301.4, 13.2], [23283.2, 12303, 13], [23287.4, 12306, 12.8], [23288.4, 12308.4, 12.4], [23285.8, 12314.2, 11], [23283.8, 12317.2, 10], [23280.2, 12316, 9], [23279.6, 12313, 8.2], [23282.4, 12310.6, 7.2], [23285.4, 12313.2, 5.8], [23284, 12316.6, 4.6]], 2, [BROWN, ORANGE]);
  along([[23284, 12316.6, 4.6], [23285.4, 12320, 2.2], [23286.8, 12323.2, 0.3]], 1.8, [CREAM, YELLOW], false, 1.4);
  ball(s, 23289.6, 12308.4, 14.4, 4.4, ORANGE, WHITE);
  ball(s, 23260.4, 12321.4, 11.4, 3.1, WHITE, ORANGE);
  dish(s, 23271.4, 12314, 7.4, 4.9, [WHITE, ORANGE, WHITE, ORANGE, WHITE, ORANGE, WHITE, ORANGE], 0xd9883a);
  k.flume(s.coil([23271.4, 12314], 5, 0, 1, 8.5, 8.4) as P3[], 0.9, [ORANGE, WHITE], { tube: true, each: 2.6, post: 1e9, smooth: 3 });
  // the legs under the coils and chambers, with their braces
  const legs: [number, number, number][] = [[23255, 12311, 16], [23258, 12323, 14.6], [23267, 12327, 13.8], [23275.6, 12325.6, 12.6], [23280.4, 12311.4, 11], [23266.4, 12317.6, 6.6], [23276, 12309, 10.6], [23249.8, 12306.6, 16], [23250.6, 12299.6, 15.6], [23257.6, 12300, 15], [23257.4, 12306.6, 18], [23292, 12305.6, 11], [23287.4, 12311.6, 11], [23292.4, 12311.6, 12], [23283, 12292.4, 8.4], [23289.4, 12297.4, 7.4], [23274, 12289.6, 14.6], [23280.4, 12299, 12.6], [23262.6, 12318.6, 9], [23258.6, 12324, 9.4]];
  for (const [x, y, h] of legs) column(s, x, y, h);
  for (let i = 0; i < legs.length; i++) for (let j = i + 1; j < legs.length; j++) { const [ax, ay, ah] = legs[i], [bx, by, bh] = legs[j], d = Math.hypot(ax - bx, ay - by); if (d < 8.5) { const h = Math.min(ah, bh); rod([ax, ay], g + 1, [bx, by], g + h * 0.62, 0.08, STEELD); rod([ax, ay], g + h * 0.62, [bx, by], g + h * 0.62, 0.09, STEEL); } }
  // the start deck: a steel tower, floors, a flat canvas roof, people waiting
  const deck: P[] = [[23259.6, 12291.6], [23270, 12294], [23267.6, 12302.6], [23257.6, 12299.4]];
  lattice(s, deck, 19, 4.75);
  for (const z of [9.5, 19]) prism(deck, g + z, g + z + 0.3, plain(0x8fa2ae, 0xc3cbd0, { airy: true }));
  for (let i = 0; i < 4; i++) { const a = deck[i], b = deck[(i + 1) % 4]; rod(a, g + 20.4, b, g + 20.4, 0.08, 0xe9ecec); rod(a, g + 19, a, g + 22.4, 0.14, 0xe9ecec); }
  prism(rect([23264, 12297.4], unit(deck[0], deck[1]), 9, 7), g + 22.4, g + 22.8, plain(0xd9d4c6, 0xf1ede0, { airy: true }));
  for (const [x, y] of [[23262, 12296], [23265, 12298.6], [23267.6, 12296.4], [23261, 12298.8], [23266.4, 12300]]) s.turn(x, y, [[g + 19.3, 0.32], [g + 20.6, 0.22], [g + 20.9, 0.2]], pick([0xc98a64, 0x2f6fae, 0xd9482f], hash(x, y)));
  // the stair up to it, flights to and fro over a frame
  const foot: P[] = [[23258.4, 12296.2], [23261.6, 12288.6], [23269.8, 12292], [23266.4, 12299]];
  lattice(s, foot, 9.5, 3.2, 0xa9b7c0);
  for (let f = 0; f < 6; f++) for (let i = 0; i < 9; i++) { const t = f % 2 ? 1 - i / 9 : i / 9, x = 23260.6 + t * 7 + (f % 2) * 0.6, y = 12290.6 + t * 3 + (f % 2) * 2.4, z = g + f * 3.1 + i * 0.34; box(x, y, [0.92, 0.39], 0.95, 1.4, z, z + 0.2, plain(0x6f7f8a, 0x9aa8b0, { airy: true })); if (i % 4 === 0) rod([x, y], z, [x, y], z + 1.2, 0.06, 0xd9dee0); }
}

/** Under the slides: the splash pool with its lane ropes, the lattice pergola beside it, rocks, stacked rings. */
function splash(s: Stage) {
  const { turn, heightAt, slats, canopy, box } = s, g = heightAt(23284, 12330), u: P = [0.53, 0.85];
  for (const e of [-3.4, 0, 3.4]) { const a: P = [23286 - u[1] * e, 12323.6 + u[0] * e]; for (let t = 0.6; t < 10; t += 0.7) turn(a[0] + u[0] * t, a[1] + u[1] * t, [[g + 0.05, 0.16], [g + 0.25, 0.1]], Math.floor(t / 0.7) % 2 ? 0xf4f4f0 : 0xd9482f); }
  for (const e of [-4.6, -2.3, 0, 2.3]) { const q: P = [23285.8 - u[1] * e, 12325 + u[0] * e]; turn(q[0] + 0.4, q[1] + 0.7, [[g + 0.02, 1], [g + 0.2, 0.5]], 0xf4fbfc); }
  const roof: P[] = [[23289.6, 12321.6], [23296.6, 12337.4], [23303.6, 12334.8], [23297.4, 12318.4]];
  slats(roof, 3.4, 0xcfa764, 0.75); canopy(offset(ccw(roof), -0.8), 2.9, 0xb8935c, {}, 0x7a5a3c);
  for (const q of [[23293, 12322], [23295, 12327], [23297.4, 12332.4], [23296, 12321.6], [23300, 12329.6], [23299, 12323.6]] as P[]) { s.table(q, 0x9a7a52, hash(q[0], q[1]) * 3); s.person(q[0] + 1.2, q[1], Math.round(q[0] * 3)); }
  // railing round the pool
  s.rail([[23278, 12329], [23284.6, 12339], [23296.4, 12331.4]], 0x54656f, 0.07);
  for (const [i, [x, y, h]] of ([[23272, 12321.6, 6.5], [23274.6, 12326.4, 4.5], [23268.6, 12329.4, 5.2], [23272.4, 12334.4, 3.8], [23290.4, 12318.6, 8], [23294.6, 12315.8, 9.5], [23276, 12320.6, 3.5]] as const).entries()) for (let k = 0; k < 3; k++) crag(s, x + (hash(i, k, 51) - 0.5) * 2.6, y + (hash(i, k, 52) - 0.5) * 2.4, 1.2 + hash(i, k, 53) * 0.5, h * (0.6 + 0.4 * hash(i, k, 54)), 1100 + i * 4 + k);
  for (let i = 0; i < 26; i++) { const x = 23273 + (i % 7) * 1.55 + hash(i, 61) * 0.5, y = 12342.4 + Math.floor(i / 7) * 1.5 + (i % 7) * 0.42, z = heightAt(x, y), c = i % 3 ? YELLOW : 0x2f86c8; for (let k = 0; k < 1 + Math.floor(hash(i, 62) * 4); k++) turn(x, y, [[z + k * 0.3, 0.62], [z + k * 0.3 + 0.24, 0.66], [z + k * 0.3 + 0.28, 0.3]], c); }
  for (const [x, y] of [[23279.4, 12342], [23282.6, 12340.6]]) box(x, y, [0.85, 0.52], 2.2, 1.2, g, g + 2.4, { roof: Roof.HIP, slope: 0.4, wc: 0xe9dfca, rc: 0xb8935c });
}

/** A striped sea shell on a pole, as the water play house wears on its towers. */
function shell(s: Stage, x: number, y: number, z: number, r: number) { const g = s.heightAt(x, y) + z; for (let k = 0; k < 6; k++) { const h = g + k * r * 0.34, q = r * (1 - k * 0.155); s.turn(x, y, [[h, q * 0.72], [h + r * 0.14, q], [h + r * 0.34, q * 0.66]], k % 2 ? 0xf0e2c0 : 0xb8743a); } s.turn(x, y, [[g + r * 2.04, 0.14], [g + r * 2.45, 0.07]], 0xe9b63c); }
/** An umbrella of orange and cream gores over a platform. */
function cap(s: Stage, x: number, y: number, z: number, r: number, a: number, b: number) { const g = s.heightAt(x, y) + z; s.add({ k: "lathe", x, y, prof: [[g - 0.1, r], [g + 0.25, r * 0.96], [g + 0.75, r * 0.6], [g + 1.05, 0.12]], tex: 0, c: a, seed: 3, gores: [a, b, a, b, a, b, a, b] }); }
/** A made palm: a pole with drooping fronds of blue-green. */
function tinPalm(s: Stage, x: number, y: number, h: number) { const g = s.heightAt(x, y); s.rod([x, y], g, [x, y], g + h, 0.2, 0x8a6a42); for (let k = 0; k < 9; k++) { const a = k * 0.698, m: P = [x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3]; s.rod([x, y], g + h, m, g + h + 0.35, 0.22, k % 2 ? 0x3f8f7a : 0x57a88a); s.rod(m, g + h + 0.35, [x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3], g + h - 0.6, 0.15, 0x3f8f7a); } }

/** The Aqua Tower: decks on posts joined by ramps, umbrellas, shells and buckets on top, little slides coiling down into the shallow pool. */
function aquaTower(s: Stage) {
  const k = parkKit(s), { box, prism, turn, rod, heightAt } = s, g = heightAt(23311, 12369);
  prism(offset(PADDLE, -0.9), g - 0.3, g + 0.07, plain(0xbfe4de, 0xbfe4de, { airy: true }));
  prism(offset(PADDLE, -4.2), g - 0.3, g + 0.1, plain(0xd3ece4, 0xd3ece4, { airy: true }));
  // decks: middle, size, floor
  const decks: [number, number, number, number][] = [[23305.6, 12374, 4.2, 6], [23312.4, 12377.6, 3.4, 3.6], [23318.4, 12371, 4.2, 6.4], [23308.4, 12367.2, 3.6, 4.4], [23314.8, 12365, 4, 7.8], [23311.4, 12371.6, 3.2, 2.6]];
  for (const [i, [x, y, w, h]] of decks.entries()) {
    const p = rect([x, y], [0.97, 0.24], w, w);
    for (const q of p) { rod(q, g, q, g + h + 2.6, 0.17, 0xe8d9a8); turn(q[0], q[1], [[g, 0.42], [g + 0.4, 0.3]], 0xf4f1ea); }
    for (const z of h > 5 ? [h / 2, h] : [h]) { prism(p, g + z, g + z + 0.28, plain(0x4aa6a0, 0x67bdb4, { airy: true })); for (let e = 0; e < 4; e++) { const a = p[e], b = p[(e + 1) % 4], u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; box(...m, u, w, 0.14, g + z + 0.95, g + z + 1.2, plain(0x2f9fb0, 0x8fd0d8, { airy: true })); box(...m, u, w * 0.62, 0.12, g + z + 0.3, g + z + 0.9, plain(e % 2 ? CREAM : 0x8fd0d8, CREAM, { airy: true })); box(...m, u, 0.6, 0.18, g + z + 0.45, g + z + 0.85, plain(GOLD, GOLD, { airy: true })); } }
    rod(p[0], g, p[1], g + h, 0.08, 0xd99a2b); rod(p[1], g, p[2], g + h, 0.08, 0xd99a2b);
    if (i < 4) cap(s, x, y, h + 2.6, w * 0.62, i % 2 ? GOLD : 0xe57f22, i % 2 ? 0xf6e2b0 : 0xf0b84a);
  }
  // ramps and stairs between them, with teal rails and starfish
  const ramp = (a: [number, number, number], b: [number, number, number]) => { const u = unit([a[0], a[1]], [b[0], b[1]]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.7); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = g + a[2] + (b[2] - a[2]) * t; box(x, y, u, l / n + 0.08, 1.3, z, z + 0.2, plain(0xe8c060, 0xf0d488, { airy: true })); for (const e of [-0.68, 0.68]) box(x - u[1] * e, y + u[0] * e, u, l / n + 0.08, 0.14, z + 0.35, z + 1.05, plain(i % 4 === 2 ? GOLD : 0x3aa9b4, 0x8fd6da, { airy: true })); } };
  ramp([23307, 12375, 6], [23311.4, 12371.6, 2.6]); ramp([23312.4, 12377.6, 3.6], [23318, 12372.6, 6.4]); ramp([23318, 12369.6, 6.4], [23315.4, 12366, 7.8]); ramp([23308.4, 12367.2, 4.4], [23314, 12364.8, 7.8]); ramp([23306, 12373, 3], [23308.6, 12368, 4.4]);
  ramp([23300.6, 12377, 0.2], [23304.4, 12375.6, 3]); ramp([23310, 12383.4, 0.2], [23312.2, 12378.8, 3.6]); ramp([23322.6, 12374, 0.2], [23319, 12372, 3.2]);
  // the masts with shells, the tipping bucket, the umbrellas on poles
  for (const [x, y, z, r] of [[23314.8, 12365, 11.4, 1.9], [23318.6, 12371.4, 10.2, 1.6], [23305, 12374.6, 9.6, 1.1]]) { rod([x, y], g, [x, y], g + z, 0.2, 0xe8d9a8); shell(s, x, y, z, r); }
  cap(s, 23314.8, 12365, 10.3, 2.6, 0xe57f22, 0xf6e2b0); cap(s, 23318.4, 12371, 9.2, 2.3, GOLD, 0xf6e2b0); cap(s, 23311.4, 12371.6, 5.4, 1.5, 0x67bdd4, WHITE); cap(s, 23300.4, 12372.6, 3.8, 1.5, 0x67bdd4, WHITE);
  turn(23300.4, 12372.6, [[g, 0.14], [g + 3.8, 0.14]], 0xe8d9a8);
  const bx = 23306.4, by = 12373;
  rod([bx - 1.4, by], g + 8.4, [bx - 1.4, by], g + 11.6, 0.14, 0xe8d9a8); rod([bx - 1.4, by], g + 11.6, [bx, by], g + 11.8, 0.14, 0xe8d9a8);
  turn(bx, by, [[g + 9.7, 0.65], [g + 10, 0.85], [g + 11.5, 1.2], [g + 11.6, 1.05]], WHITE); box(bx, by - 1.15, [1, 0], 0.6, 0.12, g + 10.4, g + 11, plain(ORANGE));
  for (const [x, y, h] of [[23302.6, 12379, 6.4], [23321.4, 12366.6, 9], [23310.6, 12381.6, 6], [23298.6, 12365.4, 8.4], [23319.6, 12356, 10.5]]) tinPalm(s, x, y, h);
  // the slides
  const chute = (l: [number, number, number][], w: number, colours: number[], tube = false, each = 2.6) => {
    k.flume(l as P3[], w, colours, { tube, each, post: 5, legs: 0xe8d9a8 });
    const [x1, y1] = l[l.length - 1], [x0, y0] = l[l.length - 2], u = unit([x0, y0], [x1, y1]);
    box(x1 + u[0] * 1.3, y1 + u[1] * 1.3, u, 2.8, w + 0.3, g, g + 0.34, plain(colours[0], colours[colours.length - 1])); box(x1 + u[0] * 1.3, y1 + u[1] * 1.3, u, 2.6, w * 0.6, g + 0.34, g + 0.38, plain(0xbfe6ea));
  };
  const post = (x: number, y: number, h: number, c: number) => { rod([x, y], g, [x, y], g + h, 0.24, c); turn(x, y, [[g, 0.55], [g + 0.5, 0.42]], 0xf4f1ea); };
  chute([[23318.4, 12372.6, 6.4], [23321.6, 12376, 5.8], ...s.coil([23319, 12379.6], 3.5, 20, 1.5, 5.4, 1.6), [23313.4, 12381, 0.7], [23310.6, 12384, 0.3]], 1.5, [0x8fce92, 0xf4f6ee]); post(23319, 12379.6, 6.4, 0xb8dcb4);
  chute([[23312.4, 12377.6, 3.6], [23310.6, 12380.6, 3.4], ...s.coil([23307, 12380.4], 3, 30, 1.2, 3.2, 1), [23303.4, 12381, 0.3]], 1.3, [0x8fce92, 0xf4f6ee]); post(23307, 12380.4, 5, 0xb8dcb4);
  chute([[23305.6, 12372, 6], [23302.6, 12373, 5.6], ...s.coil([23299.4, 12368.8], 4.1, 60, 1.85, 5.4, 1.2), [23300, 12363.4, 0.6], [23303.2, 12361.6, 0.3]], 1.7, [0xd5922a, 0xecb43e], false, 4); post(23299.4, 12368.8, 7.4, 0x9a5a2a);
  chute([[23316.6, 12363.6, 7.8], [23320.6, 12362.6, 7], ...s.coil([23322.4, 12358.6], 3.9, 100, -1.3, 6.4, 1.6), [23320, 12353.4, 0.6], [23316.4, 12352.4, 0.3]], 1.6, [0xf2bc34, 0xf2bc34, 0xe8a224]); post(23322.4, 12358.6, 7.6, 0xd98a22);
  chute([[23312.8, 12364, 7.8], [23310.4, 12362.4, 6.8], ...s.coil([23307.2, 12360], 3.3, 50, 1.45, 6, 1.6), [23303.6, 12357.6, 0.9], [23301.6, 12359.4, 0.3]], 1.35, [0xcc2430, 0xd93a3c], true); post(23307.2, 12360, 9.4, 0xc4242c); tinPalm(s, 23307.2, 12360, 10.4);
  chute([[23309, 12367.6, 3], [23307.6, 12371, 2.6], [23303.6, 12372, 1.8], [23300.4, 12376, 1.1], [23302.4, 12379, 0.6]], 1.1, [ORANGE, WHITE], true, 1.8);
  // the dark looping flume on the west side
  chute([[23305.6, 12369.6, 3], [23301.6, 12365.6, 2.6], ...s.coil([23297.4, 12362.6], 2.2, 30, -1.05, 2.3, 1), [23301.4, 12361.6, 0.7], [23304.4, 12357.4, 0.3]], 1.2, [0x6a4a34, 0x7d5a3e], true);
  // the great yellow bowl on the south side, a tube feeding it
  const bowl: P = [23313.4, 12356.8];
  s.add({ k: "lathe", x: bowl[0], y: bowl[1], prof: [[g + 0.8, 0.9], [g + 1.6, 2.9], [g + 3.1, 3.9], [g + 3.4, 3.75]], tex: 0, c: 0xe8a52c, seed: 4, gores: [0xf0b938, 0xe59a26, 0xf0b938, 0xe59a26, 0xf0b938, 0xe59a26, 0xf0b938, 0xe59a26] });
  turn(...bowl, [[g + 3.42, 3], [g + 3.46, 2.8]], 0xf5d06a); turn(...bowl, [[g + 3.48, 0.8], [g + 3.52, 0.6]], 0xb8741e);
  for (const a of [0.6, 2.5, 4.4]) post(bowl[0] + Math.cos(a) * 2.6, bowl[1] + Math.sin(a) * 2.6, 2, 0xd98a22);
  chute([[23314.4, 12364, 7.8], [23316.6, 12360, 5.6], [23315.6, 12357, 3.8]], 1.4, [0xe59a26, 0xf6e2b0], true, 1.8);
  // splashes of water, children, loungers round the paving
  for (const [i, [x, y]] of ([[23301, 12366], [23324, 12366], [23309, 12354.6], [23317, 12384.6], [23296.6, 12367.6], [23325.4, 12377]] as const).entries()) for (let n = 0; n < 6; n++) turn(x + (hash(i, n, 71) - 0.5) * 2.6, y + (hash(i, n, 72) - 0.5) * 2.4, [[g, 0.18], [g + 0.5 + hash(i, n, 73) * 0.9, 0.1]], 0xf4fdff);
  for (let n = 0; n < 60; n++) { const x = 23294 + hash(n, 81) * 34, y = 12351 + hash(n, 82) * 36; if (inside(PADDLE, x, y) && !decks.some(([dx, dy]) => Math.hypot(x - dx, y - dy) < 3)) turn(x, y, [[g, 0.3], [g + 0.75, 0.2], [g + 1.1, 0.18]], pick([0xc98a64, 0x8a5a40, 0xd9482f, 0x2f6fae, 0xf0c33c], hash(n, 83))); }
  const chairs = ccw(offset(PADDLE, 3.1));
  walk([...chairs, chairs[0]], 2.9, 1.4, (x, y, dx, dy, at) => { if (!inside(RING, x, y) || Math.hypot(x - 23328, y - 12350) < 4) return; const n = Math.round(at / 2.9), to: P = [-dy, dx]; for (const e of [-0.8, 0.8]) { box(x + dx * e, y + dy * e, to, 1.9, 0.74, g, g + 0.45, plain(0x45536b, 0x56657e)); box(x + dx * e - to[0] * 0.7, y + dy * e - to[1] * 0.7, to, 0.55, 0.74, g + 0.45, g + 0.8, plain(0x45536b, 0x4a5a72)); } if (n % 2) { turn(x, y, [[g, 0.08], [g + 1.4, 0.08]], 0xe9e2d4); turn(x, y, [[g + 1.3, 0.32], [g + 2.7, 0.12], [g + 2.9, 0.06]], 0xcdbb9e); } });
  for (const [x, y] of [[23291, 12360], [23292.6, 12376], [23299, 12386], [23322, 12389], [23330.4, 12379], [23331.6, 12362]]) s.lamp([x, y], 4);
}

/** Loungers in curved rows facing the water, a pale umbrella between each pair, open or furled. */
function beach(s: Stage) {
  const { box, turn, heightAt, on, add, rod, person } = s;
  // the shallows: pale water thinning to wet white sand, with a darker line where the bed steps down
  const g = heightAt(...HUB), inward = ([x, y]: P, d: number): P => { const u = unit([x, y], HUB), e = x < 23306 ? Math.max(0.2, (x - 23299) / 7) : 1; return [x + u[0] * d * e, y + u[1] * d * e]; };
  for (const [d0, d1, c, z] of [[0, 1.3, 0xe6f4ee, 0.1], [1.3, 6.4, 0xade2e2, 0.08], [6.4, 7.6, 0x62c8d6, 0.09], [7.6, 11.5, 0x86d6dc, 0.07], [11.5, 15, 0x66cbda, 0.05]]) for (let i = 0; i + 1 < SHORE.length; i++) s.prism(ccw([inward(SHORE[i], d0), inward(SHORE[i + 1], d0), inward(SHORE[i + 1], d1), inward(SHORE[i], d1)]), g - 0.3, g + z, plain(c, c, { airy: true }));
  const taken = (q: P) => !inside(ZONES.aqualand, ...q) || inside(PAVILION, ...q) || inside(ROCKS_EAST, ...q) || HUTS.some(([h, , l]) => Math.hypot(q[0] - h[0], q[1] - h[1]) < l * 0.55 + 1.3) || [[23350, 12256], [23353.6, 12292]].some(([x, y]) => Math.hypot(q[0] - x, q[1] - y) < 2.6);
  for (const [row, r] of [40.6, 44.4, 48.2, 52, 55.8].entries()) {
    const step = (3.15 / r) * 57.3;
    for (let a = -42 + (row % 2) * step * 0.5, n = 0; a < 94; a += step, n++) {
      const q = round(r, a), seed = row * 97 + n;
      if (!on(q) || taken(q) || BOARDWALKS.some(b => Math.abs(a - b) < 1.9)) continue;
      const u: P = unit(HUB, q), t: P = [-u[1], u[0]], z = heightAt(...q);
      for (const e of [-0.78, 0.78]) { const x = q[0] + t[0] * e, y = q[1] + t[1] * e; box(x, y, u, 1.95, 0.72, z, z + 0.36, plain(0x6e6055, hash(seed, e > 0 ? 1 : 2) < 0.85 ? 0x97877a : 0xf4f0e6)); box(x + u[0] * 0.72, y + u[1] * 0.72, u, 0.55, 0.72, z + 0.36, z + 0.72, plain(0x6e6055, 0x8a7a6c)); }
      const m: P = [q[0] + u[0] * 0.55, q[1] + u[1] * 0.55];
      turn(...m, [[z, 0.08], [z + 2.2, 0.08]], 0xb9ab95);
      if (hash(seed, 3) < 0.45) turn(...m, [[z + 2.05, 1.22], [z + 2.2, 1.16], [z + 2.7, 0.1]], hash(seed, 4) < 0.55 ? 0xd9d2c4 : 0xc9bba4); else turn(...m, [[z + 1.3, 0.34], [z + 2.5, 0.17], [z + 2.9, 0.06]], 0xbfae93);
      if (hash(seed, 5) < 0.09) person(q[0] - u[0] * 2, q[1] - u[1] * 2, seed + 400);
    }
  }
  // thatched huts and umbrellas of straw round the edge
  for (const [i, [q, deg, l, w]] of HUTS.entries()) {
    const u: P = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)], z = heightAt(...q), p = rect(q, u, l, w);
    s.prism(p, z, z + 0.3, plain(0xb98a5c, 0xc6a075));
    for (const c of rect(q, u, l * 0.82, w * 0.82)) rod(c, z, c, z + 2.8, 0.14, 0x6d4c32);
    s.prism(rect(q, u, l + 0.7, w + 0.7), z + 2.6, z + 2.9, { roof: Roof.HIP, slope: 0.62, wc: THATCH, rc: i % 3 === 1 ? 0x796450 : THATCH });
    box(...q, u, l * 0.55, w * 0.5, z + 0.3, z + 0.85, plain(0x8a7a6c, 0xf4f0e6));
  }
  for (const [x, y] of [[23338, 12253.4], [23344.6, 12249.6], [23357.4, 12254], [23336.6, 12246.6], [23352.6, 12296]] as P[]) { const z = heightAt(x, y); turn(x, y, [[z, 0.16], [z + 2.5, 0.16]], 0x6d4c32); turn(x, y, [[z + 2.2, 2.3], [z + 2.45, 2.15], [z + 3.7, 0.15]], THATCH); for (const e of [-1.2, 1.2]) box(x + e, y - 1.2, [0, 1], 1.9, 0.7, z, z + 0.45, plain(0x6e6055, 0x97877a)); }
  // on the sand: the lifeguards' tall chair, a kiosk, boulders, the towel racks
  const c: P = [23330.4, 12297], cz = heightAt(...c);
  for (const e of [-0.9, 0.9]) for (const f of [-0.9, 0.9]) rod([c[0] + e, c[1] + f], cz, [c[0] + e * 0.6, c[1] + f * 0.6], cz + 3, 0.12, 0xd9b23a);
  box(...c, [1, 0], 1.6, 1.6, cz + 2.9, cz + 3.1, plain(0xd9b23a, 0xe9c65a)); box(c[0], c[1] + 0.6, [1, 0], 1.6, 0.2, cz + 3.1, cz + 4.1, plain(0xd9b23a)); box(...c, [1, 0], 2, 2, cz + 4.8, cz + 5, { roof: Roof.HIP, slope: 0.5, wc: 0xd9482f, rc: 0xd9482f }); person(c[0] + 1.6, c[1], 77);
  const hz = heightAt(23332.6, 12256);
  box(23332.6, 12256.4, [0.92, -0.39], 4.2, 3, hz, hz + 2.5, plain(0x8d6a45, 0x8d6a45, { wall: 16 })); box(23332.6, 12256.4, [0.92, -0.39], 5, 3.8, hz + 2.5, hz + 3, { roof: Roof.HIP, slope: 0.45, wc: 0x57483b, rc: 0x66574a });
  const kz = heightAt(23306.4, 12318);
  box(23306.4, 12318, [0.86, 0.5], 3.4, 2.6, kz, kz + 2.4, plain(0x8d6a45, 0x8d6a45, { wall: 16 })); box(23306.4, 12318, [0.86, 0.5], 4.2, 3.4, kz + 2.4, kz + 3, { roof: Roof.HIP, slope: 0.6, wc: THATCH, rc: 0x796450 });
  for (const [i, [x, y, r, h]] of ([[23319.6, 12315.2, 1.5, 2], [23317.8, 12314, 0.9, 1.2], [23340, 12270, 1.2, 1.5], [23343.6, 12300, 1.1, 1.3]] as const).entries()) crag(s, x, y, r, h, 1200 + i);
  for (const [x, y] of [[23341.6, 12263], [23337.6, 12306]] as P[]) { const z = heightAt(x, y); box(x, y, [0.4, 0.92], 2.6, 0.8, z, z + 1.7, plain(0xb0384a, 0xc8485a)); }
  // people on the sand and in the waves
  for (let n = 0, put = 0; n < 400 && put < 46; n++) { const q = round(30.5 + hash(n, 91) * 8, -40 + hash(n, 92) * 130); if (inside(ZONES.aqualand, ...q) && !taken(q)) { person(...q, 5000 + n); put++; } }
  for (let n = 0, put = 0; n < 500 && put < 90; n++) {
    const x = 23290 + hash(n, 93) * 44, y = 12258 + hash(n, 94) * 48;
    if (!inside(WAVE, x, y) || inside(MOUNTAIN, x, y) || (x < 23314 && y > 12291 && y < 12304) || !on([x, y])) continue;
    put++; turn(x, y, [[g, 0.3], [g + 0.42, 0.18]], n % 3 ? 0x8a5a40 : 0xd9a07a);
    if (n % 7 === 0) turn(x + 0.9, y + 0.3, [[g, 0.68], [g + 0.26, 0.62]], pick([YELLOW, 0xe58fa8, 0xd9482f, 0x2f86c8], hash(n, 95)));
  }
  for (const a of [-30, -4, 22, 48, 74, 96]) s.lamp(round(58, a), 4.4);
  add({ k: "flag", x: c[0], y: c[1], t: cz + 6.2, g: 0.9 });
}

/** The Tower Falls slide: out of the mountain's tunnel, round and round over its steel legs, into a lane at the bottom. */
function towerFalls(s: Stage) {
  const k = parkKit(s), { box, rod, heightAt } = s, g = heightAt(23334, 12231);
  const l: P3[] = [[23305.7, 12244.6, 17.2], [23310, 12241.6, 16.2], [23314.6, 12238.6, 15.2], [23321.8, 12233.6, 13.8], [23325, 12229.2, 13], [23323.3, 12226.6, 12.4], [23317.7, 12225, 11.8], [23302.7, 12222.2, 10.6], [23297.8, 12220.6, 10], [23295, 12217.2, 9.5], [23296.8, 12214, 9], [23301, 12214, 8.7], [23306.4, 12214.7, 8.4], [23313.7, 12216.2, 8], [23320.8, 12217.8, 7.6], [23324.8, 12218.4, 7.3], [23329.6, 12217.4, 7], [23329.8, 12214.8, 6.8], [23327.4, 12213, 6.6], [23323.8, 12213.8, 6.4], [23321.6, 12221.6, 5.8], [23318.6, 12231, 5.2], [23315, 12240.4, 4.8], [23311, 12244.6, 4.4], [23307.6, 12242, 3.9], [23310, 12238.2, 3.4], [23315.5, 12233.6, 2.9], [23316.2, 12229.6, 2.5], [23313.2, 12228.4, 2.2], [23311, 12231, 2], [23310.6, 12233.4, 1.8], [23312.8, 12237.6, 1.5], [23318, 12238.6, 1.1], [23324, 12237, 0.7], [23330, 12233.4, 0.4], [23334.4, 12230.6, 0.3]];
  k.flume(l, 2.3, [0xe8a634, 0xe8a634, 0xd98c2a], { each: 5, post: 9e9 });
  // grey legs with arms under the high runs
  for (const [x, y, h] of [[23314.4, 12238.4, 14.6], [23323.4, 12231.4, 13], [23320, 12225.4, 11.6], [23310, 12223.2, 10.8], [23300, 12220.8, 10], [23295.6, 12215.6, 8.8], [23305, 12214.6, 8.2], [23316, 12216.6, 7.6], [23327.8, 12216.4, 6.8], [23325, 12213, 6.2], [23318.8, 12230, 4.8], [23314.4, 12240.6, 4.4], [23314.6, 12233.8, 2.6]]) { column(s, x, y, h - 0.1, STEEL, 0.34); rod([x - 1.3, y], g + h - 0.15, [x + 1.3, y], g + h - 0.15, 0.16, STEELD); }
  for (const [a, b, h] of [[[23295.6, 12215.6], [23305, 12214.6], 8], [[23305, 12214.6], [23316, 12216.6], 7.4], [[23300, 12220.8], [23310, 12223.2], 9.6], [[23320, 12225.4], [23323.4, 12231.4], 11]] as [P, P, number][]) { rod(a, g + 0.5, b, g + h * 0.8, 0.1, STEELD); rod(a, g + h * 0.8, b, g + 0.5, 0.1, STEELD); rod(a, g + h * 0.8, b, g + h * 0.8, 0.12, STEEL); }
  // the lane it ends in, and the second lane beside it
  for (const [a, b] of [[[23320.6, 12239.2], [23336, 12230.6]], [[23321.8, 12236.2], [23334, 12229.2]]] as [P, P][]) { const u = unit(a, b), d = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; box(...m, u, d, 1.7, g - 0.2, g + 0.45, plain(0xd99a2a, 0xefbe4a)); box(...m, u, d - 0.5, 0.8, g + 0.45, g + 0.5, plain(0xbfe6ea)); }
  // the old flat-roofed pump house under the loops, and the kiosk with a slatted roof by the lane's end
  const pz = heightAt(23320, 12211);
  s.prism([[23313.2, 12206.8], [23328, 12207], [23327.8, 12216.2], [23313.4, 12216]], pz - 0.3, pz + 4.6, { wc: 0xeeeae0, rc: 0xb7b2a8 });
  s.plant([[23313.2, 12206.8], [23328, 12207], [23327.8, 12216.2], [23313.4, 12216]], pz + 4.6, 3, 23);
  const q = rect([23340.4, 12228.8], [0.82, -0.57], 8.8, 5.6);
  s.slats(q, 3.1, 0xe4ddcc, 0.8); s.prism(rect([23340.4, 12228.8], [0.82, -0.57], 6, 2.8), heightAt(23341, 12228), heightAt(23341, 12228) + 1.15, plain(0x8d6a45, 0xc6a075));
  for (let i = 0; i < 5; i++) s.person(23336 + i * 2.1, 12231.6 - i * 1.3, 600 + i);
  for (const [i, [x, y]] of [[23300.5, 12227], [23307, 12226.4], [23312, 12219.6], [23321, 12221], [23327, 12223.4], [23299, 12232.6]].entries()) s.bush(x, y, 1.2 + hash(i, 33) * 0.6, 7600 + i);
}

const PATHS: [number[], number][] = [[[23351.5, 12325.8, 23341.7, 12335.6, 23332.1, 12338.8, 23319.4, 12340, 23308.5, 12336, 23300, 12341, 23294, 12346.5, 23283, 12349], 3], [[23351.5, 12325.8, 23342.3, 12315.6, 23328.6, 12327.7, 23324.2, 12330.7, 23311.5, 12323.1, 23300, 12322], 2.4], [[23342.3, 12315.6, 23340.4, 12313, 23336.4, 12307.7], 2], [[23341.7, 12335.6, 23342.1, 12346.5, 23338, 12356], 2.4], [[23332.1, 12338.8, 23326.5, 12348.4], 2.6], [[23340.4, 12313, 23354.3, 12288.9, 23356.5, 12277.6, 23355.7, 12264.4, 23352.2, 12252.9, 23345.6, 12257.5], 2.4], [[23352.2, 12252.9, 23362, 12248], 2.4], [[23296, 12388, 23292, 12379, 23287, 12362, 23290, 12349], 2.6]];
/** The thick gardens: along the road and between the two pools. */
const THICKETS: P[][] = [
  [[23281, 12372], [23284.5, 12365], [23289, 12362], [23290.5, 12374], [23298, 12389], [23307, 12397], [23320, 12394], [23329, 12386], [23334, 12392], [23330, 12399], [23307.5, 12411]],
  [[23281, 12372], [23276, 12364], [23270, 12355], [23264, 12344], [23284, 12352], [23300, 12346], [23312, 12345.6], [23330, 12346], [23334, 12352], [23334, 12365], [23329, 12354], [23322, 12347], [23310, 12346], [23299, 12351], [23289, 12354], [23286, 12361]],
  [[23285, 12350], [23297, 12343.6], [23310, 12342], [23322, 12343], [23338, 12341], [23350, 12333], [23336, 12351], [23322, 12347], [23310, 12346.4], [23299, 12350]],
  [[23277, 12243], [23288, 12225], [23295, 12213], [23295, 12225], [23286, 12236], [23278, 12250]],
  [[23329, 12209], [23347, 12208], [23347, 12221], [23334, 12222]],
];
/** Planting that stands where trees do: [x, y, radius]. */
const GROVES: [number, number, number][] = [[23301, 12346, 3], [23306, 12343.6, 2.6], [23312, 12344.4, 3.2], [23318, 12345.2, 2.8], [23324, 12344, 3], [23330, 12344.6, 3.2], [23336, 12342, 2.8], [23346, 12340, 3.2], [23338, 12349, 3], [23334, 12391, 3], [23329, 12398, 2.8], [23322, 12400, 2.6], [23301, 12396.6, 3], [23295, 12389, 2.8], [23289, 12381, 3], [23284, 12371, 2.8], [23282.6, 12361, 2.6], [23285, 12350, 2.6], [23290.6, 12345.4, 2.2], [23264, 12340, 2.4], [23295, 12349, 2.4], [23306, 12332.6, 1.8], [23302.6, 12337, 2], [23332, 12337.4, 2], [23348, 12332, 2.6], [23311, 12399.6, 2.4], [23317, 12396.8, 2], [23304, 12404, 2.2], [23333, 12356, 2], [23334, 12366, 1.6], [23334.4, 12380, 2.2],
  [23294, 12223, 2.6], [23298.6, 12209.4, 2.4], [23305, 12208.6, 2.8], [23310, 12210.6, 2.2], [23331.4, 12208.6, 2.6], [23337, 12209, 3], [23343, 12210.6, 3.2], [23338.6, 12216, 2.6], [23345, 12218, 2.4], [23334, 12221, 2.2], [23291, 12230, 2.4], [23287, 12236.6, 2], [23342, 12201.8, 1], [23279.4, 12243, 1.8], [23275, 12250.6, 1.6], [23270.6, 12259, 1.5], [23254, 12290, 1.8], [23249.4, 12298.6, 2], [23246.6, 12322, 1.6], [23348, 12262.6, 1.4]];

export const aqualand: Resort = {
  name: "aqualand",
  zone: ZONES.aqualand,
  pools: [{ p: WAVE, rim: 0, bathers: false }, { p: SPLASH, rim: 0.8 }],
  ground({ paint, way, ring, outline }) {
    paint(ZONES.aqualand, C.RESORT);
    // the road and its kerbs
    way(ROAD, 9.4, C.ASPHALT); way(ROAD, 11.2, C.SIDEWALK);
    // the beach: white by the water, pale sand under the loungers
    paint(outline(1178199610), C.PAVE);
    paint([...arc(HUB, 57, -36, 94, 30), [23297, 12322], [23298, 12300], [23310, 12262], [23338, 12250]], C.PAVE);
    paint(ccw([...SHORE.map(([x, y]): P => [HUB[0] + (x - HUB[0]) * 1.27, HUB[1] + (y - HUB[1]) * 1.27]), [23318, 12260], HUB, [23297, 12318]]), C.RIM);
    for (const r of [42.5, 53.9]) way(arc(HUB, r, -36, 92, 30), 1.2, C.WOOD);
    for (const a of BOARDWALKS) way([round(38, a), round(57, a)], 1.3, C.WOOD);
    // gravel under the slides, paving round the pools, the ground south of the mountain
    paint(UNDER_SLIDES, C.GRAVEL);
    paint([[23269, 12339], [23279, 12330], [23285, 12340], [23297, 12332], [23293, 12346], [23281, 12351], [23270, 12348]], C.PAVE);
    paint([[23277, 12326.6], [23290, 12318.4], [23295, 12315.4], [23305, 12329.4], [23297, 12335], [23285, 12341]], C.PAVE);
    paint([[23318, 12248], [23314, 12238], [23318, 12228], [23332, 12222], [23346, 12222], [23350, 12236], [23352, 12249], [23338, 12253], [23330, 12247]], C.PAVE);
    paint([[23292, 12228], [23296, 12212], [23310, 12209], [23332, 12212], [23332, 12222], [23318, 12228], [23314, 12238], [23296, 12236]], C.GRAVEL);
    paint(RING, C.TERRACE); paint(offset(PADDLE, 1.9), C.PAVE); paint(PADDLE, C.WATER); ring(PADDLE, 1, C.RIM);
    for (const [l, w] of PATHS) way(Array.from({ length: l.length / 2 }, (_, i): P => [l[i * 2], l[i * 2 + 1]]), w, C.PAVE);
  },
  shapes(s) {
    mountain(s); walls(s); towerFalls(s); beach(s); slides(s); splash(s); aquaTower(s);
    for (const [j, p] of THICKETS.entries()) {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      for (let y = Math.min(...ys), row = 0; y < Math.max(...ys); y += 3.2, row++) for (let x = Math.min(...xs) + (row % 2) * 1.8; x < Math.max(...xs); x += 3.6) {
        const h = Math.round(x * 7 + y * 13) + j, q: P = [x + (hash(h, 1) - 0.5) * 2, y + (hash(h, 2) - 0.5) * 2];
        if (!inside(p, ...q) || !inside(ZONES.aqualand, ...q) || !s.clear(...q, 1.4)) continue;
        if (hash(h, 3) < 0.1) s.palm(q, 7 + hash(h, 4) * 3, 9500 + h); else s.tree(q, 1.7 + hash(h, 5) * 1.3, hash(h, 6) < 0.3 ? "pine" : "leaf", 7200 + h);
      }
    }
    // the fence along the road, hedges, palms, shrubs
    for (const [i, [x, y, r]] of GROVES.entries()) { s.tree([x, y], r, i % 5 === 2 ? "pine" : "leaf", 7000 + i); if (i % 3 === 0) s.bush(x + r * 0.8, y - r * 0.7, r * 0.5, 7100 + i); }
    const fence: P[] = [[23246, 12330], [23249, 12307], [23260, 12282], [23270, 12262], [23282, 12240], [23293.6, 12214], [23301, 12208], [23350, 12205.8]];
    walk(fence, 2.2, 0, (x, y, dx, dy) => { if (!s.on([x, y])) return; const z = s.heightAt(x, y); s.box(x, y, [dx, dy], 2.26, 0.3, z - 0.4, z + 1.1, plain(0xc9bfae, 0xd9d0c0)); s.rod([x, y], z + 1.1, [x, y], z + 2.2, 0.08, 0x54656f); s.rod([x, y], z + 1.9, [x + dx * 2.2, y + dy * 2.2], z + 1.9, 0.05, 0x54656f); });
    s.hedge([[23300, 12207.6], [23312, 12206.4]], 0.9, 1.2, 8001); s.hedge([[23329, 12207.4], [23348, 12206.8]], 0.9, 1.2, 8002); s.hedge([[23296, 12343], [23308, 12338.6], [23320, 12342.6], [23338, 12339]], 0.8, 0.9, 8003);
    for (const [i, [x, y, h]] of ([[23278.6, 12343.6, 8.5], [23281, 12346.4, 7], [23296.4, 12336, 9], [23304.6, 12335.4, 7.5], [23330.6, 12341.6, 8], [23346, 12329, 8.5], [23357, 12295, 8], [23361, 12262, 8.5], [23348, 12255.6, 7.5], [23334.6, 12256, 6.5], [23333, 12243, 8], [23326, 12225.4, 6.5], [23346.4, 12235.4, 9], [23291.4, 12216.6, 7.5], [23330, 12203.8, 8], [23289, 12352, 8], [23294.4, 12383.6, 7], [23316, 12395, 7.5], [23330.6, 12388, 8.5], [23285.6, 12368, 7], [23266, 12343.6, 7], [23257, 12340, 6.5], [23347, 12262, 7]] as const).entries()) s.palm([x, y], h, 9000 + i);
    for (const [x, y] of [[23300, 12341], [23322, 12340], [23343, 12336], [23338, 12236], [23350, 12262], [23354, 12287], [23270, 12346], [23316, 12236], [23282, 12344], [23297.6, 12315], [23256, 12338], [23252, 12295], [23276, 12290], [23314, 12327.6]]) s.lamp([x, y], 4.4);
    for (const [x, y] of [[23286, 12231], [23303, 12236], [23322, 12243]]) s.lamp([x, y], 3, true);
  },
  tree(x, y, r, k) {
    if (inside(RING, x, y) || inside(MOUNTAIN, x, y) || inside(UNDER_SLIDES, x, y) || inside(WALL_WEST, x, y) || inside(WALL_DAM, x, y) || inside(ROCKS_EAST, x, y) || inside(PAVILION, x, y)) return null;
    if (Math.hypot(x - HUB[0], y - HUB[1]) < 60 && y > 12243 && x > 23290 && y < 12335) return null;
    if ((x > 23292 && x < 23337 && y > 12204 && y < 12246) || (x > 23276 && x < 23306 && y > 12314 && y < 12341) || HUTS.some(([h]) => Math.hypot(x - h[0], y - h[1]) < 5)) return null;
    return r < 2.2 && k < 0.34 ? "palm" : k < 0.55 ? "pine" : "leaf";
  },
};
