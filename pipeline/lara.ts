// The eastern shore: the falls of the Düden, the platforms under the cliffs, and Lara's big buildings (local metres).
import { GX, GY, SPAN_X, SPAN_Y, type P } from "./geo.ts";
import { builder, type Kit, long } from "./build.ts";
import { centroid, disc, hash, offset, thick } from "./grid.ts";
import { pick } from "./props.ts";
import { C, jetty, Roof, Tex, Wall, type Known } from "./shapes.ts";

/** Storeys and looks for buildings whose shape is just their outline. */
export const KNOWN_EAST: Record<number, Known> = {
  347259722: { floors: 14, wall: Wall.RIBBON, wc: 0xf6f4ee, rc: 0xe3ded4, roof: Roof.FLAT },            // Akra
  657532008: { floors: 10, wall: Wall.RIBBON, wc: 0xf4efdc, rc: 0xe0d9c6, roof: Roof.FLAT },            // Cender
  442242353: { floors: 5, wall: Wall.RIBBON, wc: 0xb3b5b4, rc: 0xc4c4c0, roof: Roof.FLAT },             // SheMall
  441808036: { floors: 2, wall: Wall.MALL, wc: 0xe9e4da, rc: 0xcfcac2, roof: Roof.FLAT, floor: 4.5 },   // Laura
  441764167: { floors: 3, wall: Wall.CUBES, wc: 0xf4f4f0, rc: 0xe3dfd6, roof: Roof.FLAT, floor: 4 },    // Beyaz Dünya
  441764168: { floors: 1, wall: Wall.BRICK, wc: 0xe08a2c, rc: 0xe3dfd6, roof: Roof.FLAT, floor: 6 },    // Migros
  892654146: { floors: 2, wall: Wall.GLASS, wc: 0xe9e4da, rc: 0xf0eeea, roof: Roof.VAULT, slope: 0.16, floor: 4 },   // the Olympic pool
  299684044: { floors: 2, wall: Wall.BRICK, wc: 0x7a868c, rc: 0xf0efeb, roof: Roof.METAL, floor: 4 },   // Saturday market
  648557553: { floors: 1, wall: Wall.PLAIN, wc: 0x8d979c, rc: 0xe3e3de, roof: Roof.METAL, floor: 6 },   // Wednesday market
  316379152: { floors: 1, wall: Wall.PLAIN, wc: 0x5b6167, rc: 0xd3d6d4, roof: Roof.METAL, floor: 6 },   // Çağlayan market
  742235611: { floors: 3, wall: Wall.MALL, wc: 0xd3cec4, rc: 0xb9b4aa, roof: Roof.FLAT, floor: 4.5 },   // Türkan Şoray Kültür Merkezi
  299684055: { floors: 3, wall: Wall.RIBBON, wc: 0xe9e2d4, rc: 0xcdbfb0, roof: Roof.FLAT },             // Metropol
  299684031: { floors: 2, wall: Wall.BRICK, wc: 0xc9b9a0, rc: 0xe0dcd3, roof: Roof.FLAT, floor: 4.5 },  // Lara AVM
  798441273: { floors: 4, wall: Wall.CUBES, wc: 0xe9e6e0, rc: 0xcfc8be, roof: Roof.FLAT },              // Trafik Denetleme
  1155666568: { floors: 1, wall: Wall.GLASS, wc: 0xe9e4da, rc: 0xd9cdb8, roof: Roof.METAL, floor: 4 },  // Fener Restaurant
  431562256: { floors: 1, wall: Wall.GLASS, wc: 0xe9e4da, rc: 0xd6cfc2, roof: Roof.METAL, floor: 5 },   // Balık Çarşısı
  1152769903: { floors: 4, wall: Wall.FLATS, wc: 0xbdb8b0, rc: 0xa8a49c, roof: Roof.FLAT },             // a building site
};

const inGrid = (x: number, y: number, m = 40) => x > GX + m && y > GY + m && x < GX + SPAN_X - m && y < GY + SPAN_Y - m;

