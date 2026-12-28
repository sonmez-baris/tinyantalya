// Cumhuriyet Meydanı: Hüseyin Gezer's Atatürk monument on its rock of leaning slabs, the flag at the island's corner towards
// the sea, and the square's edge. The island is measured on a satellite image; the bronze, from photographs, is drawn
// almost twice as big as it is, and the pole to match, or its riders would be a few pixels tall.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { hash, inside, walk } from "./grid.ts";
import { C, Roof, Wall } from "./shapes.ts";

const ISLAND: P[] = [[-235.8, 173.7], [-230.3, 173.9], [-225.6, 179.4], [-222.8, 187.2], [-232.8, 196.6], [-238, 196], [-244.5, 189], [-246, 181.5]];
/** Where the riders stand. Everything on the rock is placed from here: metres to the right of someone facing the monument, metres towards them, height. */
const [X, Y] = [-235, 183.3], RIGHT: P = [0.79, -0.61], FRONT: P = [-0.61, -0.79];
const at = (r: number, f: number): P => [X + RIGHT[0] * r + FRONT[0] * f, Y + RIGHT[1] * r + FRONT[1] * f];
const BUSHES: P[] = [[-238.3, 193.7], [-235.8, 194.2], [-242.8, 187.8], [-243.6, 182.8], [-241.4, 181.3], [-239.4, 178.6], [-236.8, 176.8], [-234.2, 175.6], [-227.2, 180.6], [-225.8, 183.7], [-225.3, 187.4], [-228, 191.4]];
const FLOWERS: P[] = [[-229.6, 177.4], [-241.6, 185.2]];
const FLAG: P = [-229.5, 175.8];
/** The rail along the drop to the old town. */
const EDGE: P[] = [[-207, 173], [-212, 171.5], [-222.5, 160], [-230, 147], [-240, 133.5], [-247, 128], [-260, 113], [-271, 100.5], [-298.5, 103]];

