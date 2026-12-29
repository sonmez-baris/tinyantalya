// Trendy Perge Resort & Suites in Kundu, opened in May 2026: the long white hotel with red fins on its glazed ground floor, the swim-up pools on that
// floor's roof, the hall of congresses with the padel courts before it, the long curved pool round its island of pines, the red show building, the
// round bar, the slide tower, the little ones' water park and striped tents, the gardens with playground and amphitheatre, the entrance from the north.
// Measured from the satellite of 2026; looks from the hotel's and tour operators' photographs of 2026.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { disc, hash, inside, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { parkKit, type P3 } from "./kit.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f4ef, CREAM = 0xe8decb, BEIGE = 0xd8cdb8, FIN = 0xd4472c, ORANGE = 0xe8602a, SLATE = 0x596579, TIMBER = 0xa8632f, PERGOLA = 0xa9583c;
/** The hotel grounds are level: the elevation data under them includes the pines. */
const DECK = 3;
const box4 = (x0: number, x1: number, y0: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** The ground floor under the hotel, whose roof carries the swim-up pools and the gallery. */
const PODIUM: P[] = [[17962, 7664], [18027, 7664], [18027, 7656.5], [18184, 7656.5], [18184, 7701], [17962, 7700]];
/** The hotel's eaves, counter-clockwise from the south-west corner, and for each corner the one of the flat well on its roof that faces it. */
const EAVE: P[] = [[17984.2, 7671.4], [18025, 7671.4], [18038.4, 7664.6], [18066, 7664.6], [18078, 7672.3], [18163.2, 7672.3], [18163.2, 7693], [18092.7, 7693], [18092.7, 7684.5], [18074, 7684.5], [18064, 7678], [18041, 7678], [18037.3, 7682], [18037.3, 7691.5], [17984.3, 7691.5]];
const WELL: P[] = [[17992, 7678.2], [18027, 7678.2], [18040.5, 7670.6], [18063.5, 7670.6], [18076, 7678.6], [18156, 7678.6], [18156, 7685.6], [18095, 7685.6], [18093, 7682], [18075, 7681], [18062, 7674], [18041, 7674], [18034, 7679], [18030, 7684.6], [17992, 7684.6]];
const WALLS: P[] = [[17985, 7672.2], [18025.2, 7672.2], [18038.6, 7665.5], [18065.8, 7665.5], [18077.7, 7673.1], [18162.4, 7673.1], [18162.4, 7692.2], [18093.5, 7692.2], [18093.5, 7683.7], [18074.3, 7683.7], [18064, 7677.2], [18041, 7677.2], [18036.5, 7682], [18036.5, 7690.7], [17985, 7690.7]];
/** The rounded tower behind the bend, and the dark faceted roof on it. */
const TOWER: P[] = [[18038, 7686], [18046, 7682], [18064, 7682], [18068, 7687], [18064, 7693], [18056, 7701], [18052, 7706], [18045, 7706], [18039, 7701], [18034, 7694]];
const CAP: P[] = [[18039.5, 7688.6], [18045.7, 7687], [18055, 7687.5], [18058, 7690.8], [18055, 7695], [18050.8, 7701], [18045.7, 7701.8], [18041.3, 7697.4], [18037.6, 7691.5]];
const PORCH: P[] = [[18017, 7709], [18025.5, 7719.5], [18028, 7719.8], [18043, 7707.5], [18035, 7695.5], [18031, 7698], [18028, 7699.5], [18020, 7705]];
/** The long pool: the western basin, the arm that swings north round the island, the eastern basin. */
const MAIN: P[] = ccw([[18083, 7629.5], [18100, 7629.3], [18115.5, 7629.8], [18119, 7635], [18126, 7638], [18140, 7638.5], [18146, 7641.5], [18151, 7647], [18157, 7651], [18164, 7652.4], [18171, 7651], [18174, 7648.5], [18176.5, 7646], [18179, 7640], [18178.5, 7634], [18175.5, 7627], [18180, 7628], [18186, 7631.5], [18193, 7632.8], [18217.2, 7632.8], [18217.2, 7649], [18188, 7649], [18186, 7646.5], [18183, 7646.5], [18181, 7650], [18176, 7651.5], [18172, 7655], [18165, 7657], [18156, 7656.5], [18148, 7654], [18141, 7651], [18120, 7650.5], [18114, 7646], [18110, 7644.6], [18083, 7644.6]]);
const SMALL: P[] = box4(18199.7, 18219.8, 7615, 7624.7);
const SPLASH: P[] = ccw([[18057, 7581], [18071, 7581], [18074, 7585], [18074, 7595], [18061, 7595], [18056, 7590]]);
const PLUNGE: P[] = box4(18080.3, 18088, 7582, 7595.5);
const KIDS: P[] = curve([[18094, 7578], [18100, 7576.5], [18112, 7577], [18123, 7577], [18125, 7583], [18124, 7594], [18119, 7596], [18110, 7594.5], [18100, 7596], [18094, 7593], [18093, 7585]], 3);
/** The island's round lawn of pines, and the paths among the pines south of the pool. */
const ISLAND: P = [18161, 7640];
const PATHS: P[][] = [[[18122, 7627], [18132, 7616], [18147, 7610], [18158, 7602], [18170, 7601], [18183, 7606], [18193, 7612]], [[18118, 7600], [18130, 7606], [18147, 7610]], [[18170, 7601], [18174, 7590], [18183, 7580], [18196, 7576]], [[18147, 7610], [18158, 7622], [18174, 7624]]];
const KIDCLUB: P = [18136, 7598];
/** The red and white tents of the children's club among the pines: centre and radius. */
const TENTS: [number, number, number][] = [[18141, 7585.7, 2.4], [18146, 7590.8, 2], [18149, 7583, 2.7], [18157, 7582.8, 2.6], [18162.3, 7594.5, 2.2], [18162.8, 7589.6, 2.2], [18171.5, 7583.5, 4.8], [18153.8, 7591, 1.7]];
const PLAY: P[] = [[18238.3, 7598.4], [18243, 7598.4], [18249, 7594], [18257, 7588.5], [18264.6, 7582], [18270, 7574.5], [18268, 7573.2], [18250, 7573.4], [18245, 7574.5], [18237.5, 7577], [18234.6, 7582], [18234.2, 7590], [18235.8, 7596]];
/** The show building: a red drum under a pale round roof. */
const DRUM: P = [18049.6, 7609.7];
const BAR: P = [18109.5, 7611.8];
/** The walks of the eastern gardens, each with its width. */
const WALKS: [P[], number][] = [
  [[[18184, 7706.5], [18200, 7708], [18216, 7706], [18223, 7700], [18229, 7697.5], [18272, 7698]], 3],
  [[[18231.5, 7697], [18231.8, 7574]], 2.4], [[[18225, 7649], [18287, 7649]], 2], [[[18225, 7625.6], [18261, 7625.4]], 2],
  [[[18250, 7697], [18250.5, 7678], [18254, 7668], [18258, 7660]], 1.4],
  [[[18253, 7698], [18262, 7690], [18262, 7678], [18257, 7662], [18254, 7652], [18255, 7641], [18261, 7629], [18264, 7622], [18259, 7615.6], [18252, 7607], [18242, 7603], [18232, 7602.5]], 2.6],
  [[[18259, 7660], [18268, 7646], [18276, 7635], [18281, 7622], [18283, 7606], [18283, 7596], [18281, 7588], [18275, 7579], [18274, 7573]], 2.4],
  [[[18264, 7622], [18272, 7614], [18281, 7607]], 2], [[[18234, 7599], [18253, 7596], [18260, 7590], [18268, 7583], [18274, 7577]], 2],
  [[[18222, 7671], [18225, 7674], [18231, 7674]], 2], [[[18222, 7660], [18225, 7671], [18225, 7590], [18222, 7573]], 1.2],
];
/** Young trees planted in lines along the walks and the fence. */
const SAPLINGS: P[][] = [[[18218, 7696], [18219, 7662]], [[18228.5, 7694], [18229, 7604]], [[18235, 7694], [18235, 7652]], [[18235, 7628], [18258, 7628]], [[18235, 7652], [18250, 7651.5]], [[18285, 7706], [18287.5, 7600]], [[18265, 7694], [18279, 7694]], [[18265, 7692], [18268, 7652]], [[18183, 7711], [18214, 7711]]];
/** Where the finder's crowns are roofs, water, slides or courts. */
const BARE: P[][] = [PODIUM, box4(18184, 18215, 7656, 7703), box4(17961, 18033, 7575, 7648), box4(17969, 18019, 7647, 7665), MAIN, SMALL, SPLASH, PLUNGE, KIDS, box4(18033, 18064, 7576, 7623), box4(18064, 18100, 7600, 7622), disc(...BAR, 9), box4(18036, 18078, 7626, 7656), PLAY, disc(18264.5, 7602.5, 9), box4(18196, 18226, 7572, 7612), disc(...KIDCLUB, 7), ...TENTS.map(([x, y, r]) => disc(x, y, r + 1)), box4(17975, 18045, 7694, 7745), box4(18040, 18180, 7695, 7712), box4(18228, 18258, 7698, 7715), box4(18262, 18284, 7652, 7696), box4(18176, 18226, 7612, 7656)];

/** A flat piece lying at height z on something else: a floor, water, a lawn on a roof. */
const slab = (s: Stage, p: P[], z: number, c: number, neon?: number, t = 0.08) => s.prism(ccw(p), z - 0.05, z + t, plain(c, c, { neon }));
/** The lamps under water: a lit coping round a pool, and its floor lit in strips that follow its shape, flecked like the water by day. */
function glow(s: Stage, p: P[], z: number) {
  for (const e of thick([...p, p[0]], 0.4, true)) s.prism(ccw(e), z - 0.3, z + 0.06, plain(0xf3ead8, 0xf3ead8, { neon: 0x52d0ee }));
  const ys = p.map(q => q[1]);
  for (let y = Math.min(...ys) + 0.5; y < Math.max(...ys); y++) {
    const cuts = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return a[1] > y !== b[1] > y ? [a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])] : []; }).sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const l = cuts[i + 1] - cuts[i] - 0.4; if (l < 0.4 || !s.on([cuts[i], y])) continue;
      s.box((cuts[i] + cuts[i + 1]) / 2, y, [1, 0], l, 1.02, z - 0.3, z + 0.02, plain(0x52c5da, 0x52c5da, { neon: 0x2a8cc4, airy: true }));
      for (let x = cuts[i] + 0.8; x < cuts[i + 1] - 0.8; x += 1.4) if (hash(Math.round(x * 5), Math.round(y * 3), 4509) < 0.16) s.box(x, y, [1, 0], 0.7, 0.2, z - 0.1, z + 0.04, plain(0xa6ecee, 0xa6ecee, { neon: 0x4ab4e0, airy: true }));
    }
  }
}
/** A piece of pitched roof through three or four corners [x, y, height], in folded sheet. */
function pitch(s: Stage, p: P3[], c: number) {
  for (const tri of p.length > 3 ? [[p[0], p[1], p[2]], [p[0], p[2], p[3]]] : [p]) {
    const [a, b, d] = tri, det = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]); if (Math.abs(det) < 0.5) continue;
    const px = ((b[2] - a[2]) * (d[1] - a[1]) - (d[2] - a[2]) * (b[1] - a[1])) / det, py = ((d[2] - a[2]) * (b[0] - a[0]) - (b[2] - a[2]) * (d[0] - a[0])) / det;
    s.prism(ccw(tri.map((q): P => [q[0], q[1]])), Math.min(a[2], b[2], d[2]) - 0.4, Math.max(a[2], b[2], d[2]), { roof: Roof.SEAM, wall: Wall.PLAIN, rc: c, wc: c, plane: [px, py, a[2] - px * a[0] - py * a[1]] });
  }
}
/** An orange lounger looking along u, and a red and white striped sunshade, folded or open. */
const bed = (s: Stage, q: P, u: P, z = s.heightAt(...q)) => { s.box(q[0], q[1], u, 1.9, 0.75, z, z + 0.4, plain(0x8a5a38, ORANGE)); s.box(q[0] - u[0] * 0.75, q[1] - u[1] * 0.75, u, 0.45, 0.75, z + 0.3, z + 0.8, plain(0x8a5a38, ORANGE)); };
function shade(s: Stage, [x, y]: P, open: boolean, z = s.heightAt(x, y)) {
  s.turn(x, y, [[z, 0.07], [z + 2.3, 0.07]], 0xe9e2d4);
  s.add({ k: "lathe", x, y, tex: Tex.PLAIN, c: FIN, gores: [0xe0502e, WHITE], seed: Math.round(x + y), prof: open ? [[z + 2, 1.5], [z + 2.2, 1.4], [z + 2.8, 0.1]] : [[z + 1, 0.22], [z + 1.3, 0.44], [z + 2.7, 0.06]] });
}
/** Loungers in pairs along a line by a pool, looking over to `side` (1: left of the line), a sunshade between each pair. */
function beds(s: Stage, l: P[], side: 1 | -1, step = 3, open = 0) {
  walk(l, step, step / 2, (x, y, dx, dy) => {
    if (!s.on([x, y])) return; const u: P = [-dy * side, dx * side], k = Math.round(x * 7 + y * 3);
    for (const e of [-0.6, 0.6]) bed(s, [x + dx * e, y + dy * e], u);
    shade(s, [x - u[0] * 0.9, y - u[1] * 0.9], hash(k, 11) < open);
    if (hash(k, 12) < 0.12) s.person(x + u[0] * 1.6, y + u[1] * 1.6, k);
  });
}

