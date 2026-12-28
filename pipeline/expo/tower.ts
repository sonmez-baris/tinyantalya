// The Expo Tower on its round plaza, which is the roof of the start-up ring; the Green Zone's entrance hall, the Türkiye pavilion and halls C and D, as at COP31.
// Read off the SPDO aerial photograph and Anadolu Agency pictures of 9-20 November 2026, a satellite picture of summer 2026 and photographs of the tower of 2016.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { arc, curve, rect, type Resort, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f3ee, CLOTH = 0xf1efe9, GREEN = 0x3f9f6f, RED = 0xc8322f, STEEL = 0x8d979c, TEAL = 0x1f8f96;
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const polar = ([x, y]: P, r: number, deg: number): P => [x + Math.cos((deg * Math.PI) / 180) * r, y + Math.sin((deg * Math.PI) / 180) * r];
/** A piece of a ring round `c`, between two radii and two angles. */
const sector = (c: P, r0: number, r1: number, from: number, to: number, n = 12): P[] => ccw([...arc(c, r1, from, to, n), ...arc(c, r0, from, to, n).reverse()]);

// ---- the round plaza: its middle and radius, the tower's foot south of the middle, the three lobes of the tower
const MID: P = [10638.3, 14396], RD = 54, TOWER: P = [10642, 14382], LOBES = [112, 232, 352], DOWN: P = [0.375, -0.927], RISE = 2.7;
/** Height and radius of a lobe's middle from the axis, and its radius, from the foot of the tower to the brim of its crown. */
const SHAFT = [[0, 4.6, 3.9], [12, 4.5, 3.6], [36, 4.6, 3.4], [50, 4.9, 3.8], [62, 5.6, 4.5], [72, 6.6, 5.5], [80, 7.8, 6.8], [88, 9.4, 8.6], [94, 10.8, 10.3], [100, 12.2, 11.6]];
const shaft = (h: number): P => { const i = Math.max(1, SHAFT.findIndex(q => q[0] >= h)), [a, d0, r0] = SHAFT[i - 1], [b, d1, r1] = SHAFT[i], t = (h - a) / (b - a); return [d0 + (d1 - d0) * t, r0 + (r1 - r0) * t]; };
/** A point on the skin of lobe `l` at height h, at an angle round the lobe's own middle. */
const skin = (l: number, h: number, deg: number, out = 0.2): P => { const [d, r] = shaft(h); return polar(polar(TOWER, d, LOBES[l]), r + out, deg); };
/** Is that point of lobe `l` hidden inside one of the other two? */
const buried = (l: number, h: number, q: P) => { const [d, r] = shaft(h); return LOBES.some((a, k) => k !== l && Math.hypot(q[0] - polar(TOWER, d, a)[0], q[1] - polar(TOWER, d, a)[1]) < r - 0.3); };
/** The colours of the floodlights of the summit, by height: turquoise below, violet, red in the crown. */
const glow = (h: number) => (h < 50 ? 0x2fd8ea : h < 64 ? 0x4aa4ff : h < 76 ? 0x9a74f0 : h < 86 ? 0xe85ab0 : 0xff4a66);

// ---- the Green Zone's entrance hall: its front left corner, along and across it
const DOOR: P = [10575, 14433], EAST: P = [0.937, 0.35], NORTH: P = [-0.35, 0.937];
const gate = (a: number, d: number): P => [DOOR[0] + EAST[0] * a + NORTH[0] * d, DOOR[1] + EAST[1] * a + NORTH[1] * d];
const strip = (a0: number, a1: number, d0: number, d1: number): P[] => [gate(a0, d0), gate(a1, d0), gate(a1, d1), gate(a0, d1)];

// ---- halls: front left, front right, back right, back left
const HALL_C: P[] = [[10752.4, 14291], [10855.9, 14246.3], [10874.2, 14293], [10771.8, 14337]], HALL_D: P[] = [[10786.7, 14369.2], [10856.7, 14339], [10870.6, 14371.3], [10799.5, 14402.2]], WEST_HALL: P[] = [[10571.3, 14290], [10592.5, 14325], [10575.3, 14335.5], [10553.8, 14301]];
/** The Türkiye pavilion: west, south, east, north corners and how high the twisted roof is over each. */
const TR: P[] = [[10698, 14312], [10740, 14294], [10760, 14342], [10718.5, 14359]], TRH = [11.5, 14.5, 9.5, 8.8];
// ---- planted beds of the piazza south of the plaza, young trees in their pits west of them
const BEDS: P[][] = [
  [[10629.4, 14290], [10644.4, 14290], [10643.8, 14315], [10631.3, 14315]], [[10650, 14290], [10665, 14293], [10659.4, 14317.5], [10647.3, 14316]], [[10670.6, 14295], [10684.4, 14300.6], [10673.8, 14323], [10662.8, 14319]], [[10688.8, 14303.5], [10698.8, 14313.5], [10689, 14329], [10678.5, 14325]],
  [[10650, 14321.5], [10664, 14325], [10683.5, 14333], [10679, 14340], [10662, 14332.5], [10645, 14328]], [[10652, 14275], [10669, 14277.5], [10668.8, 14282.5], [10652, 14279.5]], [[10678.8, 14276.3], [10693.8, 14282], [10690, 14291.3], [10675, 14290]],
];
const PITS: P[] = [[10590, 14300], [10600, 14303], [10605, 14293], [10614, 14297], [10589, 14281], [10598, 14284], [10613, 14281], [10622, 14277], [10623, 14289], [10597, 14320], [10606, 14316], [10615, 14312], [10619, 14321], [10606, 14272], [10623, 14270]];
/** What of the zone is this part's ground: all but what lies north of the Congress Centre's colonnade. */
const PLOT: P[] = [[10590, 14225], [10620, 14255], [10700, 14270], [10760, 14262], [10840, 14262], [10900, 14240], [10880, 14300], [10870, 14400], [10845, 14406], [10811, 14412], [10785, 14428], [10764, 14454], [10760, 14480], [10700, 14571], [10608, 14534], [10530, 14503], [10530, 14420], [10560, 14340], [10580, 14290]];
/** What the paving may cover: not the drives round the grounds, nor water. */
const BARE = new Set<number>([C.TARMAC, C.ASPHALT, C.LINE, C.PARKING, C.POND, C.WATER]);
const DOME: P = [10752, 14416];