/** The rock's slabs, seen from above: corners [right, front, height], then how high its lower side is. */
const ROCK: [number[][], number][] = [
  // the blades that fan out behind, ledge by ledge
  [[[-2.2, -0.6, 5], [-3.4, 0.8, 4.6], [-7.7, -4, 0.7], [-5.6, -6.4, 1]], 0], [[[-1.6, -1.6, 5.8], [-2.4, -0.6, 5.6], [-5.2, -6.6, 0.5], [-3.3, -7.9, 0.5]], 0],
  [[[-0.6, -1.8, 5], [-1.6, -1.7, 5], [-3, -7.9, 1.3], [-0.1, -8.8, 1.3]], 0], [[[0.6, -1.8, 5.9], [-0.5, -1.8, 5.9], [0.3, -8.9, 0.4], [2.5, -8.9, 0.4]], 0],
  [[[1.8, -1.5, 5], [0.7, -1.8, 5], [2.9, -8.6, 1.4], [5, -6.9, 1.4]], 0], [[[2.6, -0.4, 5.6], [1.8, -1.5, 5.6], [5.4, -6.4, 0.5], [6.3, -2.4, 0.5]], 0], [[[2.6, 1, 4.4], [2.7, -0.4, 4.4], [6.4, -2, 1], [5.8, 1.6, 1]], 0],
  // the shoulder that comes down on the left, and the low apron before it
  [[[-2, 1.8, 5.6], [-2, -0.8, 5.6], [-6.6, -1.6, 2.6], [-6.2, 1.6, 2.6]], 0], [[[-0.6, 2.4, 1.5], [-5.4, 1.4, 1.2], [-6.4, 5, 0.3], [-1, 6, 0.3]], 0],
  // the prow, undercut, and the block that juts out below it
  [[[-2, -2, 3.2], [2.4, -2, 3.2], [1.9, 2, 3.2], [-1.4, 1.9, 3.2]], 0], [[[-3, -2, 6.4], [2.9, -2, 6.4], [2.7, 3, 6.4], [-1.9, 3.4, 6.4]], 3], [[[-2.4, 2, 2.7], [0.6, 1.8, 2.7], [1.5, 5, 2.7], [-1.8, 4.6, 2.7]], 1.2],
];
/** The bronze: from [right, front, height] to the same, thick at both ends, in the statue's own metres. */
const HORSE: number[][] = [
  // rearing: rump, barrel, neck, head, ears, tail
  [0, -1.3, 1.7, 0.1, 0.7, 3.4, 0.78, 0.72], [0.4, 0.5, 3.6, 1.7, 0, 6.2, 0.48, 0.27], [1.75, 0, 6.35, 2.55, 0.6, 5.75, 0.31, 0.18], [1.6, -0.1, 6.5, 1.55, -0.15, 7, 0.13, 0.07], [1.85, -0.1, 6.5, 1.9, -0.15, 6.95, 0.13, 0.07], [0, -1.9, 1.9, 0, -2.7, 0.3, 0.2, 0.32],
  // its forelegs in the air, its hind legs on the rock
  [-0.35, 0.9, 3.3, -0.35, 1.8, 3.9, 0.28, 0.2], [-0.35, 1.8, 3.9, 0.1, 2.1, 3.5, 0.18, 0.2], [0.75, 0.9, 3.2, 1.35, 1.7, 3.5, 0.28, 0.2], [1.35, 1.7, 3.5, 1.4, 1.9, 2.7, 0.18, 0.2],
  [-0.5, -1.4, 1.6, -0.6, -1.9, 0.8, 0.36, 0.22], [-0.6, -1.9, 0.8, -0.6, -1.3, 0, 0.2, 0.2], [0.5, -1.4, 1.6, 0.6, -1.9, 0.8, 0.36, 0.22], [0.6, -1.9, 0.8, 0.6, -1.3, 0, 0.2, 0.2],
  // the cloth that falls between them
  [0.1, 0.1, 0, 0, -0.2, 2.2, 0.8, 0.5],
];
const RIDERS: number[][] = [
  // Atatürk: legs, body, head, his right arm raised, a cloak behind him
  [-0.55, -0.3, 3.1, -0.95, 0.4, 2.7, 0.24, 0.2], [-0.95, 0.4, 2.7, -0.95, 0.2, 1.9, 0.18, 0.16], [-0.35, -0.4, 3.1, -0.45, -0.1, 4.4, 0.38, 0.5], [-0.4, 0, 4.6, -0.38, 0.05, 5.1, 0.24, 0.3],
  [-0.85, 0, 4.5, -1.25, 0.2, 5, 0.22, 0.18], [-1.25, 0.2, 5, -1.75, 0.3, 5.9, 0.17, 0.15], [-0.1, 0.1, 4.4, 0.4, 0.5, 4, 0.2, 0.16], [-0.6, -0.6, 4.2, -1.5, -1.5, 3.2, 0.34, 0.3],
  // the young man on the left, his arm raised
  [-1.75, 0.3, 0, -1.7, 0.3, 1.7, 0.2, 0.3], [-1.2, -0.3, 0, -1.4, 0.1, 1.7, 0.2, 0.28], [-1.55, 0.2, 1.8, -1.6, 0.3, 3, 0.32, 0.42], [-1.65, 0.35, 3.5, -1.65, 0.35, 3.7, 0.28, 0.28], [-2, 0.3, 3.1, -2.45, 0.4, 3.9, 0.2, 0.17], [-2.45, 0.4, 3.9, -2.85, 0.5, 4.8, 0.17, 0.14], [-1.2, 0.3, 3, -0.6, 0.5, 2.7, 0.19, 0.16],
  // the young woman on the right, hers too
  [2, 0.2, 0, 2, 0.2, 1.8, 0.42, 0.3], [2, 0.2, 1.8, 2.15, 0.3, 3, 0.26, 0.36], [2.2, 0.35, 3.6, 2.2, 0.35, 3.8, 0.27, 0.27], [2.55, 0.3, 3.1, 3, 0.4, 3.7, 0.18, 0.16], [3, 0.4, 3.7, 3.15, 0.4, 5, 0.16, 0.14],
];

/** The paved square. */
const PAVED: P[] = [[-304, 149], [-234, 236], [-196, 178.5], [-207, 170], [-218, 162], [-232, 136], [-245, 114], [-258, 103], [-296, 106]];
export const onIsland = (x: number, y: number) => inside(ISLAND, x, y);