/** The hotel: five floors of balconies over the ground floor, red fins between the rooms, a slate roof round a well full of machines. */
function hotel(s: Stage, g: number) {
  const { prism, box, turn, plant, on } = s, base = g + 5, RISE = 3.2, eave = base + 5 * RISE + 0.2;
  prism(ccw(WALLS), base - 0.3, eave, { wall: Wall.SCHOOL, wc: CREAM, rc: 0xbdb8ae, floor: RISE });
  // the faces that look south: slabs, glass rails (lit at night in the rooms that are taken), fins
  for (const i of [0, 1, 2, 3, 4]) {
    const a = WALLS[i], b = WALLS[i + 1], u = unit(a, b), n: P = [u[1], -u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), bays = Math.max(1, Math.round(l / 4)), w = l / bays;
    const at = (t: number, o: number): P => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o];
    for (let f = 0; f < 5; f++) {
      const z = base + f * RISE;
      if (f) box(...at(l / 2, 0.55), u, l + 0.7, 1.1, z - 0.22, z + 0.14, plain(WHITE));
      for (let k = 0; k < bays; k++) {
        const lit = hash(i * 31 + k, f, 4501);
        box(...at((k + 0.5) * w, f ? 1.05 : 0.3), u, w - 0.12, 0.1, z + 0.1, z + 0.55, plain(0x9fbac2, 0xc9dde2, { airy: true, neon: lit < 0.62 ? [0xffb45a, 0xffc878, 0xf08a48][k % 3] : undefined }));
        box(...at(k * w + 0.4, f ? 1.14 : 0.4), u, 0.66, 0.3, z + 0.14, z + RISE - 0.3, plain(0xee5a30, 0xee5a30, { airy: true, neon: 0x8a2a18 }));
      }
    }
  }
  // the white frames that wrap round the fronts, and the stone piers beside them
  for (const [x, y] of [[18025.2, 7672.2], [18077.7, 7673.1], [18117, 7673.1], [18142, 7673.1], [18162, 7673.1]] as P[]) if (on([x, y])) box(x, y - 0.6, [1, 0], 1.1, 1.5, base, eave + 0.4, plain(WHITE, WHITE, { neon: 0xb8a888 }));
  box(18119, 7672.8, [1, 0], 2.6, 1, base, eave, plain(BEIGE));
  // the roof: the slopes from the eaves up to the well, which lies a metre under their crest
  EAVE.forEach((a, i) => { const j = (i + 1) % EAVE.length, z = eave + 0.3; pitch(s, [[...a, z], [...EAVE[j], z], [...WELL[j], z + 2.3], [...WELL[i], z + 2.3]], SLATE); });
  EAVE.forEach((a, i) => { const b = EAVE[(i + 1) % EAVE.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l + 0.5, 0.7, eave - 0.15, eave + 0.42, plain(WHITE, WHITE, { neon: u[0] > 0.3 ? 0xfff0d0 : undefined })); });
  prism(ccw(WELL), eave, eave + 1.2, { wc: 0x6a7076, rc: 0x686e75, roof: Roof.PLAIN });
  // the machines in the well, thick as they are seen from above: white housings, grey ducts, dark fans
  for (const [x0, x1, y0, y1] of [[17993, 18028, 7678.8, 7684], [18096, 18155, 7679, 7685.2]]) for (let x = x0; x < x1; x += 1.7) for (let y = y0 + 0.8; y < y1; y += 2.1) if (on([x, y])) { const k = hash(Math.round(x * 3), Math.round(y * 3), 4508); if (k < 0.8) box(x, y, [1, 0], 0.7 + k, 0.6 + k * 0.9, eave + 1.2, eave + 1.6 + k, plain([0x9aa0a6, 0xd5d8d8, 0x4b5258, 0xb9bec1][Math.floor(k * 5) % 4])); }
  for (const [x, y, u] of [[18034, 7678, [0.86, -0.5]], [18048, 7672.2, [1, 0]], [18058, 7672.2, [1, 0]], [18070, 7675, [0.86, 0.5]], [18085, 7681, [1, 0]]] as [number, number, P][]) box(x, y, u, 4.2, 2.6, eave + 1.2, eave + 2.8, plain(0xb9bec1, 0xd9dcdb));
  // the lift towers that stand out of the roof on the north side
  for (const [x0, x1, y0, y1, t] of [[18078.5, 18092, 7683.6, 7690, 3.6], [18029, 18036.4, 7682, 7688.4, 3.2]]) { prism(box4(x0, x1, y0, y1), base, eave + t, { wc: CREAM, rc: 0xc9c2b2 }); plant(box4(x0, x1, y0, y1), eave + t, 3, x1); }
  // the tower behind the bend: its rounded walls, the terrace with its green beds, the dark roof in facets
  prism(ccw(TOWER), g - 1, eave - 0.6, { wall: Wall.RIBBON, wc: CREAM, rc: 0x9a9c9c, floor: RISE });
  // the balconies stepping out of the eastern end, with their sunshades
  for (let f = 1; f < 5; f++) for (const y of [7676.5, 7682.5, 7688.5]) box(18163.2, y, [1, 0], 2.4, 3.6, base + f * RISE - 0.22, base + f * RISE + 0.14, plain(WHITE, 0xe6e1d6));
  for (const y of [7682.5, 7685.6]) turn(18163.8, y, [[base + 4 * RISE + 2.1, 0.9], [base + 4 * RISE + 2.6, 0.08]], ORANGE);
  prism(ccw(CAP), eave - 0.6, eave + 0.4, { wc: WHITE, rc: 0x626977, roof: Roof.HIP, slope: 0.34 });
  for (const [x, y] of [[18036.6, 7694.6], [18038.6, 7697.6], [18040.8, 7700.6]]) box(x, y, [0.6, 0.8], 2.4, 1.2, eave - 0.6, eave - 0.1, plain(0x6d5a48, 0x4f7a4a));
  turn(18048, 7694, [[eave + 2.4, 0.5], [eave + 3.4, 0.4]], 0xc3cacd);
}

