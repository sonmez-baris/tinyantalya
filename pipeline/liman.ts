// The west end, measured against aerial photographs: Konyaaltı from the aquarium to Boğaçayı and beyond, the free zone,
// the port with its ships, the marina and Sarısu (local metres).
import type { P } from "./geo.ts";
import { CLEARED_AKTUR } from "./aktur.ts";
import { CLEARED_BEACHPARK } from "./beachpark.ts";
import { CLEARED_BELEDIYE } from "./belediye.ts";
import { CLEARED_BOGACAY } from "./bogacay.ts";
import { builder, type Kit } from "./build.ts";
import { CLEARED_MIGROS } from "./migros.ts";
import { CLEARED_OLBIA } from "./olbia.ts";
import { CLEARED_OTELLER } from "./oteller.ts";
import { centroid, disc, hash, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Known, Roof, Tex, Wall } from "./shapes.ts";

const hall = (wc: number, rc: number, floor = 7): Known => ({ floors: 1, wall: Wall.PLAIN, wc, rc, roof: Roof.METAL, floor });
const white = (floors: number, rc = 0xe6e2da): Known => ({ floors, wall: Wall.RIBBON, wc: 0xf6f3ec, rc, roof: Roof.FLAT });
const tiled: Known = { floors: 9, wall: Wall.FLATS, wc: 0xe9d3ae, rc: 0xc98058, roof: Roof.HIP, slope: 0.3 };
/** Storeys and looks for buildings whose shape is just their outline. */
export const KNOWN_WEST: Record<number, Known> = {
  ...Object.fromEntries([900192, 900193, 900198, 900238].map(id => [id, { floors: 1, wall: Wall.PLAIN, wc: 0xe9e4da, rc: 0xd3c2a4, roof: Roof.FLAT, floor: 3.4 }])),   // roofs among the pines of Beach Park
  1190190995: hall(0xe3e6e6, 0xf4f5f5, 9),                                                         // the covered courts beside the stadium
  927974: { floors: 1, wall: Wall.PLAIN, wc: 0xe9e6de, rc: 0x8f979b, roof: Roof.FLAT, floor: 3.4 },   // the grey hut in Bebek Parkı
  955406657: { floors: 3, wall: Wall.CUBES, wc: 0xf0e2cc, rc: 0xc08060, roof: Roof.HIP, slope: 0.3 },
  203776053: white(7), 562923153: white(6),                                                       // Sealife
  444499954: white(8), 444499955: white(8), 444499956: white(9),                                  // Porto Bello
  444499959: tiled, 444499961: tiled, 444499962: tiled,                                           // the tiled towers across the lawn from it
  661349875: white(9), 444501423: white(9), 1320817160: { ...white(10), wall: Wall.GLASS }, 1320817161: white(10),
  431526060: hall(0xe9e4da, 0xe3e6e6), 431525944: hall(0xe9e4da, 0xdfe3e4), 514811400: hall(0xe9e4da, 0xd9c4a8, 5),   // the covered markets
  431200685: hall(0xd6dcdf, 0xcfd6d8), 431200662: hall(0xe3e6e6, 0xe6ecee), 955409201: hall(0xe3e6e6, 0xd9dcdb),       // the city's bus garage and works
  641947665: { floors: 1, wall: Wall.MALL, wc: 0xb9483a, rc: 0x9a6a50, roof: Roof.HIP, slope: 0.12, floor: 5 },
};

