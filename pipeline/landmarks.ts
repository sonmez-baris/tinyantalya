// The old town's landmarks, built one by one on their OpenStreetMap positions (local metres).
import type { P } from "./geo.ts";
import { area, disc, hash, offset } from "./grid.ts";
import { Roof, Tex, Wall, type Prism, type Shape } from "./shapes.ts";

interface Kit {
  add(s: Shape): void;
  box(x: number, y: number, along: P, l: number, w: number, b: number, t: number, o?: Partial<Prism>): void;
  heightAt(x: number, y: number): number;
}

const STONE = 0xd9c4a0, MARBLE = 0xf1e9da, LEAD = 0x8fa1a9, TILE = 0xd4663f;

/** Adds them and returns the ids of the OpenStreetMap ways they replace. */
export function landmarks({ add, box, heightAt }: Kit): Set<number> {
  const prism = (pts: P[], b: number, t: number, o: Partial<Prism>) =>
    add({ k: "prism", pts, b, t, wall: Wall.STONE, roof: Roof.FLAT, wc: STONE, rc: 0xc9b797, seed: Math.round(b * 7 + pts[0][0]), slope: 0.4, floor: 4, shop: false, ...o });
  const turn = (x: number, y: number, prof: P[], tex: number, c: number) => add({ k: "lathe", x, y, prof, tex, c, seed: Math.round(x + y), lit: true });
  const merlons = (pts: P[], t: number) => pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let k = 0.7; k < l - 0.3; k += 1.8) box(a[0] + u[0] * k - u[1] * 0.35, a[1] + u[1] * k + u[0] * 0.35, u, 0.95, 0.6, t - 0.1, t + 1.5, { wall: Wall.STONE, wc: STONE, rc: 0xe6d5b4 });
  });
  const flag = (x: number, y: number, b: number) => {
    turn(x, y, [[b, 0.14], [b + 5, 0.12]], Tex.PLAIN, 0xe8e6e0);
    box(x + 1, y, [1, 0], 1.9, 0.2, b + 3.6, b + 5, { wc: 0xd3202a, rc: 0xe23a3f });
  };
  const dome = (x: number, y: number, b: number, r: number, tex: number, c: number, rise = 0.85) => {
    const prof: P[] = [[b, r * 1.05], [b + r * 0.18, r * 1.05]];
    for (let k = 0; k <= 12; k++) { const a = (k / 12) * 1.5708; prof.push([b + r * 0.2 + Math.sin(a) * r * rise, Math.max(0.12, Math.cos(a) * r)]); }
    turn(x, y, prof, tex, c);
  };

  // Yivli Minare: stone base, drum, eight-fluted brick shaft, balcony, lead cone; 38 m
  {
    const x = -114.5, y = 229, b = heightAt(x, y);
    box(x, y, [1, 0], 6.4, 6.4, b - 1, b + 6.5, { wall: Wall.STONE, wc: 0xe3d3b3, rc: 0xe9dcc0 });
    turn(x, y, [[b + 6.5, 3], [b + 9, 2.85]], Tex.STONE, 0xe3d3b3);
    turn(x, y, [[b + 9, 2.65], [b + 28.5, 2.4]], Tex.FLUTES, 0xc4836a);
    turn(x, y, [[b + 28.5, 2.5], [b + 29.4, 3.2], [b + 30.6, 3.2]], Tex.STONE, 0xd9b08c);
    turn(x, y, [[b + 30.4, 1.55], [b + 34, 1.5]], Tex.PLAIN, 0xc98b72);
    turn(x, y, [[b + 34, 1.8], [b + 38.5, 0.14]], Tex.LEAD, LEAD);
  }
  // Yivli Minare Camii: six domes in two rows
  {
    const pts: P[] = [[-148, 223], [-122, 224], [-123, 238], [-149, 237]], b = heightAt(-135, 230);
    prism(pts, b - 3, b + 6, { rc: 0xc7a588 });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) dome(-143.6 + i * 8.2, 227 + j * 6.9 + i * 0.25, b + 6, 3.15, Tex.TILES, TILE, 0.8);
  }
  // Hadrian Kapısı: three marble arches between two towers
  {
    const u: P = [0.894, -0.447], x = 253, y = 282, b = heightAt(x, y);
    box(x, y, u, 17, 4.6, b - 1, b + 7.4, { wall: Wall.ARCHES, wc: MARBLE, rc: 0xe8dfcd });
    box(x, y, u, 17.4, 5, b + 7.4, b + 8.4, { wc: 0xfaf4e8, rc: 0xf4ecdc });
    for (const k of [-8.1, -2.9, 2.9, 8.1]) turn(x + u[0] * k - 0.447 * 2.8, y + u[1] * k - 0.894 * 2.8, [[b, 0.55], [b + 0.7, 0.55], [b + 0.8, 0.38], [b + 6, 0.36], [b + 6.6, 0.6], [b + 7.4, 0.6]], Tex.PLAIN, 0xfaf4e8);
    const west: P[] = [[238, 293], [233, 279], [241, 277], [246, 290]], east: P[] = [[260, 275], [259, 271], [267, 268], [271, 282], [264, 284]];
    prism(west, b - 1, b + 12.5, {}); merlons(west, b + 12.5);
    prism(east, b - 1, b + 14, {}); merlons(east, b + 14);
  }
  // Hıdırlık Kulesi: a round tower on a square one
  {
    const pts: P[] = [[88, -328], [105, -331], [108, -314], [92, -311]], x = 98, y = -321, b = heightAt(x, y);
    prism(pts, b - 4, b + 6.5, { rc: 0xcbb48c });
    turn(x, y, [[b + 6.5, 7.6], [b + 13.6, 7.4], [b + 14.4, 7.7], [b + 15, 7.7]], Tex.STONE, 0xdcbf90);
    for (let k = 0; k < 22; k++) { const a = (k / 22) * 6.283; box(x + Math.cos(a) * 7.2, y + Math.sin(a) * 7.2, [-Math.sin(a), Math.cos(a)], 2.1, 0.7, b + 14.8, b + 15.5 + hash(k, 88) * 0.5, { wall: Wall.STONE, wc: STONE, rc: 0xe6d5b4 }); }
    flag(x, y, b + 15);
  }
  // Kesik Minare, its cone back on since 2019
  {
    const x = 177.5, y = -88.5, b = heightAt(x, y);
    box(x, y, [1, 0], 4.6, 4.6, b - 1, b + 8, { wall: Wall.STONE, wc: 0xd6bd94, rc: 0xdfcaa5 });
    turn(x, y, [[b + 8, 2], [b + 9.5, 1.55], [b + 19, 1.45], [b + 19.8, 2.3], [b + 21, 2.3]], Tex.STONE, 0xd6bd94);
    turn(x, y, [[b + 20.8, 1.15], [b + 24, 1.1]], Tex.STONE, 0xd6bd94);
    turn(x, y, [[b + 24, 1.4], [b + 28, 0.14]], Tex.LEAD, LEAD);
  }
  // Saat Kulesi: the clock on the old gate's tower
  {
    const pts: P[] = [[-48.6, 313], [-46, 308.6], [-39, 308], [-35.6, 314.6], [-41, 320]], x = -42, y = 314, b = heightAt(x, y);
    prism(pts, b - 2, b + 9.6, { rc: 0xd6c39c, wc: 0xcfb488 });
    const top = ([[-1.9, -1.9], [1.9, -1.9], [1.9, 1.9], [-1.9, 1.9]] as P[]).map(([i, j]): P => [x + i, y + j]);
    prism(top, b + 9.6, b + 18.6, { wall: Wall.CLOCK, wc: 0xdcc69c }); prism(offset(top, 0.35), b + 18.2, b + 18.8, { rc: 0xe6d5b4 }); merlons(top, b + 18.8);
    flag(x, y, b + 19);
  }
  // Tekeli Mehmet Paşa Camii: one big dome, half domes round it, a minaret
  {
    const pts: P[] = [[-34, 272], [-9, 271], [-7, 296], [-33, 298]], x = -20.5, y = 284.5, b = heightAt(x, y);
    prism(pts, b - 2, b + 8, { rc: 0xb7b9b6, wc: 0xf0ead9 });
    for (const [dx, dy] of [[-8, 0], [8, 0], [0, 8], [0, -8]]) dome(x + dx, y + dy, b + 8, 4.1, Tex.LEAD, LEAD, 0.6);
    for (const [dx, dy] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) dome(x + dx, y + dy, b + 8, 2.2, Tex.LEAD, LEAD);
    turn(x, y, [[b + 8, 7], [b + 11.5, 7]], Tex.STONE, 0xe3d3b3);
    dome(x, y, b + 11.5, 6.6, Tex.LEAD, LEAD, 0.82);
    turn(-35, 298, [[b - 1, 1.8], [b + 8, 1.7], [b + 10, 1.1], [b + 24, 1], [b + 24.8, 1.8], [b + 26, 1.8], [b + 26.1, 0.8], [b + 30, 0.8]], Tex.STONE, 0xe8dcc2);
    turn(-35, 298, [[b + 30, 1.1], [b + 35, 0.13]], Tex.LEAD, LEAD);
  }
  // the walls' other towers
  for (const pts of [[[-150, 289], [-145, 281], [-137, 286], [-141, 294]], [[-104, 295], [-94, 296], [-96, 306], [-106, 305]]] as P[][]) {
    const b = heightAt(pts[0][0], pts[0][1]);
    prism(pts, b - 2, b + 11, {}); merlons(pts, b + 11);
  }
  // İskele Camii: a small stone mosque on arches by the quay
  {
    const x = -135.5, y = 1, b = heightAt(x, y);
    prism(disc(x, y, 4.4, 8), b - 1, b + 5.5, { wc: 0xe7d6b4, roof: Roof.HIP, rc: 0x9fb0b6, slope: 0.35 });
    turn(x + 4.6, y + 3.4, [[b, 0.8], [b + 9, 0.7], [b + 9.5, 1.15], [b + 10.2, 1.15], [b + 10.3, 0.55], [b + 12, 0.55], [b + 14, 0.12]], Tex.STONE, 0xe8dcc2);
  }
  // red beacon and green beacon at the harbour mouth
  for (const [x, y, c] of [[-209, -171, 0xd23b2e], [-264, -117.5, 0x2f9a5b]]) { const b = heightAt(x, y); turn(x, y, [[b, 1.1], [b + 5, 0.75], [b + 5.2, 1.1], [b + 6.4, 0.7], [b + 7, 0.15]], Tex.PLAIN, c + Math.floor(hash(x) * 2)); }

  // MarkAntalya: white angular volumes round a drum of coloured panels, a roof terrace, and the glass tower behind
  {
    const ccw = (p: P[]) => (area(p) < 0 ? p.reverse() : p), WHITE = 0xf4f1ea, b = Math.min(heightAt(-537, 720), heightAt(-577, 775), heightAt(-460, 880)), DECK = 0x9b8f84;
    const rear = ccw([[-556, 807], [-551, 815], [-549, 814], [-527, 845], [-529, 846], [-521, 857], [-533, 866], [-510, 899], [-499, 915], [-487, 906], [-482, 912], [-448, 888], [-458, 875], [-495, 822], [-497, 824], [-519, 793], [-517, 791], [-522, 783], [-531, 789], [-533, 786], [-550, 798], [-548, 801]]);
    const front = ccw([[-556, 807], [-548, 801], [-550, 798], [-533, 786], [-531, 789], [-522, 783], [-502, 769], [-537, 720], [-554, 750], [-556, 772], [-593, 788], [-590, 792], [-586, 789], [-568, 815]]);
    const side = ccw([[-522, 783], [-517, 791], [-519, 793], [-497, 824], [-495, 822], [-455, 795], [-483, 756], [-502, 769]]), far = ccw([[-495, 822], [-458, 875], [-447, 868], [-479, 823], [-450, 802], [-455, 795]]);
    const mall = { wall: Wall.MALL, wc: WHITE, rc: DECK, floor: 5 };
    prism(rear, b - 2, b + 19, mall); prism(far, b - 2, b + 17, mall); prism(front, b - 2, b + 19.5, mall); prism(side, b - 2, b + 18, { ...mall, wall: Wall.GLASS, rc: 0xb7b0a6 });
    prism(offset(ccw([[-553, 751], [-537, 720], [-502, 769], [-521, 782]]), 0.3), b - 2, b + 23, { ...mall, rc: 0x7f8a72 });   // just proud of the walls it shares
    prism(offset(ccw([[-553, 751], [-537, 720], [-502, 769], [-521, 782]]), 1.8), b + 5, b + 5.8, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xd9d2c4, rc: 0xe9e4da });
    const cx = -560.5, cy = 769.5;
    prism(disc(cx, cy, 15, 28), b - 1, b + 6, { ...mall, roof: Roof.PLAIN });
    prism(disc(cx, cy, 17.4, 28), b + 6, b + 19.5, { ...mall, wall: Wall.PATCHWORK, rc: 0x8a7f74 });
    for (let k = 0; k < 14; k++) { const a = 2.4 + k * 0.29; turn(cx + Math.cos(a) * 16.6, cy + Math.sin(a) * 16.6, [[b, 0.4], [b + 6, 0.4]], Tex.PLAIN, 0xd9dcdc); }
    // the terrace: a ring roof hung from masts, and planting along the edge
    turn(cx, cy, [[b + 22.6, 11], [b + 23, 10.6], [b + 23.4, 6.5]], Tex.LEAD, 0xcfd3d2);
    for (let k = 0; k < 12; k++) {
      const a = k * 0.5236, d: P = [Math.cos(a), Math.sin(a)];
      box(cx + d[0] * 13.5, cy + d[1] * 13.5, d, 9, 0.35, b + 23.2, b + 23.6, { wc: 0xf4f4f0, rc: 0xffffff });
      turn(cx + d[0] * 11, cy + d[1] * 11, [[b + 19.5, 0.22], [b + 27, 0.16]], Tex.PLAIN, 0xf4f4f0);
      add({ k: "tree", x: cx + d[0] * 15.6, y: cy + d[1] * 15.6, b: b + 19.6, r: 1.2, h: 1.6, kind: "bush", seed: 700 + k });
    }
    for (const [p, t] of [[front, 19.6], [rear, 19.1]] as [P[], number][]) p.forEach((q, i) => {
      const z = offset(p, -1.6), m = z[i], n = z[(i + 1) % z.length], l = Math.hypot(n[0] - m[0], n[1] - m[1]);
      for (let k = 1; k < l; k += 3.1) add({ k: "tree", x: m[0] + ((n[0] - m[0]) * k) / l, y: m[1] + ((n[1] - m[1]) * k) / l, b: b + t, r: 1 + hash(i, k) * 0.5, h: 1.5 + hash(k, i) * 1.6, kind: "bush", seed: i * 31 + k });
      void q;
    });
    const a: P = [0.565, 0.825], tower = { wall: Wall.TOWER, wc: 0x3f7aa6, rc: 0x7e8c95, floor: 3.6 };
    for (const [k, l, w, t] of [[-19, 15, 18, 79], [0, 24, 20, 90], [20, 17, 18, 82]]) box(-507 + a[0] * k, 846 + a[1] * k, a, l, w, b + 18, b + t, { ...tower, roof: Roof.FLAT });
    box(-507, 846, a, 9, 8, b + 90, b + 94, { wc: 0x8a979e, rc: 0xb9c2c6 });
    for (const [k, w] of [[-12, 10], [14, 12]]) box(-540 + a[0] * k, 838 + a[1] * k, a, w, 5, b + 19, b + 22, { wc: 0xd8dcdc, rc: 0xc4cacc });
    // the coloured pillars and palms on the square
    for (const [k, c] of [0xd23b2e, 0xf0b92c, 0x2f6fae, 0x3f9a4f, 0xe0662c, 0xd23b2e, 0x2f8f9a].entries()) { const x = -599 + k * 9.6, y = 748 - k * 6.1, g = heightAt(x, y); box(x, y, [1, 0], 1.1, 1.1, g, g + 9, { wc: c, rc: c }); }
    for (let k = 0; k < 6; k++) { const x = -527 + k * 9, y = 722 + k * 7.5; add({ k: "palm", x, y, b: heightAt(x, y), h: 9.5, r: 2.9, seed: 900 + k }); }
  }

  return new Set([1152366389, 1063659246, 154761774, 91728341, 1417491954, 1417491955, 110321832, 431519180, 431519181, 431455145, 91728307, 158998672, 1152709264, 431519184]);
}