/** The ground floor: its glazed front behind square columns, and on its roof the gallery's panels, the swim-up pools, lawns, the terrace before the bend. */
function podium(s: Stage, g: number) {
  const { prism, box, turn, rod, on, person, table, bush } = s, z = g + 5;
  prism(ccw(PODIUM), g - 1.2, z, { wc: BEIGE, rc: 0xd6cfc0, roof: Roof.PLAIN });
  for (let x = 18032; x < 18182; x += 7.6) {
    if (!on([x, 7656])) continue;
    box(x + 3.8, 7656.4, [1, 0], 6.6, 0.16, g + 0.2, g + 3.9, plain(0x3f5866, 0x3f5866, { neon: hash(Math.round(x), 4502) < 0.85 ? 0xffc46a : undefined }));
    for (const e of [1.9, 3.8, 5.7]) box(x + e, 7656.25, [1, 0], 0.16, 0.14, g + 0.2, g + 3.9, plain(0xd9dcdb));
    box(x, 7655.6, [1, 0], 0.9, 1.2, g, g + 4.3, plain(WHITE));
  }
  box(18108, 7655.6, [1, 0], 153, 1.9, g + 4.3, z + 0.12, plain(WHITE, 0xe2ded4, { neon: 0x9a7a50 }));
  // the gallery's roof of grey panels, a rail of glass along its edge
  slab(s, box4(18031.5, 18184, 7656.8, 7661.6), z + 0.1, 0xb9b5ac);
  for (let x = 18034; x < 18183; x += 4.1) slab(s, box4(x, x + 0.25, 7656.8, 7661.6), z + 0.2, 0x8f8b83);
  box(18108, 7661.8, [1, 0], 153, 0.14, z, z + 0.85, plain(0x9fbac2, WHITE, { airy: true }));
  // the pools of the swim-up rooms, a pale coping round each, small walls between neighbours
  for (const p of [box4(17975.4, 18024, 7663, 7670.4), box4(17975.4, 17983.6, 7670.4, 7695), box4(18079, 18164, 7662.6, 7670.8), box4(18164, 18175.6, 7662.6, 7700.4), box4(18152, 18164, 7694, 7700.4)]) slab(s, p, z + 0.12, 0x5cc9dc, 0x2b8fc4);
  for (const x of [17999, 18013, 18093, 18108, 18123, 18138, 18153]) box(x, x < 18050 ? 7666.6 : 7667, [0, 1], x < 18050 ? 7.4 : 8.2, 0.5, z, z + 0.45, plain(WHITE));
  for (let x = 17987; x < 18161; x += 3.4) if ((x < 18023 || x > 18080) && on([x, 7671])) bush(x, x < 18050 ? 7670.2 : 7670.9, 0.8 + hash(Math.round(x), 4503) * 0.5, Math.round(x), z);
  for (let x = 18083; x < 18162; x += 7.5) bed(s, [x, 7669.2], [0, -1], z);
  // the lawns at both ends
  slab(s, box4(17962.6, 17974.6, 7665, 7699.4), z + 0.1, 0x6fa542); slab(s, box4(18176.4, 18183.6, 7663, 7699.6), z + 0.1, 0x6fa542);
  for (let y = 7668; y < 7699; y += 3) { bush(17963.6, y, 1, y, z); bush(18182.6, y - 2, 0.8, y, z); }
  // the terrace before the bend: orange sunshades and tables over the pool
  for (let x = 18034; x < 18076; x += 5) for (const y of [7658.8, 7663]) if ((y < 7660 || (x > 18038 && x < 18068)) && on([x, y])) { turn(x + 2, y, [[z, 0.08], [z + 2.2, 0.08]], 0xe9e2d4); turn(x + 2, y, [[z + 2.1, 1.5], [z + 2.3, 1.4], [z + 2.8, 0.1]], ORANGE); table([x + 0.4, y], 0xf8f6f0, x, 0x8a5a38); box(x + 3.6, y, [1, 0], 0.6, 0.6, z, z + 0.9, plain(0x8a5a38)); if (hash(x, y, 4504) < 0.5) person(x + 1, y - 1, x); }
  // the open restaurant at the eastern end: white columns, glass set back, a pale roof of panels with its four openings
  { const t = g + 4.6, ROOF = box4(18184.6, 18214.6, 7659.5, 7702);
    prism(box4(18186, 18208, 7664, 7698), g - 0.5, t - 0.4, { wall: Wall.GLASS, wc: 0x9a8a74, rc: 0xc9bda6 });
    for (const x of [18185.4, 18191.2, 18197, 18202.8, 18208.6, 18213.8]) rod([x, 7660.2], g, [x, 7660.2], t, 0.24, WHITE);
    for (let x = 18188; x < 18208; x += 3.3) box(x, 7663.8, [1, 0], 3, 0.16, g + 0.2, g + 3.8, plain(0x6a5a46, 0x6a5a46, { neon: 0xffc070 }));
    for (let y = 7666; y < 7702; y += 5.9) rod([18213.8, y], g, [18213.8, y], t, 0.24, WHITE);
    prism(ROOF, t - 0.1, t + 0.45, { wc: WHITE, rc: 0xd3c8b2, roof: Roof.PLAIN, airy: true });
    for (let x = 18188.5; x < 18214; x += 4.2) slab(s, box4(x, x + 0.22, 7660, 7701.6), t + 0.5, 0xa99f8c);
    for (let y = 7664; y < 7701; y += 4.2) slab(s, box4(18185, 18214.2, y, y + 0.2), t + 0.52, 0xa99f8c);
    for (const [x0, x1, y0, y1] of [[18196.4, 18200.8, 7689, 7700], [18203.4, 18207.8, 7689, 7700], [18191, 18193.6, 7685, 7700.4], [18191, 18193.6, 7660.6, 7675], [18204, 18208.2, 7661, 7671]]) { slab(s, box4(x0, x1, y0, y1), t + 0.6, 0x3a3f45, 0xc88a4a); for (let y = y0 + 3.5; y < y1 - 1; y += 3.6) slab(s, box4(x0, x1, y, y + 0.35), t + 0.7, 0xc9bda6); slab(s, box4(x0, x0 + 0.6, y0, y1), t + 0.72, WHITE); }
    for (let x = 18187; x < 18214; x += 4.4) table([x, 7661.8], 0xf8f6f0, x, 0x8a5a38); }
}