/** The towers of Mimoza Evleri: crosses thirteen storeys high. */
export const TOWERS: Known = { floors: 13, wall: Wall.FLATS, wc: 0xe9d6c4, rc: 0xc9a08c, roof: Roof.FLAT };
export const MIMOZA: P[] = [[-5800, -8520], [-5700, -8215], [-5500, -8250], [-5560, -8590], [-5690, -8600]];
/** Whatever the footprint data has here is containers, silos or yachts ashore, or is drawn below. */
export const CLEARED_WEST: P[][] = [
  [[-4745, -8290], [-4480, -8290], [-4320, -8540], [-4320, -8640], [-4500, -8545], [-4560, -8850], [-4660, -8860], [-4830, -8680], [-4835, -8545], [-4745, -8458]],
  ...CLEARED_BELEDIYE, ...CLEARED_OTELLER, ...CLEARED_OLBIA, ...CLEARED_BEACHPARK, ...CLEARED_BOGACAY, ...CLEARED_AKTUR, ...CLEARED_MIGROS, disc(-5275, -9164, 24, 12), disc(-4864, -8972, 45, 12), disc(-5149, -8787, 26, 12), disc(-5656, -8121, 14, 8), [[-3921, -4943], [-3882, -4821], [-3778, -4860], [-3840, -4986]], [[-5325, -8785], [-5262, -8785], [-5262, -8812], [-5325, -8812]], [[-5260, -8845], [-5205, -8845], [-5195, -8965], [-5258, -8965]],
];
/** Ways of OpenStreetMap that are drawn here instead: Fenix Center. */
export const REPLACED_WEST = [1274664808, 1117629594, 1457198587];
const PITS: { site: P[]; u: P; cranes?: [number, number, number][] }[] = [
  { site: [[-4222.6, -5677], [-4202, -5612.6], [-4112.4, -5639.6], [-4128, -5695.6], [-4136, -5700], [-4168, -5696]], u: [0.96, -0.28], cranes: [[-4197, -5614, -1.42], [-4163, -5694, -0.06]] },   // Le Méridien
  { site: [[-3921, -4943], [-3882, -4821], [-3778, -4860], [-3840, -4986]], u: [0.93, -0.36] },
];
const MOLE: P[] = [[-4567, -8191], [-4528, -8201], [-4513, -8225], [-4515, -8290], [-4519, -8359], [-4329, -8561], [-4313, -8592], [-4302, -8626], [-4296, -8700], [-4300, -8800]];
const SARISU: P[] = [[-5150, -9860], [-4735, -9860], [-4850, -10350], [-4935, -10760], [-5055, -10740], [-5130, -10480], [-5290, -10130], [-5310, -9930]];

/** The ground. Roads, tracks and the sea keep theirs. */
export function westGround({ paint, breakwater }: Pick<Kit, "paint"> & { breakwater: P[] }) {
  const road = new Set<number>([C.ASPHALT, C.LINE, C.SEA, C.SIDEWALK]), on = (o: number) => !road.has(o), soft = (o: number) => on(o) && o !== C.POND;
  // the port: rock on the sea side, a road along the top of the breakwater's first stretch
  paint(breakwater, C.RUBBLE); for (const q of thick([[-4700, -9700], [-4355, -9652], [-4298, -9632]], 13)) paint(q, C.RUBBLE); for (const q of thick(MOLE, 40)) paint(q, C.RUBBLE);
  for (const q of thick([[-4694, -9686], [-4355, -9640], [-4298, -9620], [-4246, -9596]], 8)) paint(q, C.CONCRETE);
  paint([[-5855, -8988], [-5717, -8988], [-5559, -9145], [-5553, -9270], [-5605, -9333], [-5756, -9333]], C.DUNE, soft);
  // between the port and the hills: a bare field, then olives and pines, then Sarısu's picnic ground
  paint([[-5347, -9262], [-5065, -9252], [-5062, -9500], [-5165, -9793], [-5317, -9809], [-5346, -9448]], C.DUNE, soft);
  paint([[-5062, -9340], [-4960, -9330], [-4925, -9500], [-4790, -9560], [-4700, -9700], [-4720, -9860], [-5165, -9860], [-5165, -9793], [-5062, -9500]], C.GROVE, soft);
  paint(SARISU, C.GROVE, o => o === C.WOODS || o === C.GRASS || o === C.PLOT || o === C.YARD);
  paint([[-5290, -10009], [-5256, -9881], [-5175, -9960], [-5201, -10102], [-5249, -10111]], C.DUNE, soft);
  paint([[-3193, -2879], [-3174, -2793], [-3082, -2738], [-3055, -2746], [-3069, -2887]], C.DUNE, soft);   // bare earth at the edge of Kent Parkı
  for (const { site } of PITS) paint(site, C.SOIL, on);
 
  // the deck and jetty on the beach
  paint([[-3609, -4623], [-3595, -4593], [-3577, -4602], [-3589, -4630]], C.WOOD);
}
/** Jetties over the water, painted after the sea. */
export const WEST_PIERS: P[][] = thick([[-3584, -4610], [-3552, -4624], [-3546, -4612]], 4, false);

