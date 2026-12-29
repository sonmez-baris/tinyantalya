// Kepez State Hospital: an L-shaped ward block nine storeys high, white with ribbons of glass between turquoise-framed glass ends; a
// rounded polyclinic of blue-green curtain glass with a red-ringed drum on a pleated white roof; between them a turquoise portal with
// the name; a low emergency block with grey roofs and ducts, the energy building with solar panels, the grey health directorate
// behind the wall, a gate over the drive, cobbled forecourt and car parks. Footprints from OpenStreetMap, roofs off satellite
// pictures of 2026, fronts from Street View of March and September 2024 and photographs.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import { arc, type Resort, type Stage } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { glaze } from "./kuzey-glaze.ts";

const ZONE = ccw([[-1064, 5627], [-1025.7, 5543.8], [-1010.5, 5512.3], [-1001.4, 5493.5], [-987.3, 5475.8], [-973.6, 5468.3], [-956.8, 5463.2], [-916.7, 5474.8], [-761.6, 5538.5], [-846.3, 5733.1], [-955, 5681], [-1055, 5633]]);
const WARD: P[] = [[-973.4, 5575.6], [-941.8, 5511.5], [-921, 5521], [-942.1, 5561.2], [-941.3, 5566.3], [-900.7, 5586.4], [-911, 5607.2], [-952, 5587], [-964, 5581]];
const CLINIC: P[] = [[-1022.6, 5573.1], [-997.6, 5587.1], [-990, 5590], [-980.7, 5607.7], [-996, 5644], [-1006, 5639], [-1017, 5628], [-1024, 5617], [-1027.5, 5604], [-1028, 5589]];
const PORTAL: P[] = [[-993.5, 5585.6], [-973.4, 5575.6], [-964, 5581], [-961.5, 5617.9], [-981, 5607]];
const EMERGENCY: P[] = [[-961.5, 5617.9], [-940.5, 5608.4], [-896.4, 5628.9], [-917.4, 5670.5], [-974.5, 5644.2]];
const LINK: P[] = [[-981, 5607], [-964, 5581], [-952, 5587], [-941, 5609], [-961.5, 5618]];
const POWER_A: P[] = [[-906.6, 5697], [-896, 5677], [-884, 5683], [-894.5, 5704]], POWER_B: P[] = [[-890.5, 5705.5], [-859, 5721.5], [-850, 5703.5], [-881.5, 5687.5]];
/** The health directorate behind the eastern wall: grey-roofed blocks of four storeys. */
const DIRECTORATE: P[][] = [
  [[-893.6, 5602.4], [-886.8, 5574], [-870, 5579.5], [-877.6, 5606]],
  [[-869, 5610], [-864, 5584], [-845.6, 5590], [-850, 5610]],
  [[-871.5, 5577], [-862, 5562.7], [-848.6, 5565.8], [-845.6, 5558], [-813.6, 5569], [-824, 5598]],
  [[-843, 5610], [-838, 5594], [-823, 5599], [-828, 5615]],
];
/** The oval of the forecourt round its island, `a` by `b` metres, lying along the portal. */
const oval = (a: number, b: number): P[] => Array.from({ length: 28 }, (_, k): P => { const t = (k / 28) * 6.2832, x = Math.cos(t) * a, y = Math.sin(t) * b; return [-989.5 + x * 0.9 + y * 0.44, 5558.5 - x * 0.44 + y * 0.9]; });
const BUILDINGS = [WARD, CLINIC, PORTAL, EMERGENCY, LINK, POWER_A, POWER_B, ...DIRECTORATE];
const WHITE = 0xf0efec, TEAL = 0x2ba3b0, TEAL_DARK = 0x1f7f8c, ROOF = 0xd8d5cc, GREY = 0x9aa0a3;
const GLASS: [number, number, number] = [0x2c5560, 0x356672, 0x447886];

/** Where the drum with the red ring stands on the polyclinic's roof. */
const DRUM: P = [-987.8, 5602.4];