/** The hall of congresses under its slate gable, the glazed roof of the indoor pool behind it, the four padel courts before it. */
function hall(s: Stage, g: number) {
  const { prism, box, rod, block, person, lamp, on, plant, table } = s, HALL = box4(17963.6, 18026.8, 7604, 7645.6), eave = g + 8, crest = g + 10.8, MID = 7624.7;
  prism(HALL, g - 1, eave, { wc: 0xefece4, rc: 0x8d949c });
  for (let x = 17966; x < 18026; x += 5) { if (!on([x, 7604])) continue; box(x, 7603.8, [1, 0], 0.7, 0.5, g, eave, plain(WHITE)); box(x + 2.5, 7603.9, [1, 0], 3, 0.2, g + 4.4, g + 6.6, plain(0x4b6070, 0x4b6070, { neon: 0xe8c080 })); }
  pitch(s, [[17963, 7603.3, eave], [18027.6, 7603.3, eave], [18027.6, MID, crest], [17963, MID, crest]], 0x6c7587);
  pitch(s, [[17963, MID, crest], [18027.6, MID, crest], [18027.6, 7646.4, eave], [17963, 7646.4, eave]], 0x6c7587);
  for (const y of [7603.3, 7646.4]) box(17995.3, y, [1, 0], 64.6, 0.5, eave - 0.3, eave + 0.1, plain(0xe9e6de));
  rod([17963, MID], crest + 0.1, [18027.6, MID], crest + 0.1, 0.2, 0xc3cacd);
  // the indoor pool's roof: dark glass under rows of white blades, in two fields
  prism(box4(17983.4, 18019, 7646, 7663.6), g - 0.5, g + 4.2, { wall: Wall.GLASS, wc: 0xbfc6c8, rc: 0x66707a });
  for (let x = 17984.2; x < 18019; x += 1.5) for (const [y0, y1] of [[7648.6, 7655.8], [7656.8, 7663.2]]) slab(s, box4(x, x + 0.5, y0, y1), g + 4.4, 0xe4e6e4, undefined, 0.2);
  box(18001.2, 7656.3, [1, 0], 35.6, 0.6, g + 4.2, g + 4.9, plain(WHITE));
  block(box4(17969, 17979.6, 7652.6, 7663.8), 3.6, 0xefece4, 0xe2ded2); plant(box4(17969, 17979.6, 7652.6, 7663.8), g + 3.6, 3, 17);
  // brown sunshades of the players' corner east of the courts
  for (const y of [7592.4, 7598]) { rod([18022.8, y], g, [18022.8, y], g + 2.4, 0.08, 0x6d4a34); s.turn(18022.8, y, [[g + 2.2, 1.5], [g + 2.4, 1.4], [g + 2.9, 0.1]], 0x9a6a44); table([18022.8, y - 1.4], 0xf8f6f0, y, 0x6d4a34); }
  // the covered way along the courts' northern side, its brown struts
  prism(box4(17964, 18021, 7600.4, 7603.2), g + 3.3, g + 3.7, { wc: WHITE, rc: 0xe2ded4, roof: Roof.PLAIN, airy: true });
  for (const x of [17964.6, 17979, 17993.3, 18007.8, 18020.4]) { box(x, 7601, [0, 1], 2.6, 0.7, g + 2.6, g + 3.3, plain(0x6d4a34)); rod([x, 7600.6], g, [x, 7600.6], g + 3.3, 0.18, 0x6d4a34); }
  // the courts: tall fences of wire and glass, nets, floodlamps, players
  for (const [i, x] of [17972, 17986.3, 18000.7, 18015.1].entries()) {
    const at = (a: number, b: number): P => [x + a, 7589.7 + b];
    for (const b of [-10, 10]) { for (let a = -5; a <= 5; a += 2.5) rod(at(a, b), g, at(a, b), g + 3.4, 0.07, 0x2f3c48); for (const h of [2.4, 3.4]) rod(at(-5, b), g + h, at(5, b), g + h, 0.045, 0x2f3c48); }
    for (const a of [-5, 5]) { for (const b of [-7, -3.5, 0, 3.5, 7]) rod(at(a, b), g, at(a, b), g + (Math.abs(b) > 5 ? 3.4 : 1.2), 0.06, 0x2f3c48); rod(at(a, -10), g + 1.2, at(a, 10), g + 1.2, 0.045, 0x2f3c48); }
    rod(at(-5, 0), g + 0.9, at(5, 0), g + 0.9, 0.07, WHITE);
    for (const a of [-5.4, 5.4]) lamp(at(a, 0), 6, false);
    if (i !== 2) for (const [a, b] of [[-2, -5], [2.5, 6], [1, -6.5]]) person(...at(a, b), 4510 + i * 7 + b);
  }
}

/** The square between the hall and the long pool: rows of timber pergolas, the bar under its two roof ponds, the little stage, the striped huts. */
function square(s: Stage, g: number) {
  const { prism, box, slats, table, rod, turn, on, person } = s;
  for (const [x0, x1, y0, y1] of [[18036, 18041.6, 7649.8, 7654.4], [18042.6, 18048, 7649.8, 7654.4], [18055, 18062, 7649.8, 7654.4], [18063.6, 18070.4, 7649.8, 7654.4], [18037, 18047.6, 7627.2, 7631.4], [18049, 18057, 7627.2, 7631.4], [18058.4, 18064.4, 7627.2, 7631.4], [18065, 18071, 7627.2, 7631.4], [18053.4, 18058, 7634, 7647.6], [18058.6, 18076, 7646.2, 7649], [18058.6, 18076, 7632.6, 7636]]) if (on([x0, y0])) { slats(box4(x0, x1, y0, y1), 3.2, PERGOLA, 0.9); if (x1 - x0 < 12) table([(x0 + x1) / 2, (y0 + y1) / 2], 0xf8f6f0, x0, 0x6d4a34); }
  // the bar: glass walls, a white flat roof that holds two shallow ponds
  prism(box4(18059.6, 18073.4, 7637.6, 7644.6), g - 0.3, g + 3.9, { wall: Wall.GLASS, wc: 0xc9bda6, rc: WHITE });
  prism(box4(18058.4, 18074.4, 7636.4, 7645.8), g + 3.9, g + 4.5, { wc: WHITE, rc: WHITE, roof: Roof.PLAIN, neon: 0xb89868 });
  for (const [x0, x1] of [[18059.4, 18065.4], [18067.6, 18073.6]]) slab(s, box4(x0, x1, 7637.4, 7644.8), g + 4.6, 0x57a8d8, 0x3a7ac0);
  slab(s, box4(18065.9, 18067.1, 7637.4, 7644.8), g + 4.6, 0x3a3f45);
  // the stage at the western end, red behind; tables before it
  box(18039.5, 7642, [1, 0], 9, 12, g - 0.2, g + 0.7, plain(0x6d5a48, 0xd9d4c8));
  box(18034.4, 7642, [0, 1], 12, 0.8, g, g + 3.6, plain(FIN, FIN, { neon: 0x8a2a50 }));
  box(18035.6, 7642, [0, 1], 7, 1.4, g + 0.7, g + 1.7, plain(0xb83a2a, FIN));
  for (const e of [-6, 6]) rod([18043.8, 7642 + e], g, [18043.8, 7642 + e], g + 5, 0.14, 0x3a3f45);
  for (let x = 18047; x < 18054; x += 3) for (let y = 7634.5; y < 7649; y += 3.2) table([x, y], 0xf8f6f0, x + y, 0x6d4a34);
  // the two yellow and white huts by the pool
  for (const x of [18081.5, 18097.5]) { box(x, 7652.4, [1, 0], 4, 3.2, g, g + 2.8, plain(0xf2cc3c)); for (let e = -1.5; e <= 1.5; e += 1) box(x + e, 7650.7, [1, 0], 0.34, 0.2, g, g + 2.8, plain(0xf8f4e4)); prism(box4(x - 2.3, x + 2.3, 7650.4, 7654.4), g + 2.8, g + 3.1, { wc: WHITE, rc: 0xf6dc6a, roof: Roof.HIP, slope: 0.25 }); }
  for (const [x, y] of [[18066, 7641], [18049, 7640], [18040, 7630]]) turn(x, y - 8, [[g, 0.1], [g + 3.6, 0.08], [g + 3.9, 0.3]], 0x4b5258);
  for (let k = 0; k < 14; k++) person(18046 + hash(k, 4511) * 28, 7627 + hash(k, 4512) * 8, 4520 + k);
}