export const tower: Resort = {
  name: "tower", zone: ZONES.tower,
  pools: [
    // the two lower petals of blue water below the plaza's south rim
    { p: ccw([...arc(MID, 62.5, -93, -72, 9), ...arc(MID, 56, -72, -91, 8)]), bathers: false }, { p: ccw([...arc(MID, 63.5, -70, -47, 10), ...arc(MID, 56, -49, -70, 9)]), bathers: false },
  ],
  lots: [{ l: [[10653, 14535], [10680, 14545.5]], full: 0.6 }, { l: [[10688, 14549], [10702, 14554.5]], full: 0.5 }],
  lamps: [
    arc(MID, 66, 150, 250, 14), arc(MID, 66, -38, 36, 10), [[10588, 14266], [10650, 14268], [10700, 14277], [10755, 14270]], [[10562, 14366], [10566, 14380], [10563, 14424], [10545, 14470]],
    [[10697, 14438], [10732, 14453], [10758, 14457]], [[10775, 14350], [10840, 14322], [10868, 14310]], [[10697, 14357], [10712, 14388], [10748, 14398], [10766, 14432]], [[10540, 14506], [10640, 14543], [10694, 14562]],
  ],
  palmRows: [[[10716, 14516], [10731, 14517]], [[10550, 14496], [10556, 14450]], [[10662, 14470], [10690, 14484]], [[10683, 14372], [10690, 14350]]],
  palms: [[10701, 14303], [10705, 14296], [10712, 14292], [10720, 14289], [10699, 14291], [10728, 14288], [10693, 14432], [10697, 14424], [10774, 14433], [10782, 14420]],
  tree: (x, y, r, k) => (Math.hypot(x - MID[0], y - MID[1]) < RD + 4 || (x > 10584 && x < 10628 && y < 14326) || inside([...strip(-8, 94, -6, 62)], x, y) || inside(ccw(TR), x, y) || Math.hypot(x - DOME[0], y - DOME[1]) < 12 ? null : k < 0.18 && r < 3 ? "palm" : k < 0.34 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(ccw(PLOT), C.PLAZA, o => !BARE.has(o));
    // ---- the bus lanes and the little loop in the north-east corner
    way([[10640, 14528], [10668, 14539], [10702, 14553]], 6, C.TARMAC); way([[10652, 14517], [10698, 14530], [10716, 14528]], 6, C.TARMAC);
    way([[10710, 14513], [10723, 14514], [10733, 14516]], 5, C.TARMAC); way([[10715, 14512], [10713.5, 14500], [10718, 14494], [10728, 14493], [10733, 14501]], 4.5, C.TARMAC);
    // ---- gardens: round the entrance, between the plaza and the hill walk, north-east of the plaza, by halls and pavilion
    paint(curve([[10545, 14440], [10562, 14432], [10572, 14418], [10566, 14400], [10570, 14380], [10560, 14362], [10548, 14378], [10534, 14416]]), C.LAWN); paint(curve([[10553, 14360], [10572, 14352], [10577, 14336], [10566, 14340]]), C.LAWN);
    paint(curve([[10694, 14444], [10697, 14458], [10712, 14468], [10734, 14474], [10750, 14470], [10745, 14456], [10726, 14452], [10710, 14444]]), C.LAWN); paint(ccw([[10716, 14497], [10745, 14509], [10737, 14510], [10718, 14509]]), C.LAWN);
    paint(curve([[10699, 14404], [10701, 14428], [10712, 14444], [10734, 14448], [10755, 14444], [10768, 14426], [10770, 14405], [10756, 14398], [10728, 14398], [10714, 14390]]), C.LAWN);
    paint(curve([[10698, 14368], [10702, 14390], [10716, 14392], [10736, 14386], [10752, 14396], [10766, 14392], [10768, 14372], [10752, 14360], [10722, 14364], [10708, 14360]]), C.LAWN);
    paint(ccw([[10677, 14468], [10704, 14487], [10709, 14508], [10690, 14520], [10672, 14504], [10662, 14482]]), C.LAWN);
    // ---- walks: round the plaza, along the lake, between the halls, to the Congress Centre
    ring(arc(MID, RD + 6, 0, 355, 72), 7, C.KORDON);
    way([[10590, 14263], [10650, 14266], [10700, 14277], [10758, 14268]], 8, C.KORDON);
    way([[10697, 14438], [10731, 14452], [10752, 14462], [10770, 14452]], 4, C.BRICKS); way([[10694, 14372], [10712, 14390], [10735, 14392], [10756, 14400], [10766, 14424], [10782, 14432]], 4, C.KORDON);
    way([[10766, 14358], [10778, 14390], [10784, 14420]], 7, C.KORDON); way([[10762, 14345], [10800, 14334], [10842, 14318], [10878, 14300]], 9, C.KORDON); way([[10858, 14336], [10868, 14326], [10876, 14330]], 5, C.KORDON);
    way([[10690, 14338], [10697, 14322], [10700, 14300], [10722, 14288], [10750, 14276]], 5, C.KORDON);
    paint(ccw([[10784, 14355], [10845, 14329], [10848, 14335], [10787, 14361]]), C.LAWN);
    // the drive that curves up to the pavilion's door, its lawns, the pad of the dome
    way(arc([10690, 14345], 12, -30, 110, 14), 2.6, C.SETTS);
    paint(ccw([[10697, 14306], [10737, 14289], [10741, 14297], [10701, 14314]]), C.LAWN); paint(curve([[10745, 14296], [10762, 14338], [10770, 14340], [10768, 14312], [10756, 14290]]), C.LAWN);
    paint(arc(DOME, 11.5, 0, 350, 30), C.KORDON);
    // ---- the piazza's beds, clipped planting inside each
    for (const [i, p] of BEDS.entries()) {
      paint(ccw(p), C.LAWN); ring(p, 0.7, C.RIM);
      const m: P = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
      if (i < 5) paint(ccw(p.map(q => mix(q, m, 0.45))), C.BEDS);
    }
    for (const q of PITS) paint(arc(q, 2, 0, 340, 10), C.SOIL);
    // ---- in front of the entrance hall
    paint(ccw(strip(-3, 87, -7, 10)), C.KORDON);
  },

  shapes(s) {
    const { add, prism, turn, box, plain, heightAt, block, canopy, lamp, palm, flags, crowd, coach, table, parasol } = s;
    const g = heightAt(...TOWER), plane = (up: number): [number, number, number] => { const a = (RISE * DOWN[0]) / (2 * RD), b = (RISE * DOWN[1]) / (2 * RD); return [a, b, g + 0.1 + RISE / 2 - a * MID[0] - b * MID[1] + up]; };
    /** The plaza's paving over a point: at the ground on the north side, a storey of glass above it on the south. */
    const deck = ([x, y]: P) => g + 0.1 + (RISE * ((x - MID[0]) * DOWN[0] + (y - MID[1]) * DOWN[1] + RD)) / (2 * RD);
    /** A patch of paving on the sloping plaza, a hand above it. */
    const inlay = (p: P[], c: number, up = 0.08, neon?: number) => prism(ccw(p), Math.min(...p.map(deck)) - 0.2, g + 6, { wall: Wall.PLAIN, roof: Roof.SLAB, plane: plane(up), wc: c, rc: c, neon });
    const limb = (a: P, za: number, b: P, zb: number, r: number, c: number, neon?: number) => add({ k: "limb", from: [a[0], a[1], za], to: [b[0], b[1], zb], r0: r, r1: r, c, airy: true, neon });
    const man = (q: P, z: number, seed: number) => turn(q[0], q[1], [[z, 0.28], [z + 1.1, 0.3], [z + 1.35, 0.13], [z + 1.5, 0.22], [z + 1.72, 0.08]], pick([0x2b3548, 0x46505a, 0x8a3a34, 0x2f5f9e, 0xd9d4ca, 0x3f6a4a], hash(seed, 77)));
    /** A name on a strip of wall that runs from a to b. */
    const sign = (a: P, b: P, z0: number, z1: number, text: string, ink: number, back: number, neon?: number) => {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), cell = Math.min((l - 0.6) / wide(text), (z1 - z0 - 0.3) / 6), n: P = [-u[1] * 0.35, u[0] * 0.35];
      prism([a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], z0, z1, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: back, rc: back, neon, sign: { text, colours: [ink], cell, rise: cell * 1.2, left: (l - cell * wide(text)) / 2, up: (z1 - z0 - cell * 6) / 2 } });
    };

    // ================ the ring of the start-up area under the round plaza, glass to the south
    const disc = arc(MID, RD, 0, 355, 71);
    prism(disc, g - 1.2, g + 6, { wall: Wall.GLASS, roof: Roof.SLAB, plane: plane(0), wc: 0xe9e7e0, rc: 0xbab7b0, floor: 3 });
    for (let k = 0; k < 72; k++) { const a = polar(MID, RD - 0.2, k * 5), b = polar(MID, RD - 0.2, k * 5 + 5); limb(a, deck(a) + 0.15, b, deck(b) + 0.15, 0.42, 0xf7f5ef); }
    // its doors and their names
    for (const d of [-122, -101, -38, -14]) { const q = polar(MID, RD + 0.15, d), u: P = [-Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)]; box(...q, u, 3.4, 0.5, g - 0.3, deck(q) - 0.25, plain(0x2f4250, 0x2f4250, { neon: 0xffd48a })); }
    sign(polar(MID, RD + 0.45, -119), polar(MID, RD + 0.45, -104), g + 0.35, deck(polar(MID, RD, -111)) - 0.15, "STARTUP ZONE", 0xf4f3ee, TEAL, 0x1f8f96);
    // ---- the star laid in the paving round the tower: two crowns of petals, the grey between them
    const hold = (q: P): P => { const d = Math.hypot(q[0] - MID[0], q[1] - MID[1]); return d > RD - 2.6 ? mix(MID, q, (RD - 2.6) / d) : q; };
    for (let k = 0; k < 12; k++) {
      const a = 112 + k * 30, b = a + 15;
      inlay([polar(TOWER, 16.5, a), polar(TOWER, 24, a - 11), polar(TOWER, 31, a - 7), polar(TOWER, 35, a), polar(TOWER, 31, a + 7), polar(TOWER, 24, a + 11)].map(hold), 0xe9e6de);
      inlay([polar(TOWER, 29, b), polar(TOWER, 38, b - 10.5), polar(TOWER, 47, b - 7), polar(TOWER, 56, b), polar(TOWER, 47, b + 7), polar(TOWER, 38, b + 10.5)].map(hold), 0xdcd9d1, 0.09);
      limb(hold(polar(TOWER, 36, a)), deck(hold(polar(TOWER, 36, a))) + 0.1, hold(polar(TOWER, 56, a)), deck(hold(polar(TOWER, 56, a))) + 0.1, 0.22, 0x8f8c87);
    }
    // the round dais at the tower's foot, lit blue at night
    inlay(arc(TOWER, 15.2, 0, 350, 36), 0xf1efe9, 0.14); inlay(arc(TOWER, 11.6, 0, 350, 30), 0xdedcd6, 0.2, 0x1c5f9a);
    for (let k = 0; k < 24; k++) { const a = polar(TOWER, 9, k * 15), b = polar(TOWER, 14.8, k * 15); limb(a, deck(a) + 0.28, b, deck(b) + 0.22, 0.14, 0xa9a7a2, 0x36c8e0); }
    for (let k = 0; k < 48; k++) { const a = polar(TOWER, 15.3, k * 7.5), b = polar(TOWER, 15.3, k * 7.5 + 7.5); limb(a, deck(a) + 0.3, b, deck(b) + 0.3, 0.32, 0xfaf9f4, 0x46d8ee); }
    // ---- the two curved planters of reddish soil by the west and east rim, the upper petal of water on the south
    inlay(sector(MID, 43, 50.5, 188, 236), 0xa5786e, 0.12); inlay(sector(MID, 43, 50.5, -6, 34), 0xa5786e, 0.12);
    for (let k = 0; k < 18; k++) { const q = polar(MID, 45 + (k % 3) * 2, k < 9 ? -3 + k * 4.2 : 192 + (k - 9) * 5); turn(...q, [[deck(q), 0.5], [deck(q) + 0.5, 0.7], [deck(q) + 0.9, 0.15]], k % 3 ? 0x6f8a3c : 0x9a6a3a); }
    // the black horse of welded iron on the west half, the stair down to the ring
    { const q: P = [10624, 14357], z = deck(q), u: P = [0.92, -0.39], IRON = 0x232426, part = (a: number, b: number): P => [q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b];
      for (const a of [-1.3, 1.3]) for (const b of [-0.45, 0.45]) limb(part(a * 1.25, b), z, part(a, b * 0.6), z + 2, 0.2, IRON);
      limb(part(-1.3, 0), z + 2.3, part(1.3, 0), z + 2.4, 0.75, IRON); limb(part(1.2, 0), z + 2.6, part(2.3, 0), z + 4, 0.42, IRON); limb(part(2.2, 0), z + 4.1, part(3.2, 0), z + 3.5, 0.3, IRON); limb(part(-1.6, 0), z + 2.6, part(-2.9, 0), z + 1.1, 0.24, IRON); }
    inlay(rect([10671, 14374], [0.87, 0.5], 6.4, 3), 0x3c4248, 0.14); for (const e of [-1.7, 1.7]) limb([10668.2 - e * 0.5, 14372.4 + e * 0.87], deck([10668.2, 14372.4]) + 1, [10673.8 - e * 0.5, 14375.6 + e * 0.87], deck([10673.8, 14375.6]) + 1, 0.12, 0xd9dcdb);
    inlay(sector(MID, 43.4, 52.6, -88, -54), 0xf4f3ee, 0.16); inlay(sector(MID, 44.4, 51.6, -86.5, -55.5), 0x3fb4dc, 0.22, 0x1fa0d0);
    for (let k = 0; k < 6; k++) { const q = polar(MID, 48, -83 + k * 5.2); turn(...q, [[deck(q), 0.2], [deck(q) + 1.3, 0.18], [deck(q) + 1.7, 0.05]], 0xe6f8fb); }
    // ---- black bollards along the north and west rim, two walls of rusted steel facing the hall, rows of black benches
    for (let d = 42; d <= 252; d += 3) { const q = polar(MID, RD - 1.6, d); if (Math.abs(d - 104) > 4 && Math.abs(d - 132) > 4) turn(...q, [[deck(q), 0.26], [deck(q) + 0.75, 0.24]], 0x34363a); }
    for (const d of [104, 132]) { const q = polar(MID, RD - 2.5, d), u: P = [-Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)]; box(...q, u, 6.4, 0.9, deck(q) - 0.3, deck(q) + 4, plain(0x5e3d30, 0x6d4a3a)); }
    for (const [r, a0, a1] of [[22, 172, 214], [27, 168, 218], [32, 170, 212]]) for (let d = a0; d < a1; d += 190 / r) { const q = polar(TOWER, r, d), u: P = [-Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)]; box(...q, u, 2, 0.7, deck(q), deck(q) + 0.55, plain(0x5b4a40, 0x8a6a52)); }
    for (let k = 0; k < 90; k++) { const q = polar(TOWER, 17 + hash(k, 5101) * 30, hash(k, 5102) * 360); if (Math.hypot(q[0] - MID[0], q[1] - MID[1]) < RD - 3) man(q, deck(q), k); }

    // ================ the tower: a concrete core, three fluted shafts of white ribs that open into a crown like a carob flower
    const z0 = deck(TOWER);
    turn(...TOWER, [[g, 4.7], [g + 96, 4.4]], 0x6c6963, Tex.STONE);
    for (const a of [52, 172, 292]) for (let h = 7; h < 86; h += 4.5) { const q = polar(TOWER, 4.75, a), u: P = [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)]; box(...q, u, 1.7, 0.4, g + h, g + h + 2.2, plain(0x33434f, 0x33434f, { neon: h % 9 < 4.5 ? 0x2a7f9a : undefined })); }
    const LEVELS = [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 58, 62, 66, 70, 73, 76, 79, 82, 85, 88, 90, 92, 94, 96, 98, 100];
    for (let l = 0; l < 3; l++) {
      // the skin behind the ribs, pale below and glazed in the crown
      for (let i = 0; i + 1 < LEVELS.length; i++) {
        const a = LEVELS[i], b = LEVELS[i + 1]; if (b > 96) continue;
        const [d] = shaft((a + b) / 2), c = polar(TOWER, d, LOBES[l]), pale = a < 54 ? 0xc6c3ba : a < 70 ? 0xb2b3ae : a < 82 ? 0x9aa3a6 : 0x7d8f98;
        add({ k: "lathe", x: c[0], y: c[1], prof: [[g + a, shaft(a)[1]], [g + b, shaft(b)[1]]], tex: Tex.PLAIN, c: pale, seed: l * 40 + i, neon: a < 50 ? 0x136f86 : a < 70 ? 0x2a4f8a : a < 82 ? 0x4a2f72 : 0x6a1f3c });
      }
      // the ribs, from the foot to the brim
      for (let phi = -132; phi <= 132; phi += 22) for (let i = 0; i + 1 < LEVELS.length; i++) {
        const a = LEVELS[i], b = LEVELS[i + 1], h = (a + b) / 2, deg = LOBES[l] + phi;
        if (!buried(l, h, skin(l, h, deg))) limb(skin(l, a, deg), g + a, skin(l, b, deg), g + b, 0.24, 0xf7f6f1, glow(h));
      }
      // the hoops that tie them, closer in the crown; the thick white floors of the two viewing storeys and the brim
      for (const [h, r, c] of [...[7, 13, 19, 25, 31, 37, 43, 49, 55, 61, 67, 73, 78, 83, 86].map(h => [h, 0.14, 0xe9e7e0]), [90.5, 0.55, WHITE], [95.6, 0.5, WHITE], [100, 0.75, 0xfbfaf5]]) {
        for (let phi = -180; phi < 180; phi += 12) {
          const a = skin(l, h, LOBES[l] + phi, 0.3), b = skin(l, h, LOBES[l] + phi + 12, 0.3);
          if (!buried(l, h, a) && !buried(l, h, b) && (r > 0.3 || Math.abs(phi + 6) < 140)) limb(a, g + h, b, g + h, r, c, glow(h));
        }
      }
      // the glazed observation floor, the open terrace over it, its blue glass cupola
      const [d] = shaft(93), c = polar(TOWER, d, LOBES[l]), eye = polar(TOWER, shaft(96)[0] + 1.6, LOBES[l]);
      add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 91, shaft(91)[1] + 0.05], [g + 95, shaft(95)[1] + 0.05]], tex: Tex.PLAIN, c: 0x4a677c, seed: 40 + l, neon: 0xc98a78 });
      turn(...polar(TOWER, shaft(96)[0], LOBES[l]), [[g + 95.6, shaft(96)[1] - 0.7], [g + 96.2, shaft(96)[1] - 0.7]], 0x93a7b2);
      add({ k: "lathe", x: eye[0], y: eye[1], prof: [[g + 96.2, 5], [g + 96.9, 4.6], [g + 97.7, 3], [g + 98.1, 0.6]], tex: Tex.LEAD, c: 0x2476bc, seed: 50 + l, neon: 0x2a86e0 });
      // visitors on the terrace, mullions of its glass parapet
      for (let k = 0; k < 5; k++) man(skin(l, 96, LOBES[l] + (k - 2) * 48 + 20, -2.4), g + 96.2, 500 + l * 5 + k);
      for (let phi = -130; phi <= 130; phi += 11) { const q = skin(l, 98, LOBES[l] + phi, 0.1); if (!buried(l, 98, q)) limb(skin(l, 96.2, LOBES[l] + phi, -0.7), g + 96.2, q, g + 99.6, 0.12, 0xdfe8ea); }
    }
    // the head of the core: a drum lined in wood, black plant rooms round it, the mast with its red lamp
    turn(...TOWER, [[g + 96, 4.7], [g + 103.5, 4.7]], 0x9c5f34, Tex.FLUTES); turn(...TOWER, [[g + 103.5, 5], [g + 104, 5]], 0x6d4126);
    for (const a of [52, 172, 292]) { const q = polar(TOWER, 6.4, a), u: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; box(...q, u, 3, 3.6, g + 96.2, g + 101, plain(0x24262a, 0x3a3d42)); }
    limb(TOWER, g + 104, TOWER, g + 111, 0.3, 0xd9dcdb); limb(polar(TOWER, 1.6, 172), g + 105.6, polar(TOWER, 4.4, -8), g + 105.6, 0.22, 0x2c2e31); add({ k: "lathe", x: TOWER[0], y: TOWER[1], prof: [[g + 111, 0.5], [g + 112, 0.5]], tex: Tex.PLAIN, c: 0xd23b2e, seed: 60, neon: 0xff2a20 });
    // the entrance at the foot
    for (const a of [52, 172, 292]) { const q = polar(TOWER, 5.6, a), u: P = [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)]; box(...q, u, 3.2, 1.4, z0 - 0.2, z0 + 3.2, plain(0x2f4250, 0xf4f3ee, { neon: 0x9fe8f0 })); }
    // flood lamps on the plaza
    for (let d = 5; d < 360; d += 24) for (const r of d % 48 === 5 ? [RD - 5, 26] : [RD - 5]) { const q = polar(MID, r, d); add({ k: "lamp", x: q[0], y: q[1], b: deck(q), h: 5.5, warm: false }); }

    // ================ the Green Zone's entrance hall: a long flat roof, a glazed gable over its front, red portals
    const h = heightAt(...gate(42, 20)), slope = (a: number, d0: number, d1: number, z0: number, z1: number, c: number) => { const k = (z1 - z0) / (d1 - d0); prism(strip(-2, a, d0, d1), h + Math.min(z0, z1) - 0.3, h + Math.max(z0, z1), { roof: Roof.SEAM, plane: [k * NORTH[0], k * NORTH[1], h + z0 - k * (NORTH[0] * gate(0, d0)[0] + NORTH[1] * gate(0, d0)[1])], wc: WHITE, rc: c }); };
    prism(strip(0, 68, 10, 44), h - 1, h + 8.6, { wall: Wall.MALL, roof: Roof.FLAT, wc: 0xeeeee9, rc: 0x8f969b });
    prism(strip(68, 84, 10, 44), h - 1, h + 8.6, { wall: Wall.CURTAIN, roof: Roof.FLAT, wc: 0xeeeee9, rc: 0x8f969b, floor: 4 });
    for (const a of [22, 42, 62]) { const q = gate(a, 27); box(...q, EAST, 4, 3, h + 8.6, h + 10.4, plain(0xe9ebea, 0xf6f6f2)); box(...gate(a + 3, 27), EAST, 1.4, 2.4, h + 8.6, h + 9.8, plain(0xb9bec1, 0xd3d8da)); }
    slope(86, 3.5, 7.5, 9.4, 11, 0xdfe6e9); slope(86, 7.5, 11.5, 11, 9.4, 0xcdd6da); slope(86, -0.5, 3.5, 8.6, 9, 0xaeb5b8);
    for (let a = 0; a <= 84; a += 3) limb(gate(a, 3.6), h + 9.5, gate(a, 7.5), h + 11.1, 0.09, 0xf6f6f2);
    prism(strip(-1, 85, 44, 53), h + 8, h + 8.5, { roof: Roof.METAL, wc: WHITE, rc: 0xe6e8e6 });
    for (let a = 0; a <= 84; a += 8.4) { for (const d of [1, 9, 52]) limb(gate(a, d), h, gate(a, d), h + 8.8, 0.3, 0xf1f0ea); lamp(gate(a + 4, -1.5), 4); }
    // the two red portals of the doors, the turnstile booths and the green banners between the columns
    for (const a of [26, 46]) {
      for (const e of [0, 9]) box(...gate(a + e, -0.6), EAST, 1.1, 1.2, h, h + 7.4, plain(RED, RED, { neon: 0xd23a32 }));
      box(...gate(a + 4.5, -0.6), EAST, 10.1, 1.2, h + 6.2, h + 7.6, plain(RED, RED, { neon: 0xd23a32 }));
      box(...gate(a + 4.5, 9.6), EAST, 9, 0.6, h, h + 4.6, plain(0x2f4250, 0x2f4250, { neon: 0xffd48a }));
    }
    for (let a = 16; a <= 68; a += 3.6) if (Math.abs(a - 30.5) > 5 && Math.abs(a - 50.5) > 5) { box(...gate(a, 1.8), NORTH, 2.4, 0.7, h, h + 1.1, plain(0xb9bec1, 0xf4f3ee)); box(...gate(a + 1.5, 1.8), NORTH, 0.5, 1.6, h + 0.9, h + 1.05, plain(GREEN)); }
    for (let a = 8.4; a <= 76; a += 16.8) box(...gate(a, 0.4), EAST, 1.5, 0.15, h + 2.6, h + 7.6, plain(GREEN, GREEN, { neon: 0x2f8f62 }));
    sign(gate(58, -1), gate(78, -1), h + 7.4, h + 10, "GREEN ZONE", 0xffffff, GREEN, 0x2f8f62); sign(gate(3, -1), gate(22, -1), h + 7.4, h + 10, "GREEN ZONE", 0xffffff, GREEN, 0x2f8f62);
    flags([gate(-2, -5), gate(14, -5)], 6, [0xf4f4f0, GREEN, 0x2c56a6]);
    // the colourful stack of boxes at its east end
    for (const [a, d, z, l, c] of [[88, -4, 0, 6, 0xe9883a], [89.5, -0.5, 0, 6, 0xd9466a], [94, -2, 0, 5, 0x3f6fc0], [88.5, -2.5, 2.8, 5, 0x8a4fa8], [92.5, -1.5, 2.8, 4, 0x2f9fb0]]) box(...gate(a, d), EAST, l, 3, h + z, h + z + 2.8, plain(c, c, { neon: c }));
    for (let k = 0; k < 46; k++) { const q = gate(hash(k, 5201) * 88, -6 + hash(k, 5202) * 7); man(q, heightAt(...q), 300 + k); }
    // the north side: the fence of the zone with its green banner strips, the gate, flags, coaches that bring the visitors
    for (const [a, b] of [[[10533, 14497], [10556, 14486]], [[10634, 14519], [10656, 14527]], [[10668, 14531], [10710, 14520]]] as [P, P][]) {
      walk([a, b], 3, 0, (x, y, dx, dy) => { const z = heightAt(x, y); limb([x, y], z, [x, y], z + 2.4, 0.09, 0x5b6167); for (const f of [1.1, 2.3]) limb([x, y], z + f, [x + dx * 3, y + dy * 3], z + f, 0.06, 0x5b6167); if ((Math.round(x) >> 1) % 2) box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 2.4, 0.15, z + 1.2, z + 2.2, plain(GREEN)); });
    }
    for (const x of [10657.5, 10667]) { const q: P = [x, 14527.5 + (x - 10657.5) * 0.37]; box(...q, [0.94, 0.35], 1, 1, heightAt(...q), heightAt(...q) + 4.6, plain(GREEN, WHITE)); }
    sign([10656.5, 14526.8], [10668, 14531.2], heightAt(10662, 14529) + 4, heightAt(10662, 14529) + 5.8, "GREEN ZONE", 0xffffff, GREEN, 0x2f8f62);
    flags([[10672, 14522], [10704, 14516]], 7, [0xf4f4f0, GREEN, 0x2f5f9e]);
    coach(10680, 14539.5, [0.94, 0.35], 31, 0xf4f5f3); coach(10560, 14505, [0.94, 0.35], 32, 0x2f8f62);
    for (const [x, y] of [[10662, 14536], [10676, 14541], [10690, 14547], [10706, 14541], [10722, 14521], [10744, 14522]]) lamp([x, y], 8, false);
    crowd(ccw([[10576, 14428], [10652, 14455], [10662, 14448], [10600, 14420]]), 30, 71);

    // ================ the Türkiye pavilion: a twisted roof of perforated grey sheet round a square light well
    const t = heightAt(10729, 14327);
    const at = (u: number, v: number): P => mix(mix(TR[0], TR[1], u), mix(TR[3], TR[2], u), v), high = (u: number, v: number) => { const a = TRH[0] + (TRH[1] - TRH[0]) * u, b = TRH[3] + (TRH[2] - TRH[3]) * u; return t + a + (b - a) * v; };
    const through = (p: [number, number][]): [number, number, number] => {
      const [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]] = p.map(([u, v]) => [...at(u, v), high(u, v)]), det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), a = ((z1 - z0) * (y2 - y0) - (z2 - z0) * (y1 - y0)) / det, b = ((z2 - z0) * (x1 - x0) - (z1 - z0) * (x2 - x0)) / det;
      return [a, b, z0 - a * x0 - b * y0];
    };
    const CUTS = [0, 0.38, 0.62, 1];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      if (i === 1 && j === 1) continue;
      const [u0, u1, v0, v1] = [CUTS[i], CUTS[i + 1], CUTS[j], CUTS[j + 1]];
      for (const tri of [[[u0, v0], [u1, v0], [u1, v1]], [[u0, v0], [u1, v1], [u0, v1]]] as [number, number][][]) prism(ccw(tri.map(([u, v]) => at(u, v))), t + 7.4, t + 15, { roof: Roof.SLAB, plane: through(tri), wc: 0xb4b9ba, rc: 0xa6abae });
    }
    // the small square holes pricked all over the roof
    for (let i = 1; i < 22; i++) for (let j = 1; j < 24; j++) {
      const u = (i + (j % 2) * 0.5) / 23, v = j / 24; if (hash(i, j, 5301) > 0.42 || (u > 0.34 && u < 0.66 && v > 0.34 && v < 0.66)) continue;
      box(...at(u, v), unit(TR[0], TR[1]), 0.7, 0.7, high(u, v) - 0.1, high(u, v) + 0.12, plain(0x6c7478, 0x6c7478, { neon: hash(i, j, 5302) < 0.3 ? 0x36c0cc : undefined }));
    }
    // the kerb of the light well
    for (const [a, b] of [[[0.38, 0.38], [0.62, 0.38]], [[0.62, 0.38], [0.62, 0.62]], [[0.62, 0.62], [0.38, 0.62]], [[0.38, 0.62], [0.38, 0.38]]] as P[][]) limb(at(a[0], a[1]), high(a[0], a[1]) + 0.2, at(b[0], b[1]), high(b[0], b[1]) + 0.2, 0.4, 0xd9dcda, 0x7fe0e8);
    // the walls: the south-west one lifts off the ground towards the south corner, where the door is under it
    const foot = (u: number) => (u < 0.36 ? 0 : u < 0.86 ? ((u - 0.36) / 0.5) * 8 : 0);
    const facade = (a: P, b: P, top: (k: number) => number, low: (k: number) => number, seed: number) => {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 1.3), out: P = [u[1], -u[0]];
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n, q = mix(a, b, k), lo = low(k), hi = top(k);
        box(q[0] - out[0] * 0.3, q[1] - out[1] * 0.3, u, l / n + 0.05, 0.6, t + lo - (lo ? 0 : 0.8), hi, plain(0xf2f4f3, 0xe3e6e5, { neon: 0x176a74 }));
        for (let z = lo + 0.8 + (i % 2) * 0.6; t + z < hi - 0.7; z += 1.25) if (hash(seed, i, Math.round(z * 4)) < 0.4) box(q[0] + out[0] * 0.05, q[1] + out[1] * 0.05, u, 0.62, 0.14, t + z, t + z + 0.6, plain(0x80898e, 0x80898e, { airy: true, neon: hash(seed, i, Math.round(z * 7)) < 0.55 ? 0x5ff0f4 : 0x2a9aa4 }));
      }
    };
    facade(TR[0], TR[1], k => high(k, 0), foot, 5311); facade(TR[1], TR[2], k => high(1, k), () => 0, 5312);
    facade(TR[2], TR[3], k => high(1 - k, 1), () => 0, 5313); facade(TR[3], TR[0], k => high(0, 1 - k), () => 0, 5314);
    // the glass lobby set back under the lifted wall, its column, the doors
    { const p = [at(0.36, 0.15), at(0.86, 0.15), at(0.86, 0.32), at(0.36, 0.32)]; prism(ccw(p), t - 1, t + 8.2, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x1d2830, rc: 0x1d2830 });
      for (let u = 0.4; u < 0.86; u += 0.075) box(...at(u, 0.145), unit(TR[0], TR[1]), 2.6, 0.2, t, t + 4.4, plain(0x6f9bb0, 0x6f9bb0, { neon: 0xffd48a }));
      limb(at(0.68, 0.02), t, at(0.68, 0.02), high(0.68, 0.02) - 0.5, 0.42, WHITE); }
    sign(at(0.03, -0.025), at(0.37, -0.025), t + 5.6, t + 10.4, "TURKIYE", 0x10d8f0, 0x44545c, 0x1f4a54);
    // the summit's mark beside it: a blue and green disc on the south corner
    { const u = unit(TR[0], TR[1]), q = at(0.93, -0.035); for (const [r, c, z] of [[1.7, 0x2f5f9e, 7.6], [1.1, GREEN, 8.2], [0.5, RED, 8.8]]) box(...q, u, r * 1.6, 0.25, t + z - r, t + z + r * 0.4, plain(c, c, { neon: c })); }
    // rusted steel figures on the lawn, sago palms before the door
    for (let k = 0; k < 8; k++) { const q: P = [10703 + k * 4.2 - (k % 2) * 1.5, 14307.5 - k * 1.8 - (k % 2) * 3], z = heightAt(...q); box(...q, [1, 0], 1.2, 1.2, z, z + 0.3, plain(0xe9e4da)); turn(...q, [[z + 0.3, 0.2], [z + 1.4, 0.55], [z + 2.4, 0.25], [z + 2.9, 0.4], [z + 3.3, 0.06]], k % 2 ? 0x8a4a2a : 0x9c5a32); }
    for (let k = 0; k < 7; k++) palm([10722 + k * 2.8, 14296 - k * 1.2], 2.2, 5400 + k, 1.8);
    // glazed marquees and a white peaked tent between the pavilion and hall C
    for (const q of [[10740, 14281], [10747.5, 14277]] as P[]) { const u = unit(TR[0], TR[1]), z = heightAt(...q); for (const c of rect(q, u, 6.6, 6.6)) limb(c, z, c, z + 3, 0.12, WHITE); prism(rect(q, u, 6.6, 6.6), z + 3, z + 3.2, { roof: Roof.PYRAMID, slope: 0.45, wc: WHITE, rc: 0xbfd6de }); }
    canopy(rect([10732, 14283], [0.92, -0.4], 5.5, 5.5), 3, WHITE, { roof: Roof.HIP, slope: 0.6 });

    // ================ halls C and D and the small white hall west of the plaza: rows of little white peaks
    const tents = (p: P[], n: number, m: number, eave: number) => {
      const [a, b, c, d] = p, z = heightAt((a[0] + c[0]) / 2, (a[1] + c[1]) / 2), cell = (u: number, v: number): P => mix(mix(a, b, u), mix(d, c, u), v);
      prism(ccw(p), z - 1, z + eave, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xf0eee8, rc: 0xe9e8e3, bright: true });
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) prism(ccw([cell(i / n, j / m), cell((i + 1) / n, j / m), cell((i + 1) / n, (j + 1) / m), cell(i / n, (j + 1) / m)]), z + eave - 0.2, z + eave + 0.1, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.27, wc: CLOTH, rc: 0xf8f7f3 });
      // the seams of the walls' panels and the eave, on the two sides one sees
      for (const [from, to, k] of [[a, b, n], [b, c, m], [d, a, m]] as [P, P, number][]) {
        const u = unit(from, to), out: P = [u[1], -u[0]]; if (out[1] > -0.2) continue;
        for (let i = 0; i <= k * 2; i++) { const q = mix(from, to, i / (k * 2)); limb([q[0] + out[0] * 0.1, q[1] + out[1] * 0.1], z, [q[0] + out[0] * 0.1, q[1] + out[1] * 0.1], z + eave, 0.1, 0xc9c7c1); }
        limb(from, z + eave, to, z + eave, 0.35, 0xfbfaf6, 0xc9b890);
        for (let i = 1; i < k; i += 2) { const q = mix(from, to, i / k); lamp([q[0] + out[0] * 2.5, q[1] + out[1] * 2.5], 3, false); }
      }
      return { z, cell };
    };
    const c = tents(HALL_C, 16, 7, 6.6), d = tents(HALL_D, 11, 5, 6.6), w = tents(WEST_HALL, 7, 3, 5.2);
    // hall C: the teal portal of climate finance at its west corner, doors and banners along the front
    { const u = unit(HALL_C[0], HALL_C[1]), q = c.cell(0.035, -0.03); box(...q, u, 8, 3, c.z, c.z + 5.6, plain(TEAL, 0x35a7ae, { neon: 0x1f8f96 })); box(...c.cell(0.035, -0.06), u, 3.4, 0.4, c.z, c.z + 3.4, plain(0x24323c, 0x24323c, { neon: 0xffd48a }));
      sign(c.cell(0.004, -0.068), c.cell(0.196, -0.068), c.z + 3.7, c.z + 6.2, "IKLIM FINANSMANI", 0xffffff, TEAL, 0x1f8f96);
      for (const k of [0.25, 0.5, 0.75]) { box(...c.cell(k, -0.008), u, 4.4, 0.4, c.z, c.z + 3.6, plain(0x3a4c58, 0x3a4c58, { neon: 0xffd48a })); box(...c.cell(k + 0.07, -0.008), u, 2.2, 0.3, c.z + 1, c.z + 5.6, plain(GREEN, GREEN, { neon: 0x2f8f62 })); } }
    // hall D: its green portal at the west end, doors and a green banner in front
    { const u = unit(HALL_D[0], HALL_D[1]), q = d.cell(0.03, -0.04); box(...q, u, 6, 3.2, d.z, d.z + 6.2, plain(0x2f7f5a, GREEN, { neon: 0x2f8f62 })); box(...d.cell(0.03, -0.09), u, 3, 0.4, d.z, d.z + 3.2, plain(0x24323c, 0x24323c, { neon: 0xffd48a }));
      for (const k of [0.3, 0.55, 0.8]) box(...d.cell(k, -0.012), u, 4, 0.4, d.z, d.z + 3.4, plain(0x3a4c58, 0x3a4c58, { neon: 0xffd48a }));
      box(...d.cell(0.68, -0.012), u, 9, 0.3, d.z + 3.6, d.z + 5.8, plain(GREEN, GREEN, { neon: 0x2f8f62 })); }
    // the west hall: windows and a door in its long white front
    { const u = unit(WEST_HALL[0], WEST_HALL[1]); for (let k = 0.08; k < 0.95; k += 0.12) box(...w.cell(k, -0.012), u, 1.7, 0.3, w.z + 1.4, w.z + 3, plain(0x40525f, 0x40525f, { neon: 0xffd48a })); box(...w.cell(0.5, -0.02), u, 2.6, 0.4, w.z, w.z + 3.4, plain(0x8a5a3c, 0x8a5a3c)); }
    // ---- between the halls: the walled ramp, air conditioners along the walls, young trees
    { const p = ccw([[10831, 14329], [10838, 14320], [10864, 14309], [10867, 14316]]), z = heightAt(10848, 14318); prism(p, z - 0.5, z + 0.5, plain(0xc9c6bd, 0xb4b1a8)); for (const q of thick([p[0], p[1], p[2], p[3], p[0]], 0.8, false)) prism(q, z - 0.5, z + 1.6, plain(0xdedad0, 0xf0ede4)); }
    for (const q of [[10790, 14338.5], [10818, 14326.5], [10836, 14340], [10806, 14400], [10822, 14393]] as P[]) box(...q, [0.92, -0.39], 5, 2.2, heightAt(...q), heightAt(...q) + 2, plain(0xd9dcdb, 0xb9bfc2));
    for (let k = 0; k < 9; k++) { const q = mix([10790, 14355.5], [10842, 14333.5], k / 8); s.tree(q, 1.5 + hash(k, 5501) * 0.5, "leaf", 5510 + k); }
    // ================ the garden east of the plaza: the honeycomb dome, the white cabin, the food kiosks
    { const z = heightAt(...DOME), prof: P[] = [[0, 8.4], [1.4, 8.2], [3.4, 7.2], [5, 5.4], [6.2, 3], [6.8, 0.3]]; add({ k: "lathe", x: DOME[0], y: DOME[1], prof: prof.map(([a, r]): P => [z + a, r]), tex: Tex.PLAIN, c: 0xeadfc9, seed: 61, neon: 0x7a5a34 });
      for (let i = 0; i + 1 < 5; i++) for (let k = 0; k < 12; k++) { const [a, r] = prof[i], [b, q] = prof[i + 1], odd = i % 2 ? 15 : 0, p0 = polar(DOME, r + 0.1, k * 30 + odd), p1 = polar(DOME, q + 0.1, k * 30 + odd + 15), p2 = polar(DOME, q + 0.1, k * 30 + odd - 15); limb(p0, z + a, p1, z + b, 0.16, 0x8a5a48); limb(p0, z + a, p2, z + b, 0.16, 0x8a5a48); }
      box(DOME[0] - 2.6, DOME[1] - 8, [0.95, -0.31], 3, 1.2, z, z + 2.8, plain(0x4a3a34, 0xeadfc9, { neon: 0xffd48a })); }
    { const u: P = [0.92, -0.39], p = rect([10764, 14378], u, 13, 5.6), z = heightAt(10764, 14378); prism(p, z - 0.5, z + 3, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.45, wc: WHITE, rc: 0xfaf9f6 }); box(10762.5, 14375.2, u, 2, 0.3, z, z + 2.4, plain(0x3a4c58, 0x3a4c58, { neon: 0xffd48a })); }
    for (let k = 0; k < 5; k++) {
      const q = mix([10777, 14383], [10788, 14414], k / 4), z = heightAt(...q), u = unit([10777, 14383], [10788, 14414]), tint = [0xe9883a, TEAL, 0xd9466a, GREEN, 0xf0c33c][k];
      box(...q, u, 3.8, 3, z - 0.3, z + 2.9, plain(WHITE, WHITE)); box(q[0] - u[1] * 1.8, q[1] + u[0] * 1.8, u, 3, 0.5, z + 0.9, z + 1.15, plain(0x8a5a3c)); box(q[0] - u[1] * 1.7, q[1] + u[0] * 1.7, u, 3.8, 1.2, z + 2.5, z + 2.75, plain(tint, tint, { neon: tint }));
      const e: P = [q[0] - 6, q[1] + 1.5]; parasol(e, k % 2 ? WHITE : 0xd9e6dc); table([e[0] + 1.4, e[1] - 0.8], CLOTH, k);
    }
    // ---- north-east: the white square pylon and the little house with a grey-green roof
    { const z = heightAt(10733, 14485); box(10733.5, 14484.5, [0.93, 0.37], 3.4, 3.4, z - 0.5, z + 17, plain(0xf1efe9, 0xdedcd6)); box(10733.5, 14484.5, [0.93, 0.37], 4, 4, z + 17, z + 17.8, plain(STEEL, 0xb9bfc2)); for (let up = 4; up < 16; up += 3.4) box(10734.1, 14482.8, [0.93, 0.37], 1, 0.3, z + up, z + up + 1.8, plain(0x4a5c69, 0x4a5c69, { neon: 0xffd48a })); }
    block(ccw([[10738.8, 14478.6], [10751.6, 14483.6], [10748, 14493.6], [10735.6, 14488.8]]), 4.2, 0xeae6dc, 0x93a596, { roof: Roof.HIP, slope: 0.22, wall: Wall.GLASS });
    // ================ the piazza: golden young trees in their pits, planting in the beds, benches, people
    for (const [i, q] of PITS.entries()) {
      const z = heightAt(...q), tone = hash(i, 5601) < 0.65 ? [0xc8a32e, 0xd8b33a, 0xa88a2a] : [0x5f8f34, 0x74a03e, 0x4d7a2c];
      turn(...q, [[z, 0.16], [z + 2.4, 0.12]], 0x7a5a3c);
      for (let k = 0; k < 7; k++) { const a = hash(i, k, 5602) * 6.28, r = k ? 0.75 : 0, b = z + 2.2 + hash(i, k, 5603) * 2.2; turn(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, [[b, 0.3], [b + 0.5, 0.75], [b + 1.1, 0.55], [b + 1.4, 0.1]], pick(tone, hash(i, k, 5604))); }
    }
    // the gardens' young trees and clumps of flowers, thick between the plaza and the walks
    for (const [n, x0, y0, dx, dy] of [[26, 10699, 14404, 68, 40], [18, 10700, 14362, 62, 30], [16, 10696, 14446, 50, 26], [12, 10668, 14478, 36, 36]] as const) for (let k = 0; k < n * 2; k++) {
      const q: P = [x0 + hash(n, k, 5621) * dx, y0 + hash(n, k, 5622) * dy], z = heightAt(...q);
      if (s.classAt(...q) !== C.LAWN || Math.hypot(q[0] - DOME[0], q[1] - DOME[1]) < 13) continue;
      if (k < n) s.tree(q, 1.1 + hash(n, k, 5623) * 1.1, k % 5 ? "leaf" : "pine", 5630 + k + n); else turn(...q, [[z, 0.9], [z + 0.45, 0.8], [z + 0.7, 0.2]], pick([0xc4503a, 0xe0b040, 0x9a6ab0, 0x6d9a3a, 0x8aa844], hash(n, k, 5624)));
    }
    // ---- the winding steps behind hall C and the round parasols of the terrace under them
    { const steps: P[] = [[10752, 14279.5], [10760, 14278], [10769, 14276], [10776, 14272], [10782, 14268.5], [10791, 14267]];
      walk(steps, 1.1, 0.5, (x, y, dx, dy, run) => { const z = heightAt(x, y), up = 0.15 + 1.4 * Math.max(0, 1 - run / 40); box(x, y, [dx, dy], 0.95, 3.2, z - 0.3, z + up, plain(0xbdb6aa, Math.round(run) % 2 ? 0xd9d3c6 : 0xc9c2b4)); });
      for (const [i, [x, y]] of [[10764.4, 14266.2], [10769, 14264.6], [10773.2, 14264.2], [10778.8, 14262.8], [10784, 14262.2], [10789.2, 14261.5], [10794, 14260]].entries()) { const z = heightAt(x, y), r = i % 3 === 1 ? 1.2 : 2.1; turn(x, y, [[z, 0.1], [z + 2.4, 0.1]], 0xd9dcdb); turn(x, y, [[z + 2.3, r], [z + 2.55, r * 0.9], [z + 3.2, 0.12]], pick([0x8a9ac0, 0xd8a85a, 0xe9e4da], hash(i, 5641))); table([x + 1.4, y - 0.6], CLOTH, i); } }
    for (const [i, p] of BEDS.entries()) { if (i > 4) continue; for (let k = 0; k < 14; k++) { const q = mix(mix(p[0], p[1], 0.1 + hash(i, k, 5611) * 0.8), mix(p[p.length - 1], p[p.length - 2], 0.1 + hash(i, k, 5612) * 0.8), 0.1 + hash(i, k, 5613) * 0.8), z = heightAt(...q); turn(...q, [[z, 0.55], [z + 0.55, 0.7], [z + 1, 0.15]], pick([0x3f7a2c, 0x6d9a3a, 0x8a9a34, 0xa8482f], hash(i, k, 5614))); } }
    for (const [x, y] of [[10626, 14296], [10627, 14312], [10647, 14300], [10667, 14310], [10686, 14296], [10640, 14332], [10672, 14270], [10616, 14336]]) box(x, y, [0.92, -0.39], 2.6, 0.7, heightAt(x, y), heightAt(x, y) + 0.55, plain(0x9a6a42, 0xb98a5c));
    // the red-roofed kiosk among the trees of the south corner, a sign post, a buggy and two vans
    block(rect([10678.5, 14291], [0.98, 0.2], 7, 4), 3, WHITE, 0xb05a3c, { roof: Roof.HIP, slope: 0.4 });
    for (const [x, y] of [[10694, 14345], [10607, 14345]]) { const z = heightAt(x, y); limb([x, y], z, [x, y], z + 3.4, 0.14, STEEL); box(x, y, [1, 0], 2.2, 0.25, z + 2.2, z + 3.6, plain(GREEN, GREEN, { neon: 0x2f8f62 })); }
    s.car(10702, 14372, [0.35, 0.94], 41, 0xf4f4f0); s.car(10705, 14382, [0.35, 0.94], 42, 0xf4f4f0);
    crowd(ccw([[10590, 14262], [10700, 14272], [10690, 14300], [10600, 14325]]), 40, 72); crowd(ccw([[10692, 14340], [10705, 14355], [10712, 14325], [10698, 14310]]), 14, 73);
    crowd(ccw([[10760, 14348], [10790, 14420], [10772, 14430], [10752, 14362]]), 18, 74); crowd(ccw([[10776, 14350], [10850, 14318], [10844, 14308], [10770, 14336]]), 22, 75);
    crowd(ccw([[10560, 14340], [10590, 14345], [10590, 14420], [10560, 14430]]), 16, 76);
    for (const [x, y] of [[10760, 14348], [10800, 14332], [10844, 14310], [10600, 14332], [10625, 14268], [10715, 14396]]) lamp([x, y], 6.5, false);
  },
};