export const kepezDevletHastanesi: Resort = {
  name: "Kepez Devlet Hastanesi", zone: ZONE,
  decks: [{ p: ccw([[-1030, 5580], [-1000, 5515], [-950, 5478], [-870, 5515], [-890, 5660], [-920, 5690], [-1020, 5645]]), out: 6 }],
  lots: [
    // south of the ward, along the drive
    { l: [[-986, 5522.5], [-962, 5494], [-956, 5488]], full: 0.95 }, { l: [[-976.7, 5530], [-950, 5499.6]], full: 0.95 }, { l: [[-984, 5512], [-968, 5493]], full: 0.8 },
    // between ward and Hastane Caddesi, and east of it
    { l: [[-911, 5549], [-901.5, 5521.5]], full: 0.9 }, { l: [[-897.5, 5553.5], [-884, 5515]], full: 0.9 }, { l: [[-890, 5570], [-876, 5539]], full: 0.8 },
    { l: [[-868, 5531], [-815, 5549]], full: 0.12 }, { l: [[-860, 5519], [-808, 5538]], full: 0.12 }, { l: [[-928, 5497], [-897, 5509]], full: 0.25 },
    // the north-eastern car park, full
    { l: [[-889, 5671.4], [-853, 5689]], full: 0.95 }, { l: [[-883.7, 5661], [-846, 5680]], full: 0.95 }, { l: [[-877, 5648.5], [-842.5, 5666]], full: 0.9 }, { l: [[-872, 5642], [-838, 5659]], full: 0.8 },
    // behind the polyclinic, and along the northern wall
    { l: [[-978, 5632], [-967, 5614]], full: 0.8 }, { l: [[-975, 5661], [-922, 5686]], full: 0.6 },
  ],
  edges: [
    { l: [[-1062, 5625], [-1024.5, 5543.5], [-1009, 5512], [-1000, 5493.5], [-986, 5476.5], [-973, 5469.5], [-957, 5464.5], [-917, 5476], [-763, 5539]], kind: "fence", h: 1.9, c: 0x44484c },
    { l: [[-792, 5601], [-834, 5700]], kind: "wall", h: 2, c: 0xd9d3c6 }, { l: [[-893, 5618], [-833, 5646]], kind: "wall", h: 2, c: 0xd9d3c6 }, { l: [[-894, 5566], [-893.6, 5618]], kind: "wall", h: 1.4, c: 0xd9d3c6 },
  ],
  lamps: [
    [[-1032, 5578], [-1007, 5537], [-992, 5515], [-972, 5488], [-950, 5478]], [[-1006, 5564], [-976, 5548], [-962, 5520], [-935, 5495]], [[-920, 5484], [-860, 5510], [-790, 5540]],
    [[-1036, 5590], [-1033, 5625], [-1010, 5648]], [[-975, 5677], [-900, 5715]], [[-865, 5640], [-845, 5690]], [[-890, 5560], [-870, 5512]],
  ],
  tree(x, y, _r, k) {
    if (BUILDINGS.some(p => inside(p, x, y)) || inside(oval(17, 13.5), x, y)) return null;
    return k < 0.45 ? "pine" : k < 0.55 ? "cypress" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ZONE, C.PAVERS);
    paint(ccw([[-1000, 5530], [-972, 5478], [-920, 5482], [-908, 5495], [-936, 5515], [-965, 5537], [-978, 5555]]), C.PARKING);
    paint(ccw([[-920, 5495], [-906, 5560], [-892, 5575], [-880, 5545], [-800, 5558], [-790, 5540], [-880, 5500]]), C.PARKING);
    paint(ccw([[-896, 5668], [-845, 5693], [-830, 5660], [-880, 5636]]), C.PARKING);
    paint(ccw([[-983, 5634], [-970, 5610], [-962, 5618], [-972, 5640]]), C.PARKING);
    // lawns: the western verge and its slope, the strip along Hastane Caddesi, the directorate's garden, round the ward's corner
    paint(ccw([[-1062, 5624], [-1025, 5545], [-1012, 5516], [-1002, 5522], [-1016, 5550], [-1032, 5578], [-1044, 5610], [-1040, 5626]]), C.LAWN);
    paint(ccw([[-1010, 5511], [-987, 5477], [-973, 5470], [-956, 5465], [-917, 5477], [-763, 5539], [-768, 5546], [-920, 5485], [-956, 5474], [-972, 5479], [-984, 5488], [-1000, 5520]]), C.LAWN);
    paint(ccw([[-894, 5560], [-880, 5548], [-848, 5555], [-858, 5563], [-872, 5578], [-888, 5572]]), C.LAWN);
    paint(ccw([[-920, 5560], [-938, 5567], [-906, 5582], [-898, 5570]]), C.LAWN);
    paint(ccw([[-955, 5667], [-925, 5682], [-912, 5670], [-940, 5655]]), C.LAWN);
    // the drive round the grounds, the road in from the gate, the cobbled loop before the doors with its island
    way([[-803.6, 5539.3], [-870, 5510.7], [-888.6, 5502.7], [-936.5, 5487.9], [-956.4, 5503.9], [-994.1, 5539.6], [-1027, 5572.5], [-1035, 5608], [-1028.3, 5626.3], [-1016.4, 5643.2], [-987.6, 5656.7], [-930.8, 5685.4], [-895.7, 5670.3], [-889.8, 5663.6], [-843.3, 5684.4]], 7, C.ASPHALT);
    way([[-1031, 5538], [-1010, 5537.5], [-998, 5546]], 7, C.SETTS); way([[-950.2, 5477.4], [-989.6, 5520], [-989.6, 5535.4]], 6, C.ASPHALT);
    paint(ccw([[-1010, 5570], [-1002, 5548], [-990, 5537], [-972, 5548], [-968, 5562], [-977, 5574], [-990, 5578], [-1003, 5578]]), C.SETTS);
    paint(oval(16, 12.5), C.SETTS); ring(oval(12.6, 9.4), 0.5, C.PAVE); paint(oval(8.6, 5.6), C.PAVE); paint(oval(7.6, 4.6), C.LAWN);
  },

  shapes(s) {
    const { box, prism, turn, rod, rail, heightAt, car, coach, crowd, bush, tree, plant, solar, flags, parasol } = s, g = heightAt(-975, 5575);
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const body = (p: P[], h: number, wc: number, rc = ROOF) => prism(ccw(p), g - 2, g + h, { wall: Wall.PLAIN, wc, rc, roof: Roof.FLAT });
    /** The side from a to b, seen from outside: its direction, and a point t metres along it, `o` out from it. */
    const side = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { u, l, at: (t: number, o = 0): P => [a[0] + u[0] * t + u[1] * o, a[1] + u[1] * t - u[0] * o] }; };
    /** A ward side: white spandrels, a ribbon of glass to each storey with a sunshade over it. */
    const ribbons = (a: P, b: P, t0: number, t1: number, floors: number, rise: number) => {
      const e = side(a, b), p: P[] = [e.at(t0, 0), e.at(t1, 0), e.at(t1, -0.5), e.at(t0, -0.5)];
      glaze(s, g, p, 1.3, floors, rise, rise * 0.46, GLASS, 1.7);
      for (let f = 0; f < floors; f++) box(...e.at((t0 + t1) / 2, 0.3), e.u, t1 - t0, 0.5, g + 1.3 + f * rise + rise * 0.48, g + 1.3 + f * rise + rise * 0.55, flat(0xb9bec2, 0xc9ced1, { airy: true }));
    };
    /** A tower of blue-green glass in a turquoise frame, standing a little out of a side from t0 to t1. */
    const tower = (a: P, b: P, t0: number, t1: number, h: number, out = 1.4) => {
      const e = side(a, b), w = t1 - t0, mid = (t0 + t1) / 2;
      box(...e.at(mid, out / 2 - 0.6), e.u, w, out + 1.2, g - 2, g + h - 0.8, { wall: Wall.CURTAIN, wc: 0x2f6f7a, rc: ROOF, floor: 0, roof: Roof.PLAIN });
      for (const t of [t0 + 0.75, t1 - 0.75]) box(...e.at(t, out / 2 - 0.4), e.u, 1.7, out + 1.7, g - 2, g + h + 1, flat(TEAL, TEAL_DARK));
      box(...e.at(mid, out / 2 - 0.4), e.u, w, out + 1.7, g + h - 1.8, g + h + 1, flat(TEAL, TEAL_DARK));
      for (let z = 4; z < h - 3; z += 3.9) box(...e.at(mid, out + 0.08), e.u, w - 3.4, 0.14, g + z, g + z + 0.24, flat(0xbfd6d8, undefined, { airy: true }));
      for (let t = t0 + 3; t < t1 - 2; t += 2.4) box(...e.at(t, out + 0.1), e.u, 0.16, 0.12, g + 3.6, g + h - 1.8, flat(0x9fc3c6, undefined, { airy: true }));
    };

    // ---- the ward block: nine storeys, glass towers at both ends of the long side and over the south-eastern end
    const H = 36, [w1, w2, w3, w4, , w6] = WARD, long = side(w1, w2);
    body(WARD, H, WHITE); prism(ccw(offset(ccw(WARD), -0.8)), g + H + 0.7, g + H + 0.85, flat(ROOF, ROOF));
    ribbons(w1, w2, 12.5, long.l - 12.5, 9, 3.85); tower(w1, w2, 0.3, 12.5, H + 1.2); tower(w1, w2, long.l - 12.5, long.l - 0.2, H + 1.2);
    tower(w2, w3, 1.6, side(w2, w3).l - 0.6, H, 0.9);
    ribbons(w3, w4, 1, side(w3, w4).l - 1, 9, 3.85); ribbons([-941.3, 5566.3], w6, 0.8, side([-941.3, 5566.3], w6).l - 2.2, 9, 3.85);
    { const e = side([-941.3, 5566.3], w6); box(...e.at(e.l - 1, 0.1), e.u, 2, 1, g - 2, g + H + 1, flat(TEAL, TEAL_DARK)); }
    // its roof: air handlers, ducts, the field of solar panels on the eastern arm, lift houses
    plant([[-968, 5578], [-945, 5525], [-930, 5530], [-945, 5575]], g + H + 0.8, 24, 2801); plant([[-950, 5580], [-930, 5575], [-926, 5588], [-942, 5596]], g + H + 0.8, 9, 2802);
    solar([[-927, 5584], [-906, 5594], [-913, 5605], [-933, 5595]], g + H + 0.8, [0.9, 0.44], 2.4);
    for (const [x, y] of [[-958, 5580], [-936, 5528]] as P[]) box(x, y, [0.44, -0.9], 7, 5, g + H + 0.8, g + H + 4, flat(WHITE, ROOF));
    for (const [a, b] of [[[-962, 5570], [-944, 5534]], [[-952, 5582], [-936, 5568]]] as [P, P][]) rod(a, g + H + 1.8, b, g + H + 1.8, 0.55, 0xc3c8ca);

    // ---- the portal between them: a turquoise frame round six storeys of glass, the name across its head, a canopy over the doors
    body(PORTAL, 21, WHITE);
    { const a: P = [-993.5, 5585.6], b: P = [-973.4, 5575.6], e = side(a, b), l = e.l;
      tower(a, b, 0, l, 23.5, 1.8);
      const size = 1.35, cell = size / PPM / e.u[0], rise = size / PPM / CP, w = l - 0.8;
      box(...e.at(l / 2, 2.7), e.u, w, 0.3, g + 21, g + 24.3, flat(TEAL, TEAL, { bright: true, sign: { text: "KEPEZ DEVLET HASTANESI", colours: [0xfdfdfb], cell, rise, left: (w - wide("KEPEZ DEVLET HASTANESI") * cell) / 2, up: (3.3 - 5 * rise) / 2 } }));
      prism(ccw([e.at(1.5, 1.8), e.at(l - 1.5, 1.8), e.at(l - 1.5, 5.6), e.at(1.5, 5.6)]), g + 4.4, g + 4.7, flat(0xe9eef0, 0xf4f7f8, { airy: true }));
      for (let t = 2; t < l - 1; t += 2.6) { rod(e.at(t, 5.4), g + 4.7, e.at(t, 1.9), g + 7.6, 0.07, 0xdfe5e8); }
      for (const t of [2, l / 2, l - 2]) turn(...e.at(t, 5.2), [[g, 0.18], [g + 4.4, 0.18]], 0xe9ebea);
    }

    // ---- the polyclinic: a rounded house of curtain glass under a white head, a dark red terrace round the roof
    body(CLINIC, 17, WHITE, ROOF);
    const curve: P[] = [[-996, 5644], [-1006, 5639], [-1017, 5628], [-1024, 5617], [-1027.5, 5604], [-1028, 5589], [-1022.6, 5573.1]];
    for (let i = 0; i + 1 < curve.length; i++) {
      const e = side(curve[i], curve[i + 1]);
      box(...e.at(e.l / 2, 0.2), e.u, e.l + 0.3, 0.5, g - 1, g + 16.2, { wall: Wall.CURTAIN, wc: 0x2f6f7a, rc: WHITE, floor: 0, roof: Roof.PLAIN });
      for (let z = 4.2; z < 15; z += 3.9) box(...e.at(e.l / 2, 0.55), e.u, e.l + 0.5, 0.45, g + z, g + z + 0.3, flat(WHITE, WHITE, { airy: true }));
      box(...e.at(e.l / 2, 0.35), e.u, e.l + 0.6, 0.9, g + 15.6, g + 18.4, flat(WHITE, WHITE, { bright: true }));
      prism(ccw([e.at(0, 0.1), e.at(e.l, 0.1), e.at(e.l - 0.3, -3.4), e.at(0.3, -3.4)]), g + 17.85, g + 17.95, flat(0x9a5f52, 0x9a5f52));
    }
    // the entrance canopy round the west, on its thin masts
    for (let i = 3; i + 1 < curve.length - 1; i++) { const e = side(curve[i], curve[i + 1]); prism(ccw([e.at(0, 0.4), e.at(e.l, 0.4), e.at(e.l, 4.6), e.at(0, 4.6)]), g + 4.2, g + 4.5, flat(0xe6eef2, 0xeef6f8, { airy: true })); for (let t = 1; t < e.l; t += 3) rod(e.at(t, 4.4), g + 4.5, e.at(t, 0.4), g + 8, 0.07, 0xe9ebea); }
    // its south-eastern front towards the forecourt: white with ribbons, ending in a turquoise tower at the corner
    { const a: P = [-1022.6, 5573.1], b: P = [-997.6, 5587.1], e = side(a, b); box(...e.at(e.l / 2, 0), e.u, e.l, 0.3, g + 15.6, g + 18.4, flat(WHITE, WHITE)); ribbons(a, b, 9, e.l - 0.3, 4, 3.8); tower(a, b, 0.2, 9, 18, 1.6); }
    // the pleated roof fanning out from the drum, the drum itself with its red crescent, plant behind
    for (let k = 0; k < 12; k++) {
      const a0 = 140 + k * 7.2, q = (a: number, r: number): P => [DRUM[0] + r * Math.cos((a * Math.PI) / 180), DRUM[1] + r * Math.sin((a * Math.PI) / 180)];
      prism(ccw([q(a0, 6), q(a0, 29), q(a0 + 7.2, 29), q(a0 + 7.2, 6)]), g + 17, g + 19.2 + (k % 2) * 0.35, flat(k % 2 ? 0xf6f5f1 : 0xdcdcd6, k % 2 ? 0xf9f8f4 : 0xdfdfd9));
    }
    prism(arc(DRUM, 8.6, 0, 345, 23), g + 17, g + 22, flat(WHITE, WHITE, { bright: true })); prism(arc(DRUM, 8.9, 0, 345, 23), g + 22, g + 23.3, flat(0xc8303a, 0xd23b44, { bright: true }));
    prism(arc([DRUM[0] - 1.5, DRUM[1] + 0.8], 6.3, 0, 345, 23), g + 23.3, g + 23.45, flat(WHITE, 0xf4f3ef));
    plant([[-995, 5620], [-983, 5614], [-990, 5640], [-1003, 5636]], g + 18, 14, 2803); plant([[-1010, 5582], [-998, 5590], [-1002, 5594], [-1014, 5587]], g + 18, 5, 2804);
    box(-992, 5632, [0.4, 0.92], 13, 9, g + 17, g + 20.5, flat(WHITE, ROOF));

    // ---- the link and the emergency block: grey pitched plates, cream ducts, the long glass roof on its eastern side
    body(LINK, 8, WHITE, 0xbdbdb6); plant(LINK, g + 8.8, 8, 2805);
    body(EMERGENCY, 15, WHITE); ribbons(EMERGENCY[0], EMERGENCY[1], 0.5, side(EMERGENCY[0], EMERGENCY[1]).l - 0.5, 3, 4); ribbons(EMERGENCY[1], EMERGENCY[2], 0.5, side(EMERGENCY[1], EMERGENCY[2]).l - 0.5, 3, 4);
    for (const p of [[[-969, 5645], [-955, 5652], [-943.5, 5628], [-957.5, 5621]], [[-942, 5654], [-925, 5662], [-913.5, 5638], [-930.5, 5630]]] as P[][]) prism(ccw(p), g + 15, g + 17.2, flat(GREY, 0xa9aeb0, { roof: Roof.METAL }));
    plant([[-955, 5652], [-940, 5660], [-925, 5628], [-942, 5618]], g + 15.8, 16, 2806); plant([[-924, 5664], [-916, 5668], [-900, 5632], [-908, 5628]], g + 15.8, 8, 2807);
    for (const [a, b] of [[[-962, 5640], [-920, 5661]], [[-950, 5626], [-934, 5615]], [[-936, 5660], [-920, 5628]]] as [P, P][]) rod(a, g + 17, b, g + 17, 0.7, 0xe3dfd2);
    prism(ccw([[-896, 5632], [-886.5, 5636.5], [-898, 5671], [-908.5, 5668]]), g - 1, g + 5.4, { wall: Wall.GLASS, wc: 0x7f9498, rc: 0xbfd0d4, floor: 5.4, roof: Roof.GLASSHOUSE });

    // ---- the energy building by the northern wall: two hipped grey roofs, panels, chillers
    for (const p of [POWER_A, POWER_B]) prism(ccw(p), g - 1, g + 6, { wall: Wall.SCHOOL, wc: 0xd9d6cd, rc: 0xa6abad, floor: 3.4, roof: Roof.HIP, slope: 0.3 });
    solar([[-881, 5694], [-858, 5705.5], [-861.5, 5712.5], [-884.5, 5701]], g + 8.6, [0.89, 0.45], 1.6);
    for (let k = 0; k < 7; k++) box(-888 + k * 5.6, 5711 + k * 2.8, [0.89, 0.45], 4.4, 2.4, g, g + 2.4, flat(0xb9bec1, 0xe4e7e8));

    // ---- the health directorate behind the wall: cream walls with rows of windows, flat grey roofs
    for (const [i, p] of DIRECTORATE.entries()) { prism(ccw(p), g - 2, g + 14 + (i === 3 ? -3.5 : 0), { wall: Wall.SCHOOL, wc: 0xe6ddc8, rc: 0x9b9c97, floor: 3.5, roof: Roof.FLAT }); plant(p, g + 14.8 + (i === 3 ? -3.5 : 0), 5, 2810 + i); }

    // ---- the gate over the drive: a flat turquoise-edged roof on white posts, the guard's hut under it
    { const a: P = [-1019.6, 5546], b: P = [-999, 5529], e = side(a, b), p = ccw([e.at(0, 3.5), e.at(e.l, 3.5), e.at(e.l, -3.5), e.at(0, -3.5)]), z = heightAt(-1009, 5537);
      prism(p, z + 5.6, z + 6.9, flat(TEAL, 0xd9e2e3, { airy: true })); prism(ccw(offset(p, -0.8)), z + 6.9, z + 7.1, flat(WHITE, WHITE));
      for (const t of [2, 10.5, 16, e.l - 2]) for (const o of [-2.6, 2.6]) turn(...e.at(t, o), [[z, 0.3], [z + 5.6, 0.3]], 0xf4f3ee);
      box(...e.at(13.2, 0), e.u, 4, 3.4, z, z + 3.2, { wall: Wall.GLASS, wc: 0xc9ced0, rc: WHITE, floor: 3.2 });
    }
    // ---- outside: the sign on the island, gazebos on the lawn, flags, the western row of dark pines, bollards, people and vehicles
    { const q: P = [-989, 5558], z = heightAt(...q); box(...q, [1, 0], 3.2, 0.3, z + 0.6, z + 3, flat(0x2f7fb0, 0x2f7fb0, { bright: true })); for (const [h, c] of [[2.4, 0xf4f4f0], [1.7, 0xc8303a], [1.1, 0xf4f4f0]] as [number, number][]) box(q[0], q[1] - 0.2, [1, 0], 2.8, 0.1, z + h, z + h + 0.3, flat(c)); for (let k = 0; k < 7; k++) bush(q[0] + (hash(k, 2811) - 0.5) * 8, q[1] - 1.5 + (hash(k, 2812) - 0.5) * 3, 0.9, 2813 + k); tree([-992, 5561], 2.2, "leaf", 2814); }
    for (const q of oval(14.6, 11)) { const z = heightAt(...q); turn(...q, [[z, 0.16], [z + 1, 0.14]], 0xd8522c); }
    rail([...oval(8.2, 5.2), oval(8.2, 5.2)[0]], 0xf4f4f0, 0.07);
    for (const q of [[-932, 5571], [-920, 5576]] as P[]) parasol(q, 0x8a6a4a, 2.2);
    flags([[-973, 5546], [-968, 5555]], 3, [0xf4f4f0, 0x2ba3b0, 0xf4f4f0]);
    for (let k = 0; k < 24; k++) tree([-1058 + k * 2.05 + (k % 2), 5622 - k * 4.45], 2.4, "pine", 2830 + k, 8.5);
    for (let k = 0; k < 30; k++) tree([-962 + k * 6.4, 5472 + k * 2.55], 2.1, k % 4 === 0 ? "pine" : "leaf", 2860 + k);
    crowd(ccw([[-1000, 5570], [-985, 5578], [-968, 5566], [-975, 5556]]), 16, 2890); crowd(ccw([[-1033, 5590], [-1030, 5615], [-1036, 5615], [-1038, 5590]]), 8, 2891);
    car(-975, 5570, [0.9, -0.44], 2892); car(-1031, 5598, [0.1, 1], 2893); coach(-1024, 5566, [0.75, -0.66], 10, 0xf4f5f3);
    ambulance(s, [-960, 5607.5], [0.91, 0.41]); ambulance(s, [-892, 5622], [0.91, 0.41]);
  },
};

/** A yellow-striped white van with a blue light. */
function ambulance({ box, heightAt }: Stage, [x, y]: P, u: P) {
  const z = heightAt(x, y), white: Partial<Prism> = { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xf6f6f2, rc: 0xfbfbf8 };
  box(x, y, u, 5.4, 2.2, z + 0.4, z + 2.6, white); box(x, y, u, 5.45, 2.25, z + 1.1, z + 1.55, { ...white, wc: 0xd8382c, airy: true }); box(x + u[0] * 1.2, y + u[1] * 1.2, u, 0.6, 1.4, z + 2.6, z + 2.9, { ...white, wc: 0x2f6fd0, rc: 0x4f8ff0, neon: 0x4f8ff0 });
}