/** The red show building, the terrace of chairs and café tables before it with its wavy red benches, the round bar under thatch. */
function show(s: Stage, g: number) {
  const { prism, box, turn, rod, person, on, bush, table } = s, [x, y] = DRUM, R = 10.8, round = (r: number, a: number): P => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  turn(x, y, [[g - 0.6, R], [g + 7.2, R]], 0xc23b2a);
  prism(disc(x, y, R - 0.3, 36), g + 6.8, g + 7.3, { wc: 0xc23b2a, rc: 0xbdbcba, roof: Roof.PLAIN });
  for (let k = 0; k < 48; k++) { const a = k * 0.1309, q = round(R, a), u: P = [-Math.sin(a), Math.cos(a)]; box(...q, u, 1.5, 0.45, g + 7, g + 7.9, plain(0xd2452f, 0xe8e2d6)); if (k % 3 === 0 && Math.sin(a) < 0.35) box(...round(R + 0.35, a), u, 0.5, 0.7, g, g + 7.6, plain(0xd9503a, 0xd9503a, { neon: 0xa02c60 })); }
  // its open stage towards the terrace, lit at night
  for (let a = -0.95; a <= 0.1; a += 0.13) box(...round(R + 0.12, a), [-Math.sin(a), Math.cos(a)], 1.5, 0.3, g, g + 4.6, plain(0x2b2830, 0x2b2830, { neon: hash(Math.round(a * 50), 4531) < 0.6 ? 0x8a3ac0 : 0x2f6ac0 }));
  box(x - 2.1, y, [0, 1], 20.6, 1.8, g + 7.3, g + 7.42, plain(0x55575c)); box(x, y + 0.8, [0, 1], 24, 0.5, g + 7.6, g + 8, plain(WHITE)); box(x - 2.2, y + 8.6, [1, 0], 0.8, 1.6, g + 7.4, g + 8.2, plain(0xd9dcdb));
  for (let a = 1.9; a < 3.8; a += 0.11) { const q = round(R + 2, a); box(...q, [Math.cos(a), Math.sin(a)], 2.6, 1, g - 0.2, g + 0.3 + (a - 1.9) * 1.5, plain(0xd9d4c8)); }
  // the chairs turned to the stage, in rows
  for (let cx = 18065.5; cx < 18078; cx += 2.6) for (let cy = 7601.5; cy < 7621; cy += 1.6) if (on([cx, cy])) { box(cx, cy, [1, 0], 0.6, 0.6, g, g + 0.55, plain(0x8a8d92, 0xf2efe8)); box(cx + 0.35, cy, [1, 0], 0.14, 0.6, g + 0.5, g + 1, plain(0x8a8d92)); if (hash(Math.round(cx * 3), Math.round(cy * 3), 4532) < 0.07) person(cx - 0.5, cy, Math.round(cx + cy)); }
  // café tables, and the wavy red-edged benches with their green beds along both long sides
  for (let cx = 18081; cx < 18099; cx += 3.7) for (let cy = 7603; cy < 7620; cy += 3.6) if (on([cx, cy]) && Math.hypot(cx - BAR[0], cy - BAR[1]) > 10) { turn(cx, cy, [[g, 0.1], [g + 0.75, 0.1], [g + 0.8, 0.6], [g + 0.85, 0.6]], 0xf4f1ea); for (const e of [-1, 1]) box(cx + e, cy + (hash(cx, cy, 4533) - 0.5), [1, 0], 0.55, 0.55, g, g + 0.75, plain(0x9a9ea4)); if (hash(cx, cy, 4534) < 0.18) person(cx, cy + 0.9, Math.round(cx * cy)); }
  for (const [base, side] of [[7622.4, 1], [7599.4, -1]]) for (let cx = 18067; cx < 18101; cx += 0.9) {
    if (!on([cx, base])) continue;
    const cy = base + Math.sin(cx / 2.6) * 1.1, slope = Math.cos(cx / 2.6) * 0.42, u = unit([0, 0], [1, slope]);
    box(cx, cy - side * 0.7, u, 1.1, 0.55, g, g + 0.8, plain(0xe0685a, 0xf0ece2)); box(cx, cy + side * 0.2, u, 1.1, 1.2, g, g + 0.5, plain(0xf0ece2, 0x57853f));
    if (hash(Math.round(cx * 9), side, 4535) < 0.22) bush(cx, cy + side * 0.3, 0.8, Math.round(cx * 5), g + 0.4);
  }
  // the round bar: posts, a thatched eave, a white ring of roof with a dark pool of glass in its middle
  { const [bx, by] = BAR, ring = (r: number, k: number): P => [bx + Math.cos(k * 0.3142) * r, by + Math.sin(k * 0.3142) * r];
    turn(bx, by, [[g, 2.6], [g + 1.1, 2.6], [g + 1.2, 2.9]], TIMBER);
    for (let k = 0; k < 20; k += 2) { rod(ring(6.8, k), g, ring(6.8, k), g + 3.5, 0.18, 0x8a6242); table(ring(5, k + 1), 0xf8f6f0, k, 0x6d4a34); }
    for (let k = 0; k < 20; k++) prism(ccw([ring(8.2, k), ring(8.2, k + 1), ring(4.2, k + 1), ring(4.2, k)]), g + 3.5, g + 4.2, { wc: 0xbf9f6a, rc: 0xf2ede3, roof: Roof.PLAIN, neon: undefined });
    for (let k = 0; k < 60; k++) { const a = k * 0.10472; box(bx + Math.cos(a) * 8.35, by + Math.sin(a) * 8.35, [-Math.sin(a), Math.cos(a)], 0.95, 0.55, g + 3 + hash(k, 4536) * 0.35, g + 3.9, plain(0xc4a46c, 0xd4b67c, { neon: k % 3 === 0 ? 0xffb860 : undefined })); }
    prism(disc(bx, by, 4.2, 20), g + 3.6, g + 3.9, { wc: 0x6d5a48, rc: 0x2d4f72, roof: Roof.PLAIN, neon: 0x2a5a98 }); }
}

/** The slide tower for grown-ups: a steel frame with a white lid, thick blue and white pipes, the orange and salmon coils, the racer in rainbow lanes. */
function slides(s: Stage, g: number) {
  const { box, rod, coil, on } = s, { flume } = parkKit(s), STEEL = 0xd5d9dc;
  if (!on([18045, 7586])) return;
  for (const x of [18043, 18047]) for (const y of [7582, 7586, 7590.4]) rod([x, y], g, [x, y], g + 13.4, 0.22, STEEL);
  for (const h of [3.8, 7.6, 11]) { box(18045, 7586.2, [1, 0], 4.6, 9, g + h, g + h + 0.28, plain(0x8d949a, 0xd9dcdb, { airy: true })); for (const x of [18042.8, 18047.2]) rod([x, 7582], g + h + 1.1, [x, 7590.4], g + h + 1.1, 0.07, STEEL); for (const y of [7582, 7590.4]) rod([18043, y], g + h - 3.6, [18047, y], g + h, 0.09, STEEL); }
  box(18045, 7586.2, [1, 0], 4.8, 9.4, g + 13.4, g + 13.8, plain(WHITE, WHITE));
  flume([[18043, 7589.6, 11.2], [18038.5, 7591.6, 10], [18035, 7588, 8.6], [18035.4, 7582, 6.6], [18040.5, 7578.8, 4.8], [18048, 7579, 3.2], [18054.5, 7580.6, 1.8], [18060, 7583, 0.4]], 1.9, [0x2f6fc4, WHITE], { tube: true, each: 3 });
  flume([[18046, 7590, 11.2], ...coil([18049.8, 7593], 2.7, 190, -1.5, 9.6, 4.4), [18055, 7590, 2.6], [18062, 7590.6, 0.4]], 1.5, [0x2f86d0, 0x58aee8], { tube: true, each: 5 });
  flume([[18047, 7589, 11.2], [18053, 7591.5, 9.6], ...coil([18057.5, 7593], 2.7, 180, -1.3, 8.6, 4), [18058.5, 7588.5, 2], [18065, 7587.5, 0.4]], 1.4, [0xf08a2c], { tube: true });
  flume([[18047, 7583, 8], [18052, 7582.6, 6.6], ...coil([18058.6, 7583.8], 2.9, 160, 1.2, 5.6, 2), [18065, 7583, 0.4]], 1.4, [0xeda889, WHITE], { tube: true, each: 6 });
  for (const [i, c] of [0xd23b2e, 0xf2c230, 0x3f9a4f, 0x2f86d0].entries()) flume([[18047, 7584 + i * 0.95, 7.8], [18050.5, 7584 + i * 0.95, 5], [18053, 7584 + i * 0.95, 3.8], [18059, 7584 + i * 0.95, 0.5]], 0.9, [c], { water: false, smooth: 4 });
  flume([[18043, 7582, 7.8], [18038, 7584, 6], [18038.6, 7589, 4.4], [18043, 7593.5, 3], [18050, 7596.5, 2], [18060, 7594, 0.4]], 1.3, [WHITE, 0x2f6fc4], { tube: true, each: 2.5 });
}

/** The little ones' water fort: red and white towers under striped mushrooms, the tipping bucket, yellow and blue flumes, sprays. */
function fort(s: Stage, g: number) {
  const { box, rod, turn, add, coil, on, person, fountain } = s, { flume } = parkKit(s);
  if (!on([18108, 7588])) return;
  for (const [x, y, h] of [[18108.4, 7589.4, 3], [18106, 7584, 2.4], [18112.6, 7586, 2.6]]) {
    box(x, y, [1, 0], 3.6, 3.6, g + h - 0.3, g + h, plain(0xc8302a, 0xf0c33c));
    for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) rod([x + a, y + b], g, [x + a, y + b], g + h + 1.6, 0.16, a > 0 === b > 0 ? 0xc8302a : WHITE);
    for (const e of [-1.7, 1.7]) box(x, y + e, [1, 0], 3.4, 0.14, g + h, g + h + 0.9, plain(0xc8302a, WHITE, { airy: true }));
  }
  for (const [x, y, z, r] of [[18108.4, 7589.4, 5.6, 2.3], [18106, 7584, 4.6, 2.2]]) { rod([x, y], g, [x, y], g + z, 0.2, WHITE); add({ k: "lathe", x, y, tex: Tex.PLAIN, c: 0xd23b2e, gores: [0xd23b2e, 0xd23b2e, WHITE], seed: 3, prof: [[g + z - 0.3, r], [g + z + 0.5, r * 0.85], [g + z + 1.2, r * 0.3], [g + z + 1.3, 0.1]] }); }
  for (const a of [-1, 1]) rod([18111.6 + a, 7592.6], g, [18111.6 + a * 0.6, 7592.6], g + 8.2, 0.18, WHITE);
  for (const h of [3, 5.4, 7]) rod([18110.6, 7592.6], g + h, [18112.6, 7592.6], g + h, 0.12, 0x2f8fc0);
  turn(18111.6, 7592.6, [[g + 7, 0.5], [g + 8.6, 1.4], [g + 9.6, 0.7], [g + 10.2, 0.12]], 0x2f9ac8);
  flume([[18111, 7589, 5], ...coil([18115.4, 7589.6], 2.9, 180, 1.4, 4.6, 1.2), [18119.5, 7585, 0.3]], 1.4, [0xf2c230, 0xf2c230, WHITE], { each: 1.6, post: 4 });
  flume([[18108.6, 7588, 3], [18110, 7583, 1.4], [18112, 7579.8, 0.3]], 1.3, [0xf2c230]);
  flume([[18106.6, 7589, 3.2], [18101, 7593.4, 2.8], [18097.6, 7590, 2], [18100.6, 7587, 1.4], [18100, 7582, 0.3]], 1, [0x2f6fc4, WHITE], { tube: true, each: 1.4, post: 4 });
  flume([[18105, 7583.4, 2.4], [18101.6, 7580.6, 1], [18098, 7580, 0.3]], 1, [0x2f86d0]);
  for (const [x, y] of [[18120.6, 7580], [18097, 7585], [18120, 7593], [18103.4, 7579]]) fountain([x, y], 1.2);
  turn(18121.4, 7589, [[g, 0.14], [g + 2.6, 0.14]], 0xd23b2e); turn(18121.4, 7589, [[g + 2.4, 0.9], [g + 2.9, 0.3]], 0xf2c230);
  for (let k = 0; k < 14; k++) person(18095 + hash(k, 4541) * 28, 7578 + hash(k, 4542) * 16, 4540 + k);
}