export function westShapes({ add, box, heightAt, paint, outline, tanks, pontoons, boat }: Kit & {
  outline(id: number): P[]; tanks: [number, number, number][]; pontoons: P[][]; boat(x: number, y: number, u: P, l: number, seed: number): void;
}) {
  const { prism, turn, terraces, foundations, crane } = builder({ add, box, heightAt, paint });
  const plan = (a: P, b: P): { x: number; y: number; u: P; l: number } => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l }; };
  /** A ship's outline, bow at the far end of u: `from` and `to` cut it short, as fractions of its length. */
  const hull = (x: number, y: number, u: P, l: number, w: number, from = -0.5, to = 0.5): P[] => {
    const n: P = [-u[1], u[0]], half = (t: number) => (t > 0.28 ? Math.sqrt(Math.max(0, 1 - ((t - 0.28) / 0.22) ** 2)) : t < -0.44 ? 0.86 : 1) * w / 2, ts = Array.from({ length: 13 }, (_, i) => from + ((to - from) * i) / 12);
    return [...ts.map((t): P => [x + u[0] * t * l + n[0] * -half(t), y + u[1] * t * l + n[1] * -half(t)]), ...ts.toReversed().filter(t => half(t) > 0.01).map((t): P => [x + u[0] * t * l + n[0] * half(t), y + u[1] * t * l + n[1] * half(t)])];
  };

  // ---- storage tanks: white cylinders under flat cones ----------------------------------------------------
  for (const [x, y, r] of tanks) { const b = heightAt(x, y), h = r > 11 ? 13 : r > 6 ? 11 : 7; turn(x, y, [[b - 1, r], [b + h, r]], 0xe9e6df); turn(x, y, [[b + h, r], [b + h + 0.4, r * 0.98], [b + h + r * 0.16, 0.3]], 0xf6f4ee); box(x + r * 0.72, y - r * 0.72, [0.7, 0.7], 1.6, 0.6, b, b + h + 1, { wc: 0x9aa0a2, rc: 0xb9bec1 }); }
  for (const [x, y] of [[-5275, -9163], [-5282, -9182], [-5263, -9149], [-5283, -9146], [-5259, -9167], [-5291, -9164], [-5267, -9182]]) { const b = heightAt(x, y); turn(x, y, [[b, 7.4], [b + 17, 7.4], [b + 20.5, 1]], 0xb9c0c2); }   // grain silos

  // ---- containers and sacks ----------------------------------------------------------------------------
  const BOXES = [0xcfae4e, 0xc9a63f, 0xd6bb6a, 0xb5533c, 0xa84636, 0xcfae4e, 0x7a8f9a, 0xe3ddd0, 0x4f7f8f];
  const stacks = (a: P, b: P, lanes: number, tall: number) => {
    const { x, y, u, l } = plan(a, b), n: P = [-u[1], u[0]];
    for (let k = 0; k < Math.floor(l / 12.7); k++) for (let j = 0; j < lanes; j++) {
      const s = Math.round(x * 3 + y * 5) + k * 41 + j * 7, o = (k + 0.5) * 12.7 - l / 2, c = (j - (lanes - 1) / 2) * 2.75, px = x + u[0] * o + n[0] * c, py = y + u[1] * o + n[1] * c, g = heightAt(px, py);
      for (let t = 0; t < Math.min(tall, Math.floor(hash(s, 500) * (tall + 1.4))); t++) { const tone = pick(BOXES, hash(s, t, 501)); box(px, py, u, 12.1, 2.44, g + t * 2.6, g + (t + 1) * 2.6 - 0.05, { wc: tone, rc: tone, wall: Wall.PATCHWORK, roof: Roof.METAL, seed: s + t }); }
    }
  };
  for (const [a, b, lanes, tall] of [[[-4678, -8334], [-4614, -8327], 4, 3], [[-4682, -8371], [-4604, -8365], 6, 3], [[-4680, -8400], [-4602, -8405], 6, 3], [[-4684, -8428], [-4606, -8433], 5, 3], [[-4676, -8451], [-4622, -8455], 3, 2],
    [[-4815, -8535], [-4758, -8543], 5, 2], [[-4756, -8586], [-4700, -8580], 5, 4], [[-4754, -8604], [-4698, -8600], 5, 4], [[-4750, -8622], [-4698, -8622], 5, 3], [[-4684, -8556], [-4628, -8558], 3, 2], [[-4652, -8537], [-4614, -8535], 3, 2], [[-4640, -8668], [-4600, -8655], 3, 2],
    [[-4474, -8493], [-4426, -8547], 3, 3], [[-4423, -8551], [-4380, -8598], 3, 2]] as [P, P, number, number][]) stacks(a, b, lanes, tall);
  for (const [a, b, rows] of [[[-4677, -8484], [-4622, -8488], 3], [[-4677, -8506], [-4622, -8510], 4], [[-4752, -8458], [-4700, -8464], 3], [[-4712, -8364], [-4708, -8420], 4], [[-4722, -8308], [-4684, -8315], 5], [[-4566, -8416], [-4524, -8438], 4], [[-4470, -8450], [-4396, -8532], 3], [[-4384, -8545], [-4346, -8590], 3]] as [P, P, number][]) {   // white sacks of cement and ore in rows
    const { x, y, u, l } = plan(a, b), n: P = [-u[1], u[0]];
    for (let r = 0; r < rows; r++) for (let o = -l / 2; o < l / 2; o += 2.1) { const s = Math.round(o * 10) + r * 733 + Math.round(x), c = (r - (rows - 1) / 2) * 4.4, px = x + u[0] * o + n[0] * c, py = y + u[1] * o + n[1] * c, g = heightAt(px, py); if (hash(s, 502) < 0.88) box(px, py, u, 1.9, 2.3, g, g + 1.2 + (hash(s, 503) < 0.5 ? 1.1 : 0), { wc: 0xe3dfd6, rc: 0xf6f4ee }); }
  }
  // the covered belt from the silos to the ships' loader
  walk([[-4652, -8632], [-4666, -8701], [-4584, -8752]], 3, 1.5, (x, y, dx, dy, at) => { const g = heightAt(x, y); box(x, y, [dx, dy], 3.1, 2.6, g + 9, g + 11.6, { wc: 0xd9dcdb, rc: 0xf4f4f0, airy: true }); if (Math.round(at / 3) % 5 === 0) box(x, y, [dx, dy], 0.6, 2.2, g, g + 9, { wc: 0x8d979c, rc: 0x8d979c }); });

  // ---- cranes on the quays: a cab on legs, the jib rising from it ------------------------------------------
  for (const [i, [x, y, a]] of ([[-5096, -8956, 0.9], [-5058, -8962, 1.9], [-4985, -8966, 1.2], [-4632, -8716, -0.5], [-4596, -8646, 0.2], [-4390, -8690, 2.9]] as [number, number, number][]).entries()) {
    const g = heightAt(x, y), c = i % 3 === 1 ? 0xf0b23c : 0xc8472f, u: P = [Math.cos(a), Math.sin(a)];
    for (const e of [-3, 3]) for (const f of [-3, 3]) box(x + e, y + f, [1, 0], 0.9, 0.9, g, g + 9, { wc: c, rc: c });
    box(x, y, u, 9, 6, g + 9, g + 13, { wc: 0xf0ece2, rc: c }); box(x - u[0] * 3, y - u[1] * 3, u, 2, 2, g + 13, g + 24, { wc: c, rc: c });
    for (let k = 0; k < 18; k++) box(x + u[0] * (4 + k * 1.7), y + u[1] * (4 + k * 1.7), u, 1.9, 1.1, g + 13 + k * 1.15, g + 14.3 + k * 1.15, { wc: c, rc: c, airy: true });
  }

  // ---- ships -----------------------------------------------------------------------------------------------
  {   // a cruise liner at the passenger quay
    const { x, y, u, l } = plan([-5040, -8919], [-4790, -8927]), v: P = [-u[0], -u[1]], n: P = [-u[1], u[0]], w = 32, at = (t: number, s: number): P => [x + v[0] * t * l + n[0] * s, y + v[1] * t * l + n[1] * s];
    prism(hull(x, y, v, l, w), 0, 3, { wc: 0x23415f, rc: 0xe3e6e6, roof: Roof.PLAIN }); prism(hull(x, y, v, l, w), 3, 11, { wc: 0xf8f8f5, rc: 0xe0cba6, roof: Roof.PLAIN, wall: Wall.RIBBON, floor: 2.6 });
    for (let d = 0; d < 7; d++) prism(hull(x, y, v, l, w - 2 - d * 0.5, -0.48 + d * 0.014, 0.36 - d * 0.022), 11 + d * 2.7, 13.8 + d * 2.7, { wc: 0xfafaf7, rc: d === 6 ? 0xd9c4a0 : 0xf0ece2, roof: Roof.PLAIN, wall: Wall.RIBBON, floor: 2.7 });
    const top = 30;
    for (const [t, s, a, b, c] of [[0.02, 0, 22, 12, 0x3fb8d6], [-0.3, 0, 13, 9, 0x3fb8d6], [0.02, 9, 26, 3, 0xe0662c], [0.02, -9, 26, 3, 0xe0662c], [-0.3, 7, 16, 3, 0x2f8fc0]]) { const [px, py] = at(t, s); box(px, py, u, a + 2, b + 1.6, top - 0.1, top + 0.4, { wc: 0xf4f4f0, rc: 0xf8f8f5 }); box(px, py, u, a, b, top, top + 0.5, { wc: c, rc: c }); }
    { const [px, py] = at(-0.18, 0); box(px, py, u, 16, 9, top - 0.2, top + 9, { wc: 0xe3483a, rc: 0x2d3238 }); box(px, py, u, 18, 10, top - 0.2, top + 3, { wc: 0xfafaf7, rc: 0xf0ece2 }); }
    { const [px, py] = at(0.24, 0); box(px, py, n, 24, 7, top - 0.2, top + 3.4, { wc: 0x37505f, rc: 0xf8f8f5 }); turn(...at(0.2, 5), [[top, 2.4], [top + 4, 2.4], [top + 6, 0.6]], 0xf8f8f5); turn(...at(0.2, -5), [[top, 2.4], [top + 4, 2.4], [top + 6, 0.6]], 0xf8f8f5); turn(...at(0.21, 0), [[top, 0.5], [top + 12, 0.3]], 0xe9ebea); }
    for (let k = 0; k < 90; k++) { const [px, py] = at(-0.42 + hash(k, 510) * 0.62, (hash(k, 511) - 0.5) * 25); box(px, py, u, 1.8, 0.8, top, top + 0.5, { wc: 0xf4f4f0, rc: pick([0x2f6fae, 0xf4f4f0, 0xe0662c, 0xf0c33c], hash(k, 512)) }); }
    for (const s of [-1, 1]) for (let k = 0; k < 46; k++) { const [px, py] = at(-0.44 + k * 0.0172, s * 12.4); add({ k: "lathe", x: px, y: py, prof: [[top + 0.2, 0.34], [top + 1, 0.3]], tex: Tex.PLAIN, c: 0xfff0c4, seed: k, lit: true }); }   // strings of lights along the top deck
    for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const [px, py] = at(-0.36 + k * 0.058, s * 15.9); box(px, py, u, 9, 2.4, 9.4, 12, { wc: 0xe0662c, rc: 0xf8f8f5 }); }
  }
  {   // a bulk carrier at the mole
    const { x, y, u, l } = plan([-4423, -8795], [-4412, -8626]), w = 27, at = (t: number): P => [x + u[0] * t * l, y + u[1] * t * l];
    prism(hull(x, y, u, l, w), 0, 2.4, { wc: 0x8a3428, rc: 0x8a3428, roof: Roof.PLAIN }); prism(hull(x, y, u, l, w), 2.4, 9, { wc: 0x3a4650, rc: 0x8f6a5c, roof: Roof.PLAIN });
    for (let k = 0; k < 5; k++) { const [px, py] = at(-0.2 + k * 0.128); box(px, py, u, 16, 17, 9, 11.4, { wc: 0x9aa3a6, rc: 0xcfd6d8 }); box(px, py, u, 0.5, 17, 11.4, 11.8, { wc: 0x8d979c, rc: 0x8d979c }); if (k < 4) { const [cx, cy] = at(-0.136 + k * 0.128); turn(cx, cy, [[9, 1.4], [20, 1.2]], 0xf0ece2); box(cx + u[0] * 7, cy + u[1] * 7, u, 15, 1, 19, 20, { wc: 0xf0b23c, rc: 0xf0c33c, airy: true }); } }
    const [bx, by] = at(-0.41); box(bx, by, u, 17, 25, 9, 14, { wc: 0xf4f4f0, rc: 0xdfe3e4 }); box(bx, by, u, 13, 21, 14, 23, { wc: 0xf8f8f5, rc: 0xe9ebea, wall: Wall.RIBBON, floor: 2.8 }); box(bx + u[0] * 2, by + u[1] * 2, u, 7, 26, 23, 26, { wc: 0x37505f, rc: 0xf4f4f0 }); box(bx - u[0] * 6, by - u[1] * 6, u, 5, 6, 14, 27, { wc: 0x2f5f9e, rc: 0x2d3238 });
  }
  /** A motor yacht of three decks, afloat or, with a floor to stand on, ashore. */
  const yacht = (a: P, b: P, z = 0) => {
    const { x, y, u, l } = plan(a, b), w = l * 0.19 + 1.5, h = l * 0.055 + 1.1, dark = { wc: 0x2f3e4a, rc: 0xf8f8f5, roof: Roof.PLAIN };
    prism(hull(x, y, u, l, w), z, z + h, { wc: 0xf8f8f5, rc: 0xd9c4a0, roof: Roof.PLAIN });
    prism(hull(x, y, u, l, w * 0.82, -0.36, 0.3), z + h, z + h + 2.3, { ...dark, rc: 0xf0ece2 }); prism(hull(x, y, u, l, w * 0.66, -0.3, 0.16), z + h + 2.3, z + h + 4.5, dark); if (l > 32) prism(hull(x, y, u, l, w * 0.5, -0.22, 0.04), z + h + 4.5, z + h + 6.4, dark);
    turn(x - u[0] * l * 0.1, y - u[1] * l * 0.1, [[z + h + 4, 0.3], [z + h + 9, 0.12]], 0xe9ebea);
    if (z) for (const t of [-0.3, 0, 0.25]) for (const s of [-1, 1]) box(x + u[0] * t * l - u[1] * s * w * 0.34, y + u[1] * t * l + u[0] * s * w * 0.34, u, 0.5, 0.5, z - 1.6, z + 0.4, { wc: 0x2f6fae, rc: 0x2f6fae });
  };
  for (const [a, b] of [[[-5093, -8752], [-5124, -8752]], [[-5036, -8753], [-5075, -8752]], [[-5018, -8755], [-4964, -8760]], [[-4842, -8697], [-4900, -8703]], [[-5121, -8772], [-5121, -8803]], [[-5120, -8812], [-5120, -8860]], [[-4640, -9425], [-4608, -9440]], [[-4640, -9440], [-4606, -9457]], [[-4640, -9458], [-4614, -9472]]] as [P, P][]) yacht(a, b);
  for (const [a, b] of [[[-5250, -8957], [-5206, -8952]], [[-5248, -8857], [-5222, -8857]], [[-5246, -8876], [-5216, -8877]], [[-5315, -8800], [-5273, -8796]]] as [P, P][]) yacht(a, b, heightAt(...a) + 1.6);
  for (let k = 0; k < 30; k++) { const x = -4915 + (k % 5) * 17 + (hash(k, 513) - 0.5) * 5, y = -9315 - Math.floor(k / 5) * 19 + (hash(k, 514) - 0.5) * 5, l = 9 + hash(k, 515) * 8; if (hash(k, 516) < 0.72) yacht([x, y], [x + l * 0.35, y + l * 0.94], heightAt(x, y) + 1.4); }   // boats wintering on the hard

  // ---- the marina --------------------------------------------------------------------------------------------
  for (const [i, l] of pontoons.entries()) for (const side of [-1, 1]) walk(l, 5.1, 4, (x, y, dx, dy, at) => { const s = i * 977 + Math.round(at) * 3 + side, q = 9.5 + hash(s, 520) * 4.4, n: P = [-dy * side, dx * side]; if (hash(s, 521) < 0.88) boat(x + n[0] * (q / 2 + 2), y + n[1] * (q / 2 + 2), n, q, s); });
  for (const [a, b, l] of [[[-4640, -9060], [-4637, -9165], 15], [[-4655, -9300], [-4655, -9395], 13]] as [P, P, number][]) walk([a, b], 9, 3, (x, y, _dx, _dy, at) => { const s = Math.round(at * 3 + x); if (hash(s, 522) < 0.7) boat(x + l / 2 + 2, y, [1, 0], l + hash(s, 523) * 5, s); });

  for (const l of pontoons) walk(l, 13, 5, (x, y, dx, dy) => add({ k: "lamp", x: x - dy * 0.9, y: y + dx * 0.9, b: 0.9, h: 3.2, warm: true }));
  for (const [x, y, c] of [[-3996, -8727, 0xe2483a], [-4334, -8855, 0x3fae5a]]) { const b = heightAt(x, y); turn(x, y, [[b, 1.7], [b + 7, 1.3]], 0xf4f4f0); add({ k: "lathe", x, y, prof: [[b + 7, 1.5], [b + 8.6, 1.4], [b + 9.6, 0.3]], tex: Tex.PLAIN, c, seed: 1, lit: true }); }   // the lights at the harbour mouth: red and green

  // ---- building sites, hotels, towers -----------------------------------------------------------------------
  for (const { site, u, cranes } of PITS) { const [x, y] = centroid(site); foundations(site, x, y, u); for (const c of cranes ?? [[x - 22, y + 14, 0.6], [x + 26, y - 12, 2.5]] as [number, number, number][]) crane(...c); }
  {   // Fenix Center: a broad three-storey mall, and out of it a glass wedge eighty metres high
    const p = outline(1274664808), b = heightAt(-5588, -8144);
    prism(p, b - 1, b + 12, { wall: Wall.MALL, wc: 0xe3d6c0, rc: 0xd6c3a4, floor: 4 });
    for (let k = 0; k < 9; k++) box(-5664 + k * 8.4, -8164 + k * 1.2, [0.2, 0.98], 14, 5, b + 12, b + 12.9, { roof: Roof.PANEL, rc: 0x33475f, wc: 0x9aa3a8 });
    terraces([[-5622, -8128], [-5552, -8170], [-5535, -8082]], b + 12, 18, 3.8, [{ u: [0.12, -0.99], from: 7422, to: 7372 }], { wall: Wall.GLASS, wc: 0x6f8494, rc: 0x5b656d, floor: 3.8 });
  }
}