/** Builds the ones with a shape of their own and returns the ways they replace. */
export function eastLandmarks({ add, box, heightAt, paint, outline }: Kit & { outline(id: number): P[] }): number[] {
  const { prism, turn, foot } = builder({ add, box, heightAt, paint });

  // The Marmara Antalya: a tall white block with small square windows; beside its long pool the round house that turns
  {
    const p = outline(556617986), { low, mid: b } = foot(p), [x, y] = centroid(p), round: P = [4193, -1193], g = heightAt(...round);
    prism(p, low - 1, b + 5, { wall: Wall.GLASS, wc: 0xd6dcdc, rc: 0xdcd8cf }); prism(offset(p, -4), b + 5, b + 54, { wall: Wall.CUBES, wc: 0xf8f7f3, rc: 0xe3dfd6 });
    box(x, y, long(p), 12, 7, b + 54, b + 57, { wc: 0xe9e6e0, rc: 0xd3cec4 });
    prism(disc(round[0], round[1], 11.4, 32), g - 1, g + 13, { wall: Wall.RIBBON, wc: 0xfaf9f6, rc: 0x5f9a68, roof: Roof.PLAIN });
    turn(round[0], round[1], [[g + 13, 4.2], [g + 14.6, 4.2], [g + 15.2, 1]], 0xe9ede9);
  }
  // Adonis: a white tower of balconies over a low base, a porch on columns towards the street
  {
    const p = outline(299684028), { low, mid: b } = foot(p), [x, y] = [3507, -1258], u: P = [0.87, -0.5];
    prism(p, low - 1, b + 6.5, { wall: Wall.MALL, wc: 0xf4f1ea, rc: 0xdcd8cf });
    box(x, y, u, 34, 17, b + 6, b + 43, { wall: Wall.BALCONY, wc: 0xf6f4ee, rc: 0xe3dfd6, roof: Roof.FLAT, floor: 3.1, seed: 5 }); box(x, y, [-u[1], u[0]], 26, 14, b + 6, b + 46, { wall: Wall.CUBES, wc: 0xf9f8f4, rc: 0xe3dfd6, roof: Roof.FLAT });
    box(x + 17, y + 27, u, 20, 9, b + 5.4, b + 6.6, { roof: Roof.HIP, slope: 0.3, wc: 0xf4f4f0, rc: 0xe9e6e0 });
    for (const e of [-9, -4.5, 0, 4.5, 9]) turn(x + 17 + u[0] * e + 1.9, y + 27 + u[1] * e + 3.4, [[b, 0.4], [b + 5.5, 0.4]], 0xfaf9f6);
  }
  // Antalya Hotel: a white honeycomb of a tower with a cone on its roof
  {
    const p = outline(299684029), { low, mid: b } = foot(p), x = 3592, y = -1282, u: P = [0.87, -0.5];
    prism(p, low - 1, b + 7, { wall: Wall.MALL, wc: 0xefece6, rc: 0xd9d4ca });
    for (const [l, w] of [[30, 14], [14, 30]]) box(x, y, u, l, w, b + 6, b + 46, { wall: Wall.CUBES, wc: 0xf8f7f3, rc: 0xe3dfd6, roof: Roof.FLAT });
    turn(x, y, [[b + 46.5, 5.4], [b + 49, 4.6], [b + 52, 0.4]], 0xc9cfd0);
  }
  // the lighthouse at Fener: a white drum widening to its gallery, above the restaurant's decks
  {
    const x = 6267, y = -1296, b = heightAt(x, y);
    turn(x, y, [[b, 3], [b + 8.5, 2.3], [b + 9, 3.2], [b + 10.2, 3.2]], 0xf8f7f3); turn(x, y, [[b + 10.2, 1.5], [b + 12.6, 1.5]], 0x4b6678); turn(x, y, [[b + 12.6, 1.9], [b + 14.2, 0.2]], 0xf4f4f0);
    for (let k = 0; k < 14; k++) { const a = hash(k, 311) * 6.28, q = 14 + hash(k, 312) * 16, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * 0.6 + 6, g = heightAt(px, py); if (g > b - 4) box(px, py, [0.87, 0.5], 5, 5, g + 2.4, g + 2.9, { roof: Roof.HIP, slope: 0.3, wc: 0xe9dcc2, rc: 0xe6d6b4 }); }
    paint(disc(x, y, 11, 24), C.PAVE, o => o === C.GRASS || o === C.LAWN);
  }
  return [556617986, 381272449, 299684028, 299684029];
}