/** Among the pines: the striped tents of the children's club and its bright playground. */
function club(s: Stage, g: number) {
  const { turn, add, on, playground, rail, person } = s;
  for (const [x, y, r] of TENTS) {
    if (!on([x, y])) continue;
    turn(x, y, [[g - 0.2, r * 0.86], [g + 2.5, r * 0.86]], 0xe4d3ae);
    add({ k: "lathe", x, y, tex: Tex.PLAIN, c: 0xc8302a, gores: [0xc8302a, WHITE], seed: Math.round(x), prof: [[g + 2.3, r * 1.12], [g + 2.6, r * 1.08], [g + 2.6 + r * 0.7, r * 0.3], [g + 2.8 + r, 0.08]] });
    turn(x, y, [[g + 2.8 + r, 0.14], [g + 3.5 + r, 0.1]], 0xc8302a);
  }
  playground(KIDCLUB, 5.5, 4551);
  rail([...arc(KIDCLUB, 7, 0, 360, 20)], 0xc8302a, 0.07);
  for (let k = 0; k < 6; k++) person(KIDCLUB[0] + (hash(k, 4552) - 0.5) * 9, KIDCLUB[1] + (hash(k, 4553) - 0.5) * 9, 4550 + k);
}

/** The south-eastern corner and the gardens: the tan-roofed snack house behind its timber pergolas, the playground, the amphitheatre, the white shed. */
function gardens(s: Stage, g: number) {
  const { prism, box, turn, rod, slats, table, block, on, seats, rail, person, lamp, tree, hedge, bush } = s;
  // the house and its pergolas
  { const HOUSE = box4(18199.6, 18218.6, 7580.4, 7595);
    prism(HOUSE, g - 0.8, g + 3.6, { wall: Wall.GLASS, wc: 0xd3bf9c, rc: 0xbfa680 });
    prism(box4(18199.4, 18218.8, 7580.2, 7595.2), g + 3.6, g + 4, { wc: TIMBER, rc: 0xc2a882, roof: Roof.HIP, slope: 0.34 });
    for (const [x0, x1, y0, y1] of [[18196, 18217, 7599.4, 7609.4], [18217.6, 18224.6, 7597, 7608.6], [18219.6, 18224.6, 7580.6, 7595]]) {
      if (!on([x0, y0])) continue; const flat = x0 < 18219;
      if (flat) for (let x = x0 + 0.5; x < x1 - 2; x += 3.5) for (let y = y0 + 0.6; y < y1 - 2; y += 3) { slab(s, box4(x, x + 2.6, y, y + 1.9), g + 3.3, x > 18213 ? 0xbfa680 : 0xece6d8, 0x9a7444); table([x + 1.3, y + 0.9], 0xf8f6f0, x, 0x6d4a34); }
      slats(box4(x0, x1, y0, y1), 3.4, TIMBER, flat ? 3.5 : 1.2);
      if (flat) for (let y = y0; y <= y1; y += 3.33) box((x0 + x1) / 2, y, [1, 0], x1 - x0, 0.3, g + 3.3, g + 3.7, plain(TIMBER, TIMBER, { airy: true }));
    }
    block(box4(18212, 18223.6, 7573.8, 7579.2), 2.6, 0xe9e6de, 0xd9d9d4); box(18203, 7577.4, [1, 0], 5, 3, g, g + 2.2, plain(0x8d949a, 0xbfc3c4)); }
  // the hut with a tan lid by the pools, the little round planter, benches
  block(box4(18225.2, 18229.6, 7632.4, 7638), 2.6, 0xd9cbb0, 0xc9b08a); box(18227.4, 7635.2, [1, 0], 5.4, 6.4, g + 2.6, g + 2.95, plain(TIMBER, 0xcdb48c));
  turn(18250, 7602.6, [[g, 2.2], [g + 0.5, 2.1]], 0xb59a76); turn(18250, 7602.6, [[g + 0.5, 1.5], [g + 1.1, 0.8]], 0x5a7a3e);
  // the amphitheatre: white tiers round a lawn
  seats([18264.5, 7602.5], 6.4, 10.4, -68, 106, 3, 0xe4e0d6, 0.45);
  // the playground: two blue and white towers joined by a bridge, yellow and blue slides, a frame of orange bars, a green fence
  for (const [x, y, h, c] of [[18251.4, 7583.8, 3.4, 0x2f6fc4], [18256.8, 7581, 2.4, WHITE]]) { if (!on([x, y])) continue; box(x, y, [0.85, -0.53], 2.6, 2.6, g + h - 0.3, g + h, plain(c, 0x8fc0dc)); for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]]) rod([x + a, y + b], g, [x + a, y + b], g + h + 2.2, 0.14, WHITE); turn(x, y, [[g + h + 2.2, 2], [g + h + 3.8, 0.12]], 0x2f86d0); }
  if (on([18252, 7583])) { rod([18251.4, 7583.8], g + 2.8, [18256.8, 7581], g + 2.4, 0.5, 0xe9ebea); s.slide([[18251.4, 7582.6, 3.2], [18249, 7580, 1.6], [18246.6, 7579.4, 0.3]], 0xf2c230, 1.1); s.slide([[18256.8, 7582.2, 2.2], [18259.6, 7584.6, 0.8], [18261, 7585.6, 0.2]], 0x2f86d0, 1); s.slide([[18252.6, 7585, 3.2], [18253.4, 7589, 0.3]], 0xf4f4f0, 0.9); }
  for (const e of [-2, 2]) { rod([18241 + e, 7594.8], g, [18242.6 + e, 7589.4], g + 2.6, 0.12, ORANGE); rod([18244.2 + e, 7594], g, [18242.6 + e, 7589.4], g + 2.6, 0.12, ORANGE); }
  rod([18240.6, 7589.4], g + 2.6, [18244.6, 7589.4], g + 2.6, 0.14, ORANGE);
  for (const [x, y] of [[18240, 7581], [18243, 7586], [18261, 7579], [18247, 7576]]) { if (!on([x, y])) continue; turn(x, y, [[g, 0.14], [g + 0.5, 0.5], [g + 0.9, 0.3]], [0xd23b2e, 0x2f86d0, 0xf2c230][x % 3]); }
  rail([...PLAY, PLAY[0]], 0x4f7a4a, 0.06);
  for (let k = 0; k < 9; k++) person(18238 + hash(k, 4561) * 26, 7575 + hash(k, 4562) * 18, 4560 + k);
  // the white shed with its ridged roof on the northern edge
  { const t = g + 3; prism(box4(18231.4, 18254.4, 7700.6, 7709.4), g - 0.6, t, { wc: 0xe9e9e4, rc: WHITE });
    pitch(s, [[18231, 7700.2, t], [18254.8, 7700.2, t], [18254.8, 7705, t + 1.3], [18231, 7705, t + 1.3]], 0xf4f4f0); pitch(s, [[18231, 7705, t + 1.3], [18254.8, 7705, t + 1.3], [18254.8, 7709.8, t], [18231, 7709.8, t]], 0xf4f4f0); }
  box(18282, 7691, [0.25, -0.97], 11, 3, g - 0.2, g + 1.2, plain(0x3a4048, 0x2f3a4c));
  // saplings on their stakes, lamps along the walks, shrubs in the eye of the walks
  for (const l of SAPLINGS) walk(l, 5.2, 1, (x, y) => tree([x, y], 0.65 + hash(Math.round(x + y), 4563) * 0.25, "leaf", Math.round(x * y), 3));
  // the big umbrella pines between the amphitheatre and the playground, and by the pools' gate
  for (const [x, y, r] of [[18262.4, 7597.6, 3.4], [18259.5, 7601, 2.2], [18186, 7601, 3]]) tree([x, y], r, "pine", x, 9);
  for (const [l] of WALKS) walk(l, 9, 4, (x, y, dx, dy) => lamp([x - dy * 1.6, y + dx * 1.6], 2.6));
  for (let k = 0; k < 40; k++) { const x = 18253.5 + hash(k, 4564) * 6, y = 7668 + hash(k, 4565) * 22; if (inside([[18253, 7692], [18260, 7680], [18257, 7665], [18253, 7672]], x, y)) bush(x, y, 1, k); }
  hedge([[18186, 7710], [18214, 7709.6]], 0.6, 1, 4566); hedge([[18227, 7696], [18227, 7640]], 0.5, 0.9, 4567);
  for (const [x, y] of [[18240, 7614], [18268, 7665], [18277, 7690], [18272, 7598], [18229, 7710], [18234, 7652], [18241, 7628]]) if (on([x, y])) person(x, y, x + y);
}
/** The entrance from the north: the drop-shaped porch on its columns, the glazed lobby under it, the cars, the service road behind the hotel. */
function entrance(s: Stage, g: number) {
  const { prism, box, rod, hedge, car, coach, on, person, lamp, flags } = s;
  if (on([18028, 7708])) {
    prism(box4(18022, 18036.4, 7694, 7708), g - 0.6, g + 5.4, { wall: Wall.GLASS, wc: 0xbfb3a0, rc: 0xcfc8ba });
    for (const [x, y] of [[18019.5, 7708.6], [18026.5, 7717.4], [18040, 7707], [18030, 7712]]) rod([x, y], g, [x, y], g + 6, 0.35, WHITE);
    prism(ccw(PORCH), g + 5.8, g + 6.4, { wc: WHITE, rc: WHITE, roof: Roof.PLAIN, neon: 0xffdca0 });
    const [mx, my] = [18029.5, 7707.5];
    prism(ccw(PORCH.map(([x, y]): P => [mx + (x - mx) * 0.86, my + (y - my) * 0.86])), g + 6.4, g + 6.6, { wc: 0x4b5260, rc: 0x5f6775, roof: Roof.HIP, slope: 0.16 });
  }
  for (const [x, y, k] of [[17985.6, 7733.6, 1], [17990.8, 7730.4, 2], [17995.2, 7727.2, 3], [17999.8, 7724.2, 4]]) car(x, y, [0.55, 0.83], 4570 + k);
  car(17958.4, 7592, [0, 1], 4576); car(17959.2, 7585, [0.2, 1], 4577); car(17960.4, 7580.6, [0.5, 0.86], 4578);
  car(18003.6, 7740, [-0.83, 0.55], 4579); car(18033, 7716, [0.83, -0.55], 4580); car(18007.6, 7735.4, [0.55, 0.83], 4583);
  coach(18100, 7708, [1, 0], 8, 0xeeeeea);
  hedge([[17977, 7718.6], [17999, 7718.4]], 0.7, 1, 4581); hedge([[17976, 7721], [17985, 7730.6]], 0.7, 1, 4582);
  flags([[18006, 7716], [18012, 7713]], 3);
  for (const [x, y] of [[17970, 7711.6], [17990, 7712], [18004, 7714], [18018, 7729], [18008, 7744], [18033, 7720]]) lamp([x, y], 5);
  for (let x = 18046; x < 18180; x += 17) { lamp([x, 7710.8], 4.2); box(x + 6, 7701.6, [1, 0], 3, 1.4, g, g + 1.6, plain(0xbfc3c4)); }
  for (const [x, y] of [[18024, 7712], [18026, 7713], [18031, 7716]]) if (on([x, y])) person(x, y, x);
}