export function meydanGround(paint: Kit["paint"], ter: Float32Array) {
  // it is level; the terrain's own steps would show as rock among the stones
  const cells: number[] = [];
  for (let y = 100; y < 236; y++) for (let x = -304; x < -194; x++) if (x > GX && y > GY && x < GX + TW - 1 && y < GY + TH - 1 && inside(PAVED, x, y)) cells.push((y - GY) * TW + x - GX);
  for (let k = 0; k < 120; k++) for (const i of cells) ter[i] = (ter[i - 1] + ter[i + 1] + ter[i - TW] + ter[i + TW]) / 4;
  paint(ISLAND, C.RIM);
  paint(ISLAND.map(([x, y]): P => [-234.4 + (x + 234.4) * 0.95, 185 + (y - 185) * 0.95]), C.LAWN);
}

export function meydanShapes(kit: Kit) {
  const { add, box, heightAt } = kit, { prism, turn } = builder(kit), b = heightAt(X, Y);
  for (const [i, [q, low]] of ROCK.entries()) {
    // the plane through the first three corners; the fourth lies on it, or near enough
    const [p, r, s] = q.map(c => at(c[0], c[1])), [h, u, v] = q.map(c => c[2]), det = (r[0] - p[0]) * (s[1] - p[1]) - (s[0] - p[0]) * (r[1] - p[1]);
    const gx = ((u - h) * (s[1] - p[1]) - (v - h) * (r[1] - p[1])) / det, gy = ((v - h) * (r[0] - p[0]) - (u - h) * (s[0] - p[0])) / det;
    const pts = q.map(c => at(c[0], c[1])), turned = pts.reduce((sum, a, k) => { const c = pts[(k + 1) % pts.length]; return sum + a[0] * c[1] - c[0] * a[1]; }, 0) < 0 ? pts.reverse() : pts;
    prism(turned, b + low - (low ? 0 : 0.5), b + Math.max(h, u, v), { wall: Wall.STONE, roof: Roof.SLAB, plane: [gx, gy, b + h - gx * p[0] - gy * p[1]], wc: 0xdccdae, rc: [0xd9ccb0, 0xc7b99d, 0xe0d4bb][i % 3], seed: 700 + i });
  }
  const K = 1.8, top = b + 6.4;
  for (const [c, limbs] of [[0x47564f, HORSE], [0x74897e, RIDERS]] as const) for (const [r0, f0, z0, r1, f1, z1, w0, w1] of limbs) add({ k: "limb", from: [...at(r0 * K, f0 * K), top + z0 * K], to: [...at(r1 * K, f1 * K), top + z1 * K], r0: w0 * K, r1: w1 * K, c });
  for (const [k, [x, y]] of BUSHES.entries()) add({ k: "tree", x, y, b: heightAt(x, y), r: 0.8 + hash(k, 701) * 0.3, h: 1.2, kind: "bush", seed: 7010 + k });
  for (const [x, y] of FLOWERS) for (let k = 0; k < 12; k++) { const px = x + (hash(k, x, 702) - 0.5) * 2.6, py = y + (hash(k, y, 703) - 0.5) * 2, z = heightAt(px, py); turn(px, py, [[z, 0.3], [z + 0.45, 0.24]], k % 4 ? 0xc22f3c : 0x4f8a2c); }

  const [x, y] = FLAG, z = heightAt(x, y);
  turn(x, y, [[z, 0.9], [z + 0.6, 0.8]], 0xd9d2c4); turn(x, y, [[z + 0.6, 0.26], [z + 33, 0.18]], 0xe9ebea); turn(x, y, [[z + 33, 0.34], [z + 33.5, 0.1]], 0xf0c33c);
  add({ k: "flag", x, y, t: z + 32.8, g: 5.2 });

  walk(EDGE, 2.4, 1.2, (px, py, dx, dy, d) => { const h = heightAt(px, py); box(px, py, [dx, dy], 2.42, 0.14, h + 0.75, h + 0.95, { wc: 0x3f7a62, rc: 0x5a9a7e }); turn(px, py, [[h, 0.1], [h + 1.05, 0.1]], 0x3f7a62); if (d % 14.4 < 2.4) box(px + dy * 1.6, py - dx * 1.6, [dx, dy], 2.2, 0.6, h, h + 0.5, { wc: 0x8a6242, rc: 0xa87a52 }); });
}