/** Where streams go over the cliff, from OpenStreetMap: how wide, and whether they are only a trickle. */
export const FALLS = [
  { x: 1469, y: -579, w: 4 }, { x: 6431, y: -1180, w: 3 },                      // Demircikara; the little one at Fener. The Düden's have a file of their own
];
/** Bathing platforms at the foot of the cliffs, and half their length. */
const DECKS: [number, number, number][] = [[2632, -996, 17], [3023, -1152, 15], [3238, -1250, 20], [3517, -1374, 18], [3578, -1358, 14], [3885, -1326, 13], [4224, -1342, 11], [4625, -1168, 25], [4646, -1068, 11], [4700, -1052, 21], [4894, -1122, 27], [5014, -1246, 30]];

export function cliffside({ add, box, heightAt, paint, coast, classAt, person, lifts }: Kit & {
  coast: P[]; classAt(x: number, y: number): number; person(x: number, y: number, k: number): void; lifts: P[];
}) {
  /** The nearest point of the coast, and the way out to sea from there. */
  const shore = (x: number, y: number) => {
    let best = Infinity, at: P = [0, 0], out: P = [0, -1];
    for (let i = 0; i + 1 < coast.length; i++) {
      const [ax, ay] = coast[i], ex = coast[i + 1][0] - ax, ey = coast[i + 1][1] - ay, l = ex * ex + ey * ey || 1, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / l)), d = Math.hypot(x - ax - ex * t, y - ay - ey * t);
      if (d < best) { best = d; at = [ax + ex * t, ay + ey * t]; }
    }
    // over some length of it, or a kink in the outline would point anywhere
    let sx = 0, sy = 0;
    for (let i = 0; i + 1 < coast.length; i++) { const mx = (coast[i][0] + coast[i + 1][0]) / 2, my = (coast[i][1] + coast[i + 1][1]) / 2; if (Math.hypot(mx - at[0], my - at[1]) < 26) { sx += coast[i + 1][1] - coast[i][1]; sy -= coast[i + 1][0] - coast[i][0]; } }
    const m = Math.hypot(sx, sy) || 1;
    if (sx || sy) out = [sx / m, sy / m];
    return { at, out };
  };
  for (const f of FALLS) if (inGrid(f.x, f.y)) {
    const { at, out } = shore(f.x, f.y), top = heightAt(at[0] - out[0] * 11, at[1] - out[1] * 11) + 0.3;
    add({ k: "fall", x: at[0] - out[0] * 9, y: at[1] - out[1] * 9, dx: out[0], dy: out[1], w: f.w, t: top, out: 15, seed: Math.round(f.x) });
    for (let k = 0; k < f.w * 1.6; k++) {   // wet rocks and green on both sides of it
      const side = k & 1 ? 1 : -1, q = f.w / 2 + 1 + hash(k, 321) * 4, o = -8 + hash(k, 322) * 5, x = at[0] + out[0] * o - out[1] * q * side, y = at[1] + out[1] * o + out[0] * q * side;
      add({ k: "tree", x, y, b: heightAt(x, y) - 0.5, r: 1.2 + hash(k, 323) * 1.6, h: 2.4, kind: "bush", seed: 4000 + k });
    }
  }
  // boulders that have come down from the cliffs
  for (let i = 0; i + 1 < coast.length; i++) {
    const [a, b] = [coast[i], coast[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let k = 0; k < l; k += 4.5) {
      const s = Math.round((a[0] + k) * 13) * 31 + Math.round((a[1] + k) * 7), x = a[0] + ((b[0] - a[0]) * k) / l, y = a[1] + ((b[1] - a[1]) * k) / l, n: P = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      if (hash(s, 331) > 0.55 || !inGrid(x, y, 12) || (heightAt(x - n[0] * 14, y - n[1] * 14) < 13 && !jetty(x, y))) continue;
      const o = 0.5 + hash(s, 332) ** 2 * 11, r = (0.7 + hash(s, 333) ** 2 * 2.8) * (o > 6 ? 0.7 : 1), px = x + n[0] * o, py = y + n[1] * o;
      if (classAt(px, py) !== C.SEA) continue;
      const c = pick(jetty(x, y) ? [0xc9c3b6, 0xb3ada0, 0xd9d4c8, 0x9f998c] : [0xb39a7c, 0xc3a987, 0x9d8469, 0xcdb18a, 0xa8876c], hash(s, 334));
      for (const [m, z, j] of [[1, 0.42, 1], [0.72, 0.8, 2], [0.4, 1.1, 3]]) {   // a few broken slabs, each smaller than the one below
        const n0 = 5 + Math.floor(hash(s, j, 335) * 3), ox = (hash(s, j, 336) - 0.5) * r * 0.5, oy = (hash(s, j, 337) - 0.5) * r * 0.5;
        if (r * m > 0.5) add({ k: "prism", pts: Array.from({ length: n0 }, (_, i): P => { const a = (i / n0) * 6.2832 + hash(s, j, 338), q = r * m * (0.7 + hash(s, j * 10 + i, 339) * 0.5); return [px + ox + Math.cos(a) * q, py + oy + Math.sin(a) * q]; }), b: -0.5, t: r * z * (0.8 + hash(s, j, 340) * 0.4), wall: Wall.PLAIN, roof: Roof.PLAIN, wc: c, rc: c, seed: s, slope: 0, floor: 3, shop: false });
      }
    }
  }
  // platforms with sunshades, reached by stairs that go back and forth down the rock
  DECKS.forEach(([dx, dy, half], i) => {
    if (!inGrid(dx, dy)) return;
    const { at, out } = shore(dx, dy), u: P = [-out[1], out[0]], to = (a: number, o: number): P => [at[0] + u[0] * a + out[0] * o, at[1] + u[1] * a + out[1] * o];
    paint([to(-half, 0.5), to(half, 0.5), to(half, 10), to(half - 7, 10), to(half - 7, 14), to(-half + 5, 14), to(-half + 5, 10), to(-half, 10)], C.WOOD, o => o === C.SEA);
    const [ca, cb] = [[0xf6efe0, 0xfaf6ec], [0x2f6fae, 0xf4f4f0], [0xf0b23c, 0xf6efe0], [0x2f8f9a, 0xf4f4f0]][i % 4];
    for (let a = -half + 3; a < half - 2; a += 3.6) for (const o of [3.4, 7.6]) {
      const [x, y] = to(a, o), s = Math.round(a * 7 + o * 3) + i * 100;
      add({ k: "lathe", x, y, prof: [[0.9, 0.1], [2.9, 0.1]], tex: Tex.PLAIN, c: 0xe9e2d4, seed: s }); add({ k: "lathe", x, y, prof: [[2.9, 1.3], [3.1, 1.25], [3.6, 0.1]], tex: Tex.PLAIN, c: s & 1 ? ca : cb, seed: s });
      for (const e of [-0.9, 0.9]) box(x + u[0] * e, y + u[1] * e, out, 1.9, 0.65, 0.9, 1.3, { wc: 0xe3ddd0, rc: 0xf6f4ee });
      if (hash(s, 342) < 0.4) person(...to(a + 1.8, o + 2.1), 60000 + s);
    }
    const high = heightAt(...to(0, -13)), n = Math.round(high / 0.42);
    for (let k = 0; k < n; k++) {
      const t = k / n, z = 1 + (high - 1) * t, turn = (t * 4) % 2, a = (turn < 1 ? turn : 2 - turn) * 22 - 11, [x, y] = to(a, 1 - t * 13);
      box(x, y, u, 1.5, 1.7, Math.max(z - 1.2, 0), Math.max(z, heightAt(x, y) + 0.3), { wc: 0x9c7a56, rc: k % 2 ? 0xc6a075 : 0xb58f66, airy: true });
    }
  });
  // lifts: a glass shaft from the water to a bridge at the top
  for (const [lx, ly] of lifts) if (inGrid(lx, ly)) {
    const { at, out } = shore(lx, ly), x = at[0] + out[0] * 1.5, y = at[1] + out[1] * 1.5, top = heightAt(at[0] - out[0] * 13, at[1] - out[1] * 13);
    if (Math.hypot(at[0] - lx, at[1] - ly) > 90 || top < 10) continue;
    box(x, y, out, 3.6, 3.6, 0, top + 4, { wall: Wall.GLASS, wc: 0xb9c6cc, rc: 0xe3e6e6 });
    box(x - out[0] * 8, y - out[1] * 8, out, 15, 2, top - 0.1, top + 0.4, { wc: 0xb9c6cc, rc: 0xcfd3d2, airy: true });
    for (const q of thick([[x, y], [x + out[0] * 7, y + out[1] * 7]], 7, false)) paint(q, C.WOOD, o => o === C.SEA);
  }
}