export const perge: Resort = {
  name: "perge", zone: ZONES.perge,
  decks: [{ p: ZONES.perge, z: DECK, out: 4 }],
  pools: [{ p: MAIN, rim: 0.6 }, { p: SMALL, rim: 0.6 }, { p: SPLASH, rim: 0.6 }, { p: PLUNGE, rim: 0.6 }, { p: KIDS, c: C.AZURE, rim: 0.8 }, { p: box4(18117.6, 18125.6, 7598, 7601.4), c: C.AZURE, rim: 0.5 }],
  edges: [
    { l: [[18041, 7715], [18062, 7713.4], [18227, 7713.2]], kind: "wall", h: 2.2, c: 0xe4e0d6 },
    { l: [[18228, 7714], [18283, 7711.6], [18287.5, 7600], [18290, 7590], [18276, 7573]], kind: "fence", h: 2 },
    { l: [[17962.4, 7573.4], [18106, 7577.6], [18196, 7575], [18276, 7573]], kind: "wall", h: 1.3, c: 0xe4e0d6 },
    { l: [[17961.4, 7598], [17961.4, 7698]], kind: "fence", h: 1.8 },
  ],
  tree: (x, y, r, k) => (BARE.some(p => inside(p, x, y)) || (x > 18226 && y < 7582) ? null : x > 18228 ? (r > 3 ? "pine" : "leaf") : x > 18100 && y < 7658 ? "pine" : y > 7710 || x < 17962 ? (k < 0.6 ? "pine" : "leaf") : y < 7656 ? "pine" : null),

  ground({ paint, way, ring }) {
    paint(ZONES.perge, C.LAWN);
    // ---- the west road, the entrance's forecourt and drive, the car park, the service road behind the hotel
    paint(box4(17956, 17963, 7570, 7716), C.TARMAC);
    paint([[17961, 7699], [18040, 7699], [18046, 7708], [18062, 7712], [18041, 7745], [17985, 7745], [17961, 7716]], C.CONCRETE);
    way([[17956, 7713.4], [17990, 7713.6], [18006, 7712], [18014, 7717], [18017, 7724], [18011, 7733], [18000, 7743]], 6.5, C.PAVERS);
    way([[18001, 7744], [18020, 7729], [18042, 7711], [18060, 7707]], 5, C.PAVERS);
    paint([[17982.4, 7733], [17995, 7748], [18006, 7726], [18001, 7719.4]], C.PLAZA);
    for (let k = 0; k < 6; k++) { const x = 17983.4 + k * 3.7, y = 7735 - k * 2.45; way([[x, y], [x + 2.8, y + 4.2]], 0.2, C.LINE); }
    paint([[17975.4, 7719.4], [18000, 7719.2], [17985.4, 7731]], C.BARK);
    paint(box4(18046, 18182, 7701, 7712.4), C.TARMAC); paint(box4(18182, 18228, 7702, 7712.4), C.LAWN);
    // ---- paving round the pools and the buildings, the walks among the pines, the island
    paint(box4(17963, 18027, 7577, 7665), C.PLAZA); paint(box4(17963.6, 17968.4, 7646, 7664), C.LAWN); paint(box4(18019.6, 18027, 7648, 7664), C.LAWN);
    paint([[18027, 7572], [18094, 7576], [18128, 7578], [18128, 7600], [18118, 7627], [18120, 7656.5], [18027, 7656.5]], C.PLAZA);
    paint([[18078, 7624], [18124, 7624], [18150, 7633], [18176, 7622], [18196, 7610], [18224.6, 7610], [18224.6, 7656.5], [18078, 7656.5]], C.PLAZA);
    paint([[18124, 7651], [18142, 7652.5], [18158, 7658], [18124, 7656]], C.LAWN); paint(box4(18083.5, 18112, 7652.6, 7656), C.LAWN); paint(box4(18180, 18222, 7652.6, 7656.5), C.LAWN);
    for (const l of PATHS) way(l, 2.6, C.KORDON);
    paint(disc(...ISLAND, 12.5, 30), C.PLAZA); paint(disc(...ISLAND, 7.5, 24), C.LAWN); ring(disc(...ISLAND, 3.4, 14), 1, C.KORDON);
    paint(disc(...KIDCLUB, 7, 24), C.AMBER); paint(disc(KIDCLUB[0] - 2, KIDCLUB[1] + 1, 3, 14), C.HARD); paint(disc(KIDCLUB[0] + 3, KIDCLUB[1] - 2, 2.6, 14), C.ROSE);
    // strips of lawn about the square and the show building
    for (const p of [box4(18036, 18048.6, 7622.6, 7626), box4(18051, 18076, 7622.6, 7626), box4(18031.8, 18036, 7604, 7626), box4(18036, 18046, 7655, 7656.4), box4(18050, 18072, 7655, 7656.4), box4(18033, 18055, 7596.5, 7598.6)]) paint(p, C.LAWN);
    for (const x of [18081, 18088, 18095]) way([[x, 7601], [x, 7621]], 0.35, C.ROSE);
    // ---- the courts, blue with white lines
    for (const x of [17972, 17986.3, 18000.7, 18015.1]) {
      paint(box4(x - 5, x + 5, 7579.7, 7599.7), C.COBALT);
      ring([[x - 4.6, 7580.1], [x + 4.6, 7580.1], [x + 4.6, 7599.3], [x - 4.6, 7599.3]], 0.22, C.LINE);
      for (const e of [-6.6, 6.6]) way([[x - 4.6, 7589.7 + e], [x + 4.6, 7589.7 + e]], 0.22, C.LINE);
      way([[x, 7583], [x, 7596.4]], 0.22, C.LINE);
    }
    paint(box4(17963.4, 18021, 7572.6, 7577.6), C.LAWN);
    // ---- the eastern gardens: the walks, the bare yard by the river, the playground's bright floor
    paint([[18262, 7696], [18263, 7660], [18269, 7651], [18287, 7651], [18285, 7710], [18262, 7710]], C.LOOSE);
    paint([[18272, 7646], [18287.6, 7646], [18287, 7590], [18276, 7574], [18276, 7584], [18285, 7597], [18284, 7620]], C.LOOSE);
    paint(box4(18255, 18285, 7699.6, 7712), C.LOOSE);
    for (const [l, w] of WALKS) way(l, w, C.KORDON);
    paint(curve([[18251.6, 7671], [18254.6, 7680], [18259.6, 7686], [18260.4, 7676], [18257, 7668], [18253, 7664]], 4), C.BARK);
    paint([[18227, 7600], [18240, 7606], [18252, 7610], [18258, 7600], [18250, 7596], [18234, 7600]], C.KORDON);
    paint(disc(18264.5, 7602.5, 6.6, 20), C.LAWN);
    paint(box4(18195, 18224.8, 7573, 7611), C.PAVERS);
    ring(PLAY, 1.6, C.KORDON); paint(PLAY, C.OCHRE);
    for (const [x, y, r] of [[18240.5, 7593.5, 4], [18239, 7581, 3.4], [18247, 7590, 3], [18262, 7577, 3.6], [18249, 7575.5, 2.6]]) paint(disc(x, y, r, 16), C.AMBER, o => o === C.OCHRE);
    paint(curve([[18246, 7586], [18251, 7589], [18259, 7585], [18262, 7580], [18257, 7576], [18249, 7579]], 4), C.COBALT); paint(disc(18263.6, 7574.8, 2.2, 14), C.COBALT);
  },

  shapes(s) {
    const { prism, box, rod, turn, heightAt, on, person, crowd, lamp } = s, g = heightAt(18100, 7640);
    // the lamps of the pool decks first: a lamp is not stood up where something already is
    for (const [x, y] of [[18083, 7652], [18098, 7653], [18112, 7652], [18128, 7655], [18180, 7655], [18200, 7655], [18222, 7655], [18222, 7627], [18222, 7612], [18196, 7610], [18184, 7622], [18196, 7626], [18172, 7626], [18150, 7636], [18162, 7645], [18132, 7633], [18120, 7626], [18105, 7625], [18090, 7626], [18078, 7626], [18078, 7640], [18062, 7599], [18048, 7626], [18033, 7627], [18033, 7600], [18046, 7651], [18064, 7651], [18066, 7625], [18084, 7612], [18096, 7606], [18078, 7596.5], [18092, 7598], [18112, 7598], [18126, 7599], [18140, 7610], [18150, 7598], [18156, 7620], [18174, 7597], [18134, 7622], [18178, 7582], [18142, 7578], [18055, 7577]]) lamp([x, y], 3.6);
    for (const p of [MAIN, SMALL, SPLASH, PLUNGE, KIDS]) glow(s, p, g);
    podium(s, g); hotel(s, g); entrance(s, g); hall(s, g); square(s, g); show(s, g); slides(s, g); fort(s, g); club(s, g); gardens(s, g);
    // ---- the footbridge over the road to Trendy Lara, its steel trusses, and the covered walk that goes on from it beside the hall
    for (let y = 7573; y < 7590; y += 3.4) { for (const x of [18027.6, 18031.4]) { rod([x, y], g + 4.6, [x, y + 3.4], g + 7, 0.1, 0x8d949a); rod([x, y + 3.4], g + 4.6, [x, y + 3.4], g + 7, 0.1, 0x8d949a); rod([x, y], g + 7, [x, y + 3.4], g + 7, 0.12, 0x8d949a); } }
    box(18029.5, 7581.4, [0, 1], 17, 4, g + 4.2, g + 4.7, plain(0x9aa0a4, 0xd9d4c8));
    for (const y of [7574, 7589]) box(18029.5, y, [1, 0], 3.4, 1, g, g + 4.2, plain(0xbfc3c4));
    prism(box4(18027.6, 18031.4, 7590, 7656), g + 3.5, g + 3.9, { wc: WHITE, rc: 0xd8d2c4, roof: Roof.PLAIN, airy: true });
    for (let y = 7592; y < 7656; y += 6.3) { for (const x of [18027.9, 18031.1]) rod([x, y], g, [x, y], g + 3.5, 0.14, 0xbfb8aa); box(18029.5, y, [1, 0], 3.8, 0.2, g + 3.9, g + 4, plain(0xb0a996)); }
    // ---- the bridge with its round stage across the long pool
    box(18118.4, 7642, [0.3, -0.95], 17, 2.2, g - 0.3, g + 0.3, plain(0xd9d4c8, 0xe9e4da));
    turn(18118.4, 7642, [[g - 0.3, 2.8], [g + 0.34, 2.7]], 0xd9d4c8); prism(disc(18118.4, 7642, 2.6, 18), g, g + 0.36, { wc: 0xd9d4c8, rc: 0xece7dc, roof: Roof.PLAIN });
    // ---- the loungers and their striped sunshades round every pool
    beds(s, [[18085, 7647.4], [18111, 7647.6]], -1, 3, 0.15); beds(s, [[18121, 7653.2], [18141, 7653.8], [18150, 7657]], -1, 3);
    beds(s, [[18083, 7626.6], [18115, 7626.6]], 1, 3, 0.2); beds(s, [[18080.4, 7645], [18080.4, 7630]], 1, 3);
    beds(s, [[18119, 7631], [18127, 7635], [18141, 7635.2], [18147, 7638], [18153, 7645], [18160, 7649], [18170, 7648.4], [18175.4, 7643]], -1, 3.1, 0.35);
    beds(s, [[18186, 7652.4], [18218, 7652.4]], -1, 3, 0.15); beds(s, [[18220.8, 7649], [18220.8, 7634]], 1, 2.8);
    beds(s, [[18185, 7628.6], [18217, 7629.4]], 1, 3, 0.25); beds(s, [[18198, 7612.6], [18221, 7612.6]], 1, 3); beds(s, [[18222, 7616], [18222, 7624]], 1, 3);
    for (const l of [[[18180, 7624], [18196, 7618]], [[18178, 7618], [18194, 7612]], [[18176, 7611], [18188, 7606]]] as P[][]) beds(s, l, 1, 3.2, 0.4);
    beds(s, [[18058, 7597.6], [18072, 7597.6]], -1, 2.8); beds(s, [[18077.4, 7595], [18077.4, 7580]], -1, 2.8); beds(s, [[18082, 7579.4], [18090, 7579.4]], 1, 2.8);
    beds(s, [[18091, 7596], [18091, 7577]], 1, 3); beds(s, [[18094, 7598.4], [18114, 7598.4]], -1, 2.8, 0.2);
    // the rings of loungers on the island, and more under the pines
    for (const [r, n] of [[6, 10], [10.6, 18]]) for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832 + 0.2, q: P = [ISLAND[0] + Math.cos(a) * r, ISLAND[1] + Math.sin(a) * r * 0.86]; if (on(q) && !inside(MAIN, q[0], q[1])) { bed(s, q, [Math.cos(a), Math.sin(a)]); if (k % 2) shade(s, [q[0] + 1.1, q[1] + 0.4], k % 4 === 1); } }
    for (let k = 0; k < 70; k++) { const x = 18124 + hash(k, 4601) * 52, y = 7600 + hash(k, 4602) * 30; if (on([x, y]) && !inside(MAIN, x, y) && Math.hypot(x - KIDCLUB[0], y - KIDCLUB[1]) > 9 && inside([[18120, 7628], [18150, 7636], [18176, 7624], [18170, 7600], [18126, 7606]], x, y)) { bed(s, [x, y], [0, -1]); shade(s, [x + 1, y + 0.3], hash(k, 4603) < 0.5); } }
    // ---- the pines that stand thick between the pool and the tents, taller than the two floors round them
    for (const [x0, x1, y0, y1, n] of [[18121, 18176, 7601, 7634, 24], [18125, 18182, 7578, 7598, 12], [18150, 18172, 7633, 7647, 5], [18176, 18196, 7574, 7604, 12]]) for (let k = 0; k < n; k++) {
      const x = x0 + hash(k, n, 4604) * (x1 - x0), y = y0 + hash(k, n, 4605) * (y1 - y0);
      if (on([x, y]) && !inside(MAIN, x, y) && !TENTS.some(([tx, ty, r]) => Math.hypot(x - tx, y - ty + 2) < r + 2) && Math.hypot(x - KIDCLUB[0], y - KIDCLUB[1] + 2) > 8) s.tree([x, y], 2.2 + hash(k, n, 4606) * 1.4, "pine", k * 13 + n, 9 + hash(k, n, 4607) * 4);
    }
    for (const [x, y] of [[18100, 7604], [18103.6, 7619], [18112, 7601.6], [18075.4, 7625], [18095, 7624]]) s.tree([x, y], 2.6, "pine", x, 8.5);
    // ---- the people about the pools
    crowd(ccw([[18083, 7650], [18112, 7650], [18112, 7627], [18083, 7627]]), 10, 4610); crowd(ccw([[18184, 7654], [18220, 7654], [18222, 7613], [18184, 7627]]), 22, 4611); crowd(ccw([[18122, 7626], [18172, 7628], [18180, 7604], [18124, 7600]]), 18, 4612); crowd(ccw([[18034, 7656], [18078, 7656], [18078, 7624], [18034, 7624]]), 8, 4613);
    for (let x = 18040; x < 18180; x += 11) if (on([x, 7659])) person(x, 7654.2, x);
  },
};
