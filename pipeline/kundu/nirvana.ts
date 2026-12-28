// Nirvana Cosmopolitan (Lara): two 230 m wings joined by a round end towards the sea, rust-brown timber bands outside, glass inside round the
// long glass roof of the atrium; the green sports hall, the long pools, padel and tennis, the blue Atlantis slides, two football pitches, the
// white awnings of the beach and the square pier. Read off satellite images (2026); looks from drone photographs of 2023 to 2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, left, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f4ee, TAWNY = 0xc8956a, ROOF = 0xcfc8ba, DARK = 0x413f41, CANVAS = 0xf4f1ea, GREEN = 0x3f9670;
/** A frame laid on the ground: `s` metres along `u`, `t` metres to its left. */
const frame = (o: P, u: P) => { const v = left(u); return (s: number, t: number): P => [o[0] + u[0] * s + v[0] * t, o[1] + u[1] * s + v[1] * t]; };
const box4 = (f: (s: number, t: number) => P, s0: number, s1: number, t0: number, t1: number): P[] => [f(s0, t0), f(s1, t0), f(s1, t1), f(s0, t1)];

/** The hotel: from the middle of its road end towards the sea, the west face at t = 0, the east one at 65; the round end turns about (193, 33). */
const MU: P = [0.4935, -0.8697], MV = left(MU), m = frame([13314.2, 4199.6], MU);
const round = (r: number, from: number, to: number, n = 20): P[] => Array.from({ length: n + 1 }, (_, k) => { const a = ((from + ((to - from) * k) / n) * Math.PI) / 180; return m(193 + Math.sin(a) * r, 33 - Math.cos(a) * r); });
const WEST_AND_END = ccw([m(0, 0.5), ...round(32.5, 0, 180, 30), ...round(20, 180, 0), m(0, 13)]), EAST = ccw(box4(m, 0, 193, 53, 65.5));
const ATRIUM = ccw([m(5, 13), ...round(20, 0, 180), m(5, 53)]);

/** The long pools along the hall, the pool of the water park and its slides, the padel courts. */
const PU: P = [0.555, -0.832], p = frame([13482, 4111], PU), AU: P = [0.573, -0.819], a = frame([13617.9, 3906.8], AU);
const POOL_A = ccw(box4(p, 0, 38.5, -6.5, 6.5)), POOL_B = ccw(box4(p, 42.5, 82.5, -6.8, 6.8)), PADDLING = ccw([[13469, 4117], [13480, 4122.5], [13484, 4115.5], [13473.5, 4110]]);
const AQUA_POOL: P[] = ccw([[13607.9, 3900], [13627.8, 3913.9], [13651.2, 3880.6], [13631.2, 3866.7]]), SPLASH = curve([a(46, -10), a(50, 8), a(58, 16), a(88, 15), a(91, -6), a(80, -11), a(62, -12)], 4);
/** The swim-up rooms under the terrace and their wavy pool. */
const TERRACE: P[] = ccw([[13428.5, 3978.5], [13511.5, 3983], [13520, 3964.5], [13438, 3960]]), SWIM: P[] = ccw([[13438, 3960], [13520, 3964.5], [13517, 3960], [13507, 3957], [13497, 3954], [13486, 3955.5], [13476, 3955], [13466, 3951], [13457, 3947.5], [13448, 3948.5], [13441, 3953]]);

/** The football pitches, tennis and padel. */
const PITCHES: [P, number, number][] = [[[13536, 3898.2], 103, 63], [[13594.8, 3805.5], 109, 62]], PITCH_U: P = [0.52, -0.854];
const TENNIS: P[] = [[13618.4, 3957], [13638.7, 3928.9], [13659, 3900.8]], PADEL: P[] = [[13569.8, 3938], [13580.8, 3944.6], [13591.8, 3951.2]];

/** Beach: the big awnings east of the pier in nine lines, the smaller ones west of it, the tents of the cabanas further west. */
const AWNINGS: P[] = Array.from({ length: 9 }, (_, c) => Array.from({ length: c < 2 ? 4 : 5 }, (_, r): P => [13692.5 + c * 7.44 - r * 3.75, 3730.8 + c * 4.4 + r * 6.55])).flat();
const NEAR: P[] = [[13654.6, 3735], [13658.8, 3728], [13663, 3722], [13666.7, 3715.5], [13670, 3709.6], [13661, 3738.5], [13665, 3732.5], [13669, 3725.5], [13673, 3718.5], [13676.7, 3713], [13668.8, 3743.8], [13672.5, 3737], [13676.7, 3730], [13681, 3723.5]];
const TENTS: P[] = [[13618.3, 3709], [13622.5, 3701.5], [13627.3, 3695], [13632.3, 3687.5], [13628, 3715.5], [13632.5, 3708], [13637.5, 3701], [13642, 3692.5], [13638.8, 3722], [13642.3, 3713.3], [13647.3, 3706], [13651.2, 3698], [13643.3, 3725], [13647.5, 3717], [13652.5, 3710], [13657, 3701.7], [13652, 3728], [13655.5, 3720.5], [13660, 3713], [13663, 3704.5]];
const PIER_WALK: P[] = ccw([[13686, 3717.3], [13689.6, 3719.6], [13709.3, 3691.2], [13705.7, 3688.8]]), PIER_DECK: P[] = ccw([[13694, 3684.5], [13719.6, 3699], [13731.5, 3680], [13706, 3664.8]]);

export const nirvana: Resort = {
  name: "Nirvana Cosmopolitan", zone: ZONES.nirvana,
  decks: [{ p: ccw([m(-30, -6), m(232, -6), m(232, 72), m(-30, 72)]) }, { p: ccw([[13464, 4112], [13520, 4148], [13565, 4012], [13500, 3990]]) }],
  pools: [{ p: POOL_A }, { p: POOL_B }, { p: PADDLING, c: C.AZURE }, { p: AQUA_POOL }, { p: SPLASH, c: C.AZURE, rim: 0.9 }, { p: SWIM }, { p: arc([13452.8, 4148.5], 3, 0, 345, 20), c: C.AZURE, bathers: false }],
  courts: [
    ...PITCHES.map(([at, l, w]) => ({ kind: "football" as const, at, u: PITCH_U, l, w, round: C.PITCH })),
    ...TENNIS.map(at => ({ kind: "tennis" as const, at, u: [0.586, -0.81] as P, l: 34.6, w: 19.4, round: C.HARD, inner: C.COBALT, fence: 3 })),
    ...PADEL.map(at => ({ kind: "padel" as const, at, u: [0.5, -0.866] as P, l: 20.4, w: 10.8 })),
  ],
  lots: [
    { l: [[13357, 4095], [13374, 4065]], full: 0.8 }, { l: [[13345, 4166], [13356, 4147]], full: 0.6 }, { l: [[13364, 4316], [13388, 4275]], full: 0.55 }, { l: [[13330, 4192], [13340, 4174]], full: 0.4 },
  ],
  edges: [
    // the walls to the road and to the neighbours, hedges along them
    { l: [[13228, 4330], [13292, 4370]], kind: "wall", h: 1.8, c: 0xe6e1d6 }, { l: [[13336, 4370], [13408, 4272], [13524, 4109], [13589, 4022], [13683, 3897], [13745, 3810]], kind: "wall", h: 2, c: 0xe9e4da },
    { l: [[13224, 4305], [13343, 4089], [13455, 3937], [13572, 3765], [13603, 3723]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[13228, 4303], [13346, 4088], [13457, 3937], [13574, 3765], [13604, 3726]], kind: "hedge", h: 2.6, w: 2 },
    { l: [[13394, 4247], [13470, 4141]], kind: "hedge", h: 3, w: 2.4 }, { l: [m(8, 76), m(108, 77)], kind: "hedge", h: 1.6, w: 1.4 }, { l: [m(112, 77), m(172, 79)], kind: "hedge", h: 3, w: 3 }, { l: [[13282, 4246], [13303, 4212], [13323, 4224]], kind: "hedge", h: 1.2 },
    // the glass rail round the park's pool and the netting behind the goals
    { l: [a(-3, -15), a(-3, 13), a(44, 14)], kind: "glass", h: 1.1, c: 0xbfd8dc }, { l: [[13481.5, 3927.5], [13535, 3960]], kind: "fence", h: 5, c: 0x8d979c }, { l: [[13538.5, 3837], [13591.5, 3869.5]], kind: "fence", h: 5, c: 0x8d979c }, { l: [[13595, 3744.5], [13650, 3773.5]], kind: "fence", h: 5, c: 0x8d979c },
  ],
  piers: [{ p: PIER_WALK }, { p: PIER_DECK, rail: true }, { p: rect([13727.8, 3677.5], [0.85, 0.53], 10, 7), rail: true }],
  lamps: [
    [[13300, 4368], [13322, 4346], [13336, 4305], [13342, 4278]], [[13330, 4250], [13346, 4226], [13372, 4224]], [m(10, -20), m(120, -20), m(185, -20)], [m(10, 72), m(170, 72)],
    [[13400, 4020], [13426, 3992]], [[13452, 3940], [13566, 3774]], [[13518, 3992], [13545, 4009]], [[13612, 3977], [13668, 3899], [13708, 3845]],
  ],
  palmRows: [
    [m(8, 71.5), m(60, 72), m(120, 72.5), m(182, 73)], [[13546, 3955], [13593, 3878], [13647, 3792]], [[13522, 4061], [13537, 4040]], [[13633, 3968], [13654, 3939], [13673, 3912], [13686, 3892]],
    [p(-6, -20), p(40, -21), p(86, -20)], [[13392, 4024], [13425, 3990]], [[13688, 3808], [13724, 3830]],
  ],
  palms: [[13348, 4262], [13357, 4265], [13352, 4234], [13444, 4131], [13462, 4154], [13420, 4190], [13520, 3972], [13532, 3977], [13455, 3946], [13441, 3969], [13747, 3798], [13640, 3730]],
  tree: (x, y, r, k) => {
    if ((y < 3790 && x > 13600) || (x > 13628 && x < 13682 && y > 3812 && y < 3878) || (x > 13595 && x < 13636 && y > 3862 && y < 3920)) return null;
    if (x > 13335 && x < 13374 && y > 4226 && y < 4272) return "citrus";
    if (x < 13380 && y < 4210) return k < 0.65 ? "pine" : "leaf";
    if (x > 13540 && x < 13680 && y > 3875 && y < 3990) return k < 0.45 ? "citrus" : null;
    return k < 0.14 && r < 3 ? "palm" : k < 0.5 ? "leaf" : k < 0.72 ? "citrus" : "pine";
  },

  ground({ paint, way, ring }) {
    const poly = (c: number, ...q: P[]) => paint(ccw(q), c);
    // ---- the road end: the court before the doors, the drive round its garden, the white walk, the congress centre's forecourt
    poly(C.KORDON, [13325, 4372], [13358, 4340], [13406, 4272], [13392, 4232], [13375, 4200], m(20, 70), m(230, 70), m(232, -6), m(0, -12), [13283, 4244], [13305, 4262], [13340, 4290]);
    poly(C.PAVERS, [13316, 4266], [13332, 4292], [13348, 4302], [13378, 4260], [13386, 4240], [13376, 4220], [13344, 4212], [13322, 4240]);
    way([[13300, 4374], [13316, 4368], [13320, 4352], [13330, 4330], [13336, 4305], [13341, 4282], [13345, 4268]], 9, C.TARMAC); way([[13340, 4307], [13362, 4272], [13378, 4248]], 7, C.TARMAC);
    const island: P[] = ccw([[13336.5, 4260], [13341, 4268], [13351, 4271], [13367.8, 4250.3], [13371.8, 4240], [13368, 4231], [13359.5, 4228], [13350, 4232], [13340, 4247.6]]);
    ring(island, 1.4, C.PLAZA); paint(island, C.LAWN); paint(arc([13352, 4250], 5, 0, 350, 20), C.BEDS);
    way([[13308, 4262], [13321, 4248], [13334, 4226], [13342, 4208]], 6, C.PLAZA); poly(C.LAWN, [13302, 4210.5], [13280, 4245.5], [13304, 4260], [13325.5, 4225]);
    // ---- the west side: the service road under its trees
    poly(C.CONCRETE, m(2, -2), m(2, -13), m(150, -13), m(190, -6), m(170, -2)); way([m(-8, -20), m(60, -23), m(120, -22), m(168, -20), m(200, -18)], 6.5, C.KORDON); way([m(20, -15), m(150, -15)], 4.5, C.TARMAC);
    poly(C.LAWN, [13384, 4040], [13400, 4052], [13420, 4012], [13408, 3996]); way([[13394, 4047], [13404, 4028], [13418, 4014], [13428, 3996]], 2.2, C.TERRACE);
    // ---- the garden between hotel and hall: lawns, the chess board, the white water feature, the playground
    poly(C.LAWN, [13394, 4236], [13404, 4246], [13497, 4117], [13468, 4106], [13452, 4098], m(100, 70), m(8, 70));
    way([[13408, 4192], [13428, 4202]], 3, C.PLAZA); way([[13432, 4140], [13452, 4147]], 2.2, C.PLAZA);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) paint(rect(frame([13425.5, 4180], [0.83, -0.56])(i * 1.7, j * 1.7), [0.83, -0.56], 1.7, 1.7), (i + j) % 2 ? C.SLATE : C.MARBLE);
    way([[13437, 4168], [13440, 4162], [13446, 4156], [13452, 4149]], 2.4, C.MARBLE); paint(arc([13452.8, 4148.5], 4.8, 0, 345, 20), C.PLAZA);
    paint(curve([[13462, 4140], [13474, 4132], [13481, 4122], [13470, 4117], [13462, 4126]], 5), C.RUBBER); paint(arc([13471, 4129], 4.2, 0, 345, 18), C.SIGNAL); paint(arc([13467, 4121], 3, 0, 345, 16), C.COBALT);
    // ---- the long pools' brown decks, the bar terrace at their sea end, the lanes round it
    poly(C.DECK, p(-4, -17), p(84, -17), p(84, 16), p(-4, 16)); poly(C.SLATE, p(82, -17), p(106, -14), p(108, 30), p(96, 38), p(78, 16), p(82, 0));
    poly(C.PLAZA, p(-10, 20), p(86, 20), p(86, 25), p(-10, 25)); way([p(-6, -19), p(80, -19), [13512, 4012], [13522, 3990]], 2.6, C.KORDON);
    // ---- south of the hotel: the lawn with the restaurant awnings, the terrace over the swim-up rooms, the sunbathing strip below the pool
    poly(C.LAWN, [13409, 4010], [13426, 3990], [13429, 3980], [13511.5, 3984.5], [13520, 3992], [13498, 4030], [13470, 4042], [13452, 4022], [13428, 4024]);
    way([[13420, 3996], [13448, 3990], [13470, 3988], [13486, 3998], [13506, 3990]], 2.2, C.KORDON); way([[13470, 3988], [13468, 3982]], 2.6, C.KORDON);
    paint(TERRACE, C.PAVE);
    poly(C.PAVE, [13437, 3960], [13520, 3964.5], [13522, 3960], [13500, 3948], [13470, 3944], [13452, 3940], [13440, 3950]);
    poly(C.LAWN, [13444, 3944], [13456, 3942], [13472, 3946], [13484, 3948], [13478, 3932], [13463, 3926], [13450, 3938]);
    // ---- the lane along the west edge, the pitches' surrounds
    way([[13426, 3988], [13438, 3960], [13446, 3940], [13500, 3862], [13570, 3760], [13592, 3728], [13606, 3712]], 5, C.CONCRETE);
    poly(C.LAWN, [13480.5, 3896], [13487, 3907], [13491, 3906.5], [13535.5, 3830], [13528.5, 3828]);
    way([[13478, 3928], [13486, 3916], [13494, 3911]], 8, C.KORDON);
    way([[13537, 3961], [13592, 3872], [13651, 3778], [13655, 3766]], 4, C.PLAZA);
    // ---- the park: padel and tennis among lawns, the water park's chequered floor, the yards behind it
    poly(C.LAWN, [13541, 3964], [13567, 3981], [13579, 3981], [13612, 3936], [13600, 3918], [13584, 3897]); way([[13548, 3967], [13578, 3961], [13604, 3928], [13598, 3912]], 2.4, C.KORDON);
    poly(C.PAVE, [13578, 3903], [13612, 3924], [13622, 3918], [13662, 3878], [13690, 3842], [13666, 3816], [13646, 3806], [13622, 3832]);
    poly(C.LAWN, [13646, 3805], [13690, 3832], [13716, 3803], [13693, 3787], [13677, 3769], [13666, 3758], [13648, 3793]);
    paint(rect([13670, 3791], [0.86, 0.51], 15, 11), C.SOIL); paint(rect([13660, 3795], [0.86, 0.51], 12, 10), C.LAWN);
    poly(C.KORDON, [13681, 3846], [13700, 3858], [13730, 3820], [13710, 3802]); way([[13672, 3887], [13690, 3862], [13706, 3852], [13716, 3840]], 3, C.CONCRETE);
    // ---- the beach: boards between the awnings and the tents
    way([[13662, 3748], [13689, 3720], [13686, 3717]], 4, C.BOARDS);
    for (let c = 0; c < 8; c++) way([[13696.2 + c * 7.44, 3732.6 + c * 4.4], [13677.4 + c * 7.44, 3765.4 + c * 4.4]], 1.3, C.BOARDS);
    way([[13677, 3763], [13737, 3798]], 1.8, C.BOARDS); way([[13662, 3756], [13700, 3720]], 1.6, C.BOARDS);
    for (const [q, w] of [[[13612, 3711], [13652, 3735]], [[13617, 3702], [13657, 3726]], [[13622, 3694], [13664, 3718]], [[13627, 3718], [13640, 3694]], [[13638, 3724], [13652, 3700]], [[13649, 3730], [13662, 3708]]] as [P, P][]) way([q, w], 1.2, C.KORDON);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, parasol, lounger, shade, slide, coil, footbridge, solar, plant, playground, fountain, flags, crowd, plain, heightAt, outline, floor, car, on, person } = s;
    const g = Math.max(heightAt(...m(40, 30)), heightAt(...m(180, 30))), up = g + 4.6, top = up + 28.8;
    // ---- the hotel: a glazed ground floor, nine floors of rooms; brown timber bands to the west and round the end, glass to the atrium
    for (const q of [ccw([m(1, 1.5), ...round(31.4, 0, 180, 30), ...round(21, 180, 0), m(1, 12)]), ccw(box4(m, 1, 193, 54, 64.5))]) prism(q, g - 2, up, { wall: Wall.GLASS, wc: 0xd9d4ca, rc: ROOF, floor: 4.6 });
    prism(WEST_AND_END, up, top, { wall: Wall.RIBBON, wc: TAWNY, rc: ROOF, floor: 3.2 });
    prism(EAST, up, top, { wall: Wall.GLASS, wc: 0xc6d2d8, rc: ROOF, floor: 3.2 });
    // the open steel frame round the roof
    for (const l of [[m(0, 0.5), ...round(32.5, 0, 180, 30), m(0, 65.5)], [m(0, 13), ...round(20, 0, 180, 20), m(0, 53)]]) walk(l, 3, 1.5, (x, y, dx, dy) => { rod([x, y], top, [x, y], top + 1.5, 0.08, 0x6a5848); box(x, y, [dx, dy], 3.05, 0.25, top + 1.5, top + 1.8, plain(0x7d6652, 0x8a7460, { airy: true })); });
    // the white stair core in the brown face, the trellis beside it
    for (const [deg, w, h] of [[36, 4.6, 3.4], [128, 3, 1.4]]) { const r = (deg * Math.PI) / 180, q = m(193 + Math.sin(r) * 31.8, 33 - Math.cos(r) * 31.8), u: P = unit(m(193, 33), q); box(q[0], q[1], u, h, w, g - 1, top + h, plain(0xe9e6de, 0xd6d2c8)); }
    for (const deg of [68, 72.5, 77]) { const r = (deg * Math.PI) / 180, q = m(193 + Math.sin(r) * 33.1, 33 - Math.cos(r) * 33.1); rod(q, up, q, top + 0.8, 0.22, 0xd9d4c6); }
    // the lift towers: white shafts standing into the atrium, with their machine rooms over the roof
    for (const sm of [38, 87, 136, 187]) for (const t of [15, 51]) { prism(ccw(box4(m, sm - 4, sm + 4, t - 3.6, t + 3.6)), g - 1, top + 3.4, plain(0xe6e3da, 0xcbc6ba)); box(...m(sm - 1, t), MU, 3.4, 3, top + 3.4, top + 4.6, plain(0xdedad0, 0xb9b4a8)); }
    // the two dark end slabs that carry the hotel's logo and name towards the road
    for (const t of [6.6, 59.4]) { prism(ccw(box4(m, -3.4, 0.4, t - 6.8, t + 6.8)), g - 1, top + 4.6, plain(DARK, 0x5a585a)); }
    // what stands on the two roofs: solar panels to the east, plant to the west
    for (const [s0, s1] of [[6, 30], [46, 78], [96, 128], [146, 178]]) { solar(box4(m, s0, s1, 55, 63.5), top, MV, 2.4); plant(box4(m, s0, s1, 2, 11.5), top, 6, 3100 + s0); }
    plant(ccw([...round(30, 40, 140, 14), ...round(23, 140, 40, 10)]), top, 14, 3150);
    for (const sm of [22, 64, 112, 160]) box(...m(sm, 7), MU, 8, 7, top, top + 2.4, plain(0xd9d5ca, 0xbdb8ac));
    // ---- the atrium: a low glazed hall between the wings, along its middle the ridge of pale glass in a dark grid
    const deck = g + 10.4;
    prism(ATRIUM, g - 2, deck, { wall: Wall.GLASS, wc: 0xc9c4ba, rc: 0x747c80, roof: Roof.FLAT, floor: 3.4 });
    for (let sm = 14; sm < 190; sm += 9.8) for (const [t0, t1] of [[13.5, 24.5], [41.5, 52.5]]) box(...m(sm, (t0 + t1) / 2), MV, t1 - t0, 0.6, deck, deck + 0.35, plain(0x585d61));
    for (let sm = 100; sm < 148; sm += 2.2) box(...m(sm, 19), MV, 11, 0.9, deck + 0.35, deck + 0.7, plain(0x8f9598, 0xa9afb2));
    for (let sm = 150; sm < 178; sm += 4.2) for (const t of [18, 22.6]) box(...m(sm, t), MU, 3.6, 3.8, deck + 0.3, deck + 0.9, plain(0xd9dcda, 0xe9ebe8));
    prism(ccw([m(8, 25), ...Array.from({ length: 9 }, (_, k) => m(174 + Math.sin((k / 8) * Math.PI) * 9, 33 - Math.cos((k / 8) * Math.PI) * 8)), m(8, 41)]), deck, deck + 1.6, { wall: Wall.GLASS, wc: 0x9aa2a4, rc: 0xdcc9a0, roof: Roof.PLAIN, floor: 1.6 });
    for (let sm = 9; sm < 180; sm += 4.4) box(...m(sm, 33), MV, 16.2, 0.45, deck + 1.6, deck + 1.95, plain(0x8a7760));
    for (const t of [25.2, 30.4, 35.6, 40.8]) box(...m(92, t), MU, 168, 0.45, deck + 1.6, deck + 2, plain(0x8a7760));
    for (let t = 16; t < 52; t += 5) box(...m(203, t), MU, 3, 3.6, deck, deck + 0.5, plain(0x454c52, 0x586066));
    // the folded white roof over the doors, the glass lobby under it
    prism(ccw(box4(m, -5, 8, 16, 49)), g - 1, g + 8.6, { wall: Wall.CURTAIN, wc: 0xd9d4ca, rc: ROOF, floor: 4.3 });
    prism(ccw([m(-10, 13), m(14, 13), m(4, 36)]), g + 11.2, g + 11.8, plain(0xe9e6de, 0xeeece6, { roof: Roof.PLAIN }));
    prism(ccw([m(-10, 13), m(4, 36), m(-2, 53), m(-10, 47)]), g + 8.6, g + 9.2, plain(0xe9e6de, 0xdfddd6, { roof: Roof.PLAIN }));
    prism(ccw([m(4, 36), m(14, 13), m(12, 53), m(-2, 53)]), g + 10.2, g + 10.8, plain(0x9fb4bc, 0xb9ccd2, { roof: Roof.PANEL }));
    for (const [q, w] of [[m(-10, 13), m(4, 36)], [m(4, 36), m(14, 13)], [m(4, 36), m(-2, 53)]]) rod(q, g + 11.9, w, g + 11.4, 0.35, 0x4a484a);
    // the long dark canopies against the west face, over the service doors
    for (const [s0, s1] of [[78, 112], [115, 160]]) canopy(box4(m, s0, s1, -8.5, -3), 3.4, 0x6a6e74);
    // ---- the porch over the drive: a long glazed roof with orange lights on white columns, the sign at its road end
    { const q: P[] = ccw([[13321.5, 4250.5], [13332, 4255.5], [13346, 4227.5], [13335, 4223]]), z = heightAt(13333, 4238) + 6, f = frame([13326.8, 4253], unit([13326.8, 4253], [13340.5, 4225.2]));
      for (const t of [-5.2, 5.2]) for (const d of [1, 11, 21, 30]) box(...f(d, t), MU, 0.8, 0.8, heightAt(...f(d, t)) - 0.3, z, plain(WHITE));
      prism(q, z, z + 0.5, plain(0xe9e6de, 0x6d5f54, { airy: true })); for (let i = 0; i < 8; i++) for (const t of [-2.7, 2.7]) box(...f(2 + i * 3.8, t), unit(f(0, 0), f(31, 0)), 3, 4.4, z + 0.5, z + 0.75, plain(0xc98a4c, 0xc98a4c, { airy: true }));
      board(13328, 4251, z + 0.8, "COSMOPOLITAN", 2, 0xffffff, 0x252528); }
    flags([[13318, 4236], [13311, 4248]], 4);
    // ---- the congress centre (Cosmos): dark glass between black columns, flat roofs, rows of skylights, the great frame of tan panels
    { const hall = outline(1203154011), z = heightAt(13285, 4300), Z = z + 10.5;
      prism(hall, z - 2, Z, { wall: Wall.GLASS, wc: 0x4d5258, rc: 0xaca99f, floor: 5.2 });
      prism(ccw([[13236, 4322], [13280, 4349], [13292, 4328], [13251, 4301]]), Z, Z + 2.2, plain(0x77726c, 0xb3b0a6)); for (const q of [[13250, 4322], [13260, 4311]] as P[]) box(...q, [0.86, 0.51], 12, 3, Z + 2.2, Z + 2.7, plain(0x2e3338, 0x3d444a));
      prism(ccw([[13253, 4298], [13279, 4312.5], [13299, 4274], [13275, 4262]]), Z, Z + 0.8, plain(0x8a7e76, 0x9a8c84)); prism(ccw([[13249, 4296], [13255, 4299.5], [13266, 4279], [13260, 4276]]), Z, Z + 1.2, plain(0xa8564a, 0xb8604f));
      { const f = frame([13281, 4351.5], [0.52, -0.855]); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) box(...f(2.5 + i * 5.2, 2.8 + j * 5.6), [0.52, -0.855], 4, 4.4, Z, Z + 1.3, { roof: Roof.PYRAMID, slope: 0.3, wc: 0x6b8088, rc: 0x86a0a8 }); }
      { const u: P = [0.52, -0.855], f = frame([13279.5, 4312], u), W = 32, L = 52;
        for (let i = 0; i <= 10; i++) box(...f((i * L) / 10, W / 2), left(u), W, 0.7, Z + 2.2, Z + 2.8, plain(0x55483e, 0x66564a, { airy: true }));
        for (let j = 0; j <= 6; j++) box(...f(L / 2, (j * W) / 6), u, L, 0.7, Z + 2.2, Z + 2.8, plain(0x55483e, 0x66564a, { airy: true }));
        for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) box(...f(((i + 0.5) * L) / 10, ((j + 0.5) * W) / 6), u, 3.4, 3.6, Z + 2.4, Z + 2.55, plain(0xd9c49a, 0xdfcba2, { airy: true }));
        for (let i = 0; i <= 10; i += 2) for (const j of [0, W / 2, W]) rod(f((i * L) / 10, j), Z, f((i * L) / 10, j), Z + 2.3, 0.14, 0x3b3835); }
      prism(ccw([[13268, 4262], [13297, 4266], [13292, 4253], [13278, 4248]]), z - 1, z + 6, { wall: Wall.GLASS, wc: 0x4d5258, rc: 0x7d8488 });
      // black columns and their beam along the faces to the court, the theatre's name
      for (const [q, w] of [[[13280, 4244], [13313, 4263.5]], [[13314, 4264.5], [13339, 4280]]] as [P, P][]) { for (let k = 0; k <= 6; k++) { const x: P = [q[0] + ((w[0] - q[0]) * k) / 6, q[1] + ((w[1] - q[1]) * k) / 6]; rod(x, heightAt(...x) - 0.2, x, z + 11.4, 0.28, 0x222225); } rod(q, z + 11.4, w, z + 11.4, 0.32, 0x222225); }
      board(13297, 4249, z + 8, "COSMOS", 2, 0xffffff, 0x1c1c1f); }
    // the gatehouse, the sheds along the west wall, the small houses north of the car park
    { const z = heightAt(13297, 4372); prism(ccw([[13288, 4371], [13302, 4379], [13309, 4368], [13295, 4361]]), z + 4.2, z + 5, plain(0x5a5e62, 0x6d7276, { airy: true })); for (const q of [[13292, 4370], [13303, 4376], [13306, 4367], [13296, 4363]] as P[]) rod(q, heightAt(...q), q, z + 4.2, 0.25, 0xe9e6de); }
    for (const [x, y, l, w, c] of [[13229.5, 4307, 29, 10, 0xeeece6], [13270, 4250, 25, 9, 0xf4f2ec], [13285, 4222, 36, 9.5, 0xf4f2ec]]) block(rect([x, y], [0.52, -0.854], l, w), 3.6, 0xd9d4ca, c, { wall: Wall.GLASS });
    for (let k = 0; k < 9; k++) canopy(rect([13244 + k * 2.6, 4290 - k * 4.3], [0.855, 0.52], 8, 3.6), 3, CANVAS);
    block(ccw([[13340, 4320], [13356, 4329], [13360, 4322], [13344, 4313.5]]), 4, 0xe9e4da, 0xf2efe8); block(rect([13350, 4336], [0.52, -0.854], 13, 9), 3.5, 0xd9d4ca, 0xd9dcda, { roof: Roof.METAL });
    // the solar roof over the parked cars, the cooling machines behind it
    { const q: P[] = ccw([[13344, 4311], [13355.5, 4317.5], [13381, 4275], [13369.5, 4268.5]]), z = heightAt(13362, 4293); for (let k = 0; k <= 4; k++) for (const t of [0, 1]) { const w: P = [13345 + k * 6.3 + t * 10, 4310 - k * 10.4 + t * 6]; rod(w, heightAt(...w), w, z + 3.2, 0.14, 0xc3cacd); } prism(q, z + 3.2, z + 3.5, plain(0xc9ced0, 0x8f989c, { airy: true })); solar(q, z + 3.5, [0.855, 0.52], 2.2); box(13362.5, 4293, [0.52, -0.855], 49, 0.8, z + 3.9, z + 4.2, plain(WHITE)); }
    for (let k = 0; k < 3; k++) box(13378 + k * 5, 4297 - k * 7.4, [0.55, -0.835], 6, 3.4, heightAt(13383, 4290), heightAt(13383, 4290) + 2.6, plain(0xc3cacd, 0xe3e6e6));
    // ---- the sports hall: five courts in a row under one long green roof; the tower of four ribbed pillars at its road end
    { const hall = outline(1562793908), z = heightAt(13450, 4185);
      prism(hall, z - 2, z + 9.5, { wall: Wall.SLOTS, wc: 0xe9e5da, rc: GREEN, roof: Roof.VAULT, slope: 0.14, floor: 4.6 });
      for (let k = 0; k < 6; k++) box(...frame([13390, 4266], [0.588, -0.809])(4 + k * 3, -8.5), [0.588, -0.809], 2.2, 2.6, z + 9.5, z + 10.7, plain(0xc3cacd, 0xdfe3e4));
      block(ccw([[13378, 4259], [13386, 4247], [13398, 4255], [13391, 4266]]), 5, 0xeae6dc, GREEN, { wall: Wall.GLASS });
      for (const [k, h] of [[0, 15], [1, 17.5], [2, 20], [3, 22.5]]) { const q: P = [13388.5 - k * 2.3, 4243 + k * 3.6]; box(...q, [0.55, -0.835], 2.4, 2.6, z - 1, z + h, plain(0xcdd4d6, 0xe3e8ea)); for (let v = 3; v < h; v += 2.2) box(...q, [0.55, -0.835], 2.56, 2.76, z + v, z + v + 0.4, plain(0x9fb0b6, 0xb9c6ca)); } }
    // ---- the garden under the hotel's east face: awnings and terraces, the white curve of the water feature, the playground
    for (const [s0, s1, t0, t1, c] of [[20, 46, 66, 71.5, CANVAS], [52, 76, 66.5, 72, 0x9a958c], [82, 96, 66, 70, 0x8d8880], [118, 150, 66, 71, CANVAS], [166, 180, 66, 72, 0xd9cdb8]]) canopy(box4(m, s0, s1, t0, t1), 3.6, c);
    for (let k = 0; k < 10; k++) { const t = -2.4 + k * 0.42, q: P = [13441.5 + Math.cos(t) * 5.4, 4165 + Math.sin(t) * 5.4]; box(...q, [-Math.sin(t), Math.cos(t)], 2.4, 0.8, heightAt(...q), heightAt(...q) + 1.6 - Math.abs(k - 4.5) * 0.18, plain(WHITE)); }
    fountain([13452.8, 4148.5], 2); playground([13468, 4132], 6, 3200); playground([13475, 4121], 3, 3201);
    for (let k = 0; k < 7; k++) { const q: P = [13411 + (k % 3) * 4.5, 4190 - k * 2.4]; table(q, CANVAS, k, 0x6d6259); }
    // ---- the long pools: the white bridge between them, flat dark pergolas over the loungers, the roofed daybeds beyond
    footbridge(p(40.5, -9), p(40.5, 9), 3, 0.5, 0xd9d4ca, WHITE);
    { for (let sm = -2; sm < 80; sm += 10.4) for (const t of [-13.4, 12.6]) canopy(box4(p, sm, sm + 10, t - 2.5, t + 2.5), 3, 0x45494f, { wc: 0x2f3338 }, 0x9aa0a4);
      for (let sm = 1; sm < 80; sm += 2.5) { if (Math.abs(sm - 40.5) < 3) continue; lounger(p(sm, -9), left(PU), sm % 10 < 5 ? 0xf2eee4 : 0xd9d4ca); if (sm % 5 < 3) lounger(p(sm, 9), [PU[1], -PU[0]], 0xf2eee4); } }
    for (let sm = 2; sm < 72; sm += 5.6) { const q = p(sm, 18.2), z = heightAt(...q); box(...q, PU, 2.2, 3.2, z, z + 0.6, plain(0x8a6e58, 0xe9e2d4)); for (const e of [-1.5, 1.5]) rod(p(sm, 18.2 + e), z, p(sm, 18.2 + e), z + 2.6, 0.12, 0x5a4636); box(...q, PU, 3, 4, z + 2.6, z + 2.85, plain(0x6d584a, 0x5a4a40, { airy: true })); }
    for (const [s0, s1, t0, t1] of [[72, 82, 16, 27], [82.5, 90, 19, 28]]) block(box4(p, s0, s1, t0, t1), 4.2, 0xeeebe2, 0xd9d4c8, { wall: Wall.GLASS });
    // the bar at the pools' sea end: dark tables, white parasols, the two white frames of the lounge, the black and white pavilion
    { for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const q = p(84.5 + i * 3, -13 + j * 4.2 + (i % 2)); table(q, 0x5b4e46, 0.6 + i + j, 0x3a3634); }
      for (const [sm, t] of [[93, 9], [98.5, 2]]) { const z = heightAt(...p(sm, t)); for (const [a0, b0, a1, b1] of [[-4, -3, 4, -3], [-4, 3, 4, 3], [-4, -3, -4, 3], [4, -3, 4, 3]]) rod(p(sm + a0, t + b0), z + 3, p(sm + a1, t + b1), z + 3, 0.55, WHITE); for (const e of [-4, 4]) for (const f of [-3, 3]) rod(p(sm + e, t + f), z, p(sm + e, t + f), z + 3, 0.14, 0xc3cacd); box(...p(sm, t), PU, 6, 3.6, z, z + 0.7, plain(0x4a4441, 0x8a6e58)); }
      for (let k = 0; k < 6; k++) parasol(p(88 + (k % 3) * 2.6, 17 + Math.floor(k / 3) * 3), WHITE, 1.5); }
    { const z = block(ccw([[13521, 4008.5], [13531, 4017.5], [13541, 4007], [13531, 3998]]), 4.6, 0x383a3e, 0xf4f2ec, { wall: Wall.GLASS }); prism(ccw([[13520.5, 4008.5], [13531, 4018], [13532.5, 4016.5], [13522, 4007]]), z + 4.6, z + 5.4, plain(0x222225, 0x3a3c40)); }
    block(ccw([[13544, 4028], [13555.5, 4035.5], [13566, 4019.5], [13554.5, 4012]]), 5.6, 0x6d6862, 0x9a9690, { wall: Wall.GLASS, roof: Roof.METAL });
    slats(ccw([[13551, 4038], [13559, 4043], [13569, 4027], [13561, 4022]]), 3.6, 0xd9d4ca, 1.3);
    block(ccw([[13567, 4005], [13577, 4012], [13584, 4001], [13574, 3994]]), 4, 0xe3ded2, 0xe9e5da);
    // the long timber-roofed gallery below the bar
    block(ccw([[13538, 3977], [13574.5, 3999], [13578.5, 3992.5], [13542, 3971]]), 3.8, 0xb9a07a, 0xc9b48e, { wall: Wall.GLASS, roof: Roof.METAL });
    // ---- the four white awnings of the restaurant garden, the house between them with its timber box
    for (const [q, h] of [[[[13422.5, 4007], [13434, 4013.5], [13445.5, 3995], [13434, 3988.5]], 4.2], [[[13441.5, 4005], [13453, 4012], [13467.5, 3989], [13456, 3982]], 4.5], [[[13461, 4022.5], [13472.5, 4029.5], [13486.5, 4007], [13475, 4000]], 4.5], [[[13481, 4017], [13493, 4024], [13507.5, 4001.5], [13495.5, 3994.5]], 4.2]] as [P[], number][]) {
      const f = frame(q[0], unit(q[0], q[3])), l = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), z = q.reduce((n, v) => n + heightAt(...v), 0) / 4 + h, side = Math.sign((q[1][0] - q[0][0]) * left(unit(q[0], q[3]))[0] + (q[1][1] - q[0][1]) * left(unit(q[0], q[3]))[1]);
      canopy(ccw(q), h, 0xf8f6f0, { roof: Roof.VAULT, slope: 0.2 });
      for (let d = 2.6; d < l - 1; d += 3.4) rod(f(d, 0), z + 0.4, f(d, w * side), z + 0.4, 0.12, 0xc3c0b8);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) table(f(3 + i * (l / 3.4), (w * (0.28 + j * 0.44)) * side), CANVAS, i + j);
    }
    { const z = block(ccw([[13446.5, 4021], [13455.5, 4027], [13468, 4006.5], [13459, 4001]]), 4.6, 0xf2efe8, 0xe3dfd4), u = unit([13450, 4022], [13463, 4003]); box(13453, 4015, u, 8, 7, z + 4.6, z + 7.8, { wc: 0xb87a45, rc: 0x8a5c36 }); for (let k = -3; k <= 3; k += 1.5) box(13453 + u[0] * k, 4015 + u[1] * k, u, 0.35, 7.6, z + 7.8, z + 8.2, plain(0xa86c3c)); }
    // ---- the terrace over the swim-up rooms: cabanas, the oval bar; below, nine room fronts and their little decks in the pool
    { const z = Math.min(...TERRACE.map(q => heightAt(...q))), Z = z + 3.6, f = frame([13438, 3960], unit([13438, 3960], [13520, 3964.5]));
      prism(TERRACE, z - 1.5, Z, { wall: Wall.PLAIN, wc: 0xeeebe2, rc: 0xbab2a8 });
      for (let k = 0; k < 9; k++) { const d = 5 + k * 9; box(...f(d, -0.25), unit(f(0, 0), f(1, 0)), 5.6, 0.3, z + 0.3, Z - 0.9, plain(0x41505c)); box(...f(d + 4.4, -0.4), unit(f(0, 0), f(1, 0)), 0.6, 0.6, z, Z - 0.6, plain(WHITE)); box(...f(d, -2.4), unit(f(0, 0), f(1, 0)), 3.4, 2.4, z - 0.2, z + 0.45, plain(0x8a6e58, 0xb99a74)); box(...f(d + 4.4, -5.2), unit(f(0, 0), f(1, 0)), 4.6, 1.4, z - 0.2, z + 0.6, plain(0xc9b8a0, 0x5a8a3a)); }
      box(...f(41, -0.3), unit(f(0, 0), f(1, 0)), 82, 0.6, Z - 0.6, Z + 0.1, plain(0x35353a));
      for (const [q, w] of [[TERRACE[0], TERRACE[1]], [TERRACE[1], TERRACE[2]], [TERRACE[2], TERRACE[3]], [TERRACE[3], TERRACE[0]]]) { const l = Math.hypot(w[0] - q[0], w[1] - q[1]), u = unit(q, w); for (let d = 0; d < l; d += 2.6) { const x: P = [q[0] + u[0] * d, q[1] + u[1] * d]; rod(x, Z, x, Z + 1.1, 0.06, 0xf4f1ea); } rod(q, Z + 1.1, w, Z + 1.1, 0.07, 0xf4f1ea); }
      const gazebo = (q: P, k: number) => { if (!on(q)) return; const u: P = [0.86, 0.51]; for (const e of [-1.6, 1.6]) for (const h of [-1.6, 1.6]) rod([q[0] + u[0] * e - u[1] * h, q[1] + u[1] * e + u[0] * h], Z, [q[0] + u[0] * e - u[1] * h, q[1] + u[1] * e + u[0] * h], Z + 2.4, 0.13, WHITE); box(...q, u, 3.8, 3.8, Z + 2.4, Z + 2.65, plain(0xe3dfd4, 0xf8f6f0, { airy: true })); box(...q, u, 2, 1.8, Z, Z + 0.5, plain(0x8a6e58, k % 3 ? 0xd9d4ca : 0x9a7452)); };
      for (const [k, q] of ([[13445, 3972.5], [13452.5, 3973], [13460.5, 3973.5], [13468.5, 3974.5], [13489, 3976.5], [13498, 3977], [13506, 3977.5], [13448, 3965.5], [13456.5, 3966], [13465, 3966.5], [13473.5, 3967], [13482, 3967.5], [13490.5, 3968], [13499, 3968.5], [13507.5, 3969]] as P[]).entries()) gazebo(q, k);
      turn(13479.5, 3975, [[Z, 3.4], [Z + 1.2, 3.4]], 0x6d584a); turn(13479.5, 3975, [[Z + 3, 4.2], [Z + 3.5, 4.2], [Z + 3.8, 2.4]], 0xf4f2ec);
      for (const k of [0, 1, 2, 3]) rod([13477 + k * 1.7, 3975 - (k % 2) * 2], Z, [13477 + k * 1.7, 3975 - (k % 2) * 2], Z + 3, 0.12, 0xd9d4ca);
      for (let k = 0; k < 8; k++) box(...f(10 + k * 9.6, 9), unit(f(0, 0), f(1, 0)), 4.4, 1.8, Z, Z + 0.45, plain(0x8a7a62, 0x7a5a40));
      for (let k = 0; k < 22; k++) box(...f(3 + k * 3.6, 0.9), MU, 0.8, 0.8, Z, Z + 0.7, plain(0xe9e4da, 0x5a8a3a));
      block(rect([13432.5, 3975], unit([13428, 3978], [13438, 3960]), 9, 4.5), 3.2, 0xf4f2ec, 0xeeece6, { wall: Wall.GLASS }); }
    for (let k = 0; k < 9; k++) lounger([13456 + k * 5.2, 3943.8 + (k > 2 ? 3 : 0) + (k > 4 ? 2 : 0)], [0.1, 1]);
    // ---- the pitches: floodlight masts both sides, stands, the changing rooms along the west lane
    for (const [at, l, w] of PITCHES) { const f = frame(at, PITCH_U); for (const d of [-0.46, -0.16, 0.16, 0.46]) for (const e of [-1, 1]) { const q = f(d * l, e * (w / 2 + 1.6)), z = heightAt(...q); rod(q, z, q, z + 17, 0.22, 0xc3cacd); box(...q, left(PITCH_U), 0.8, 2.6, z + 17, z + 18.6, plain(0xe9ebea, 0xf8f8f4)); } }
    for (const [d, t] of [[-18, 0], [20, 0], [34, 0]]) { const q = frame([13589, 3838], PITCH_U)(d, t), z = heightAt(...q); rod(q, z, q, z + 2.2, 0.1, 0xd9dcdb); }
    for (const [q, l, w, c] of [[[13537, 3820], 19, 6, 0xf2efe8], [[13548, 3802.5], 14, 6.4, 0xd9d4ca]] as [P, number, number, number][]) block(rect(q, PITCH_U, l, w), 3.4, 0xa84c42, c, { wall: Wall.GLASS });
    block(ccw([[13463, 3917], [13470.5, 3906], [13484, 3915], [13477, 3925]]), 4, 0xe9e4da, 0xd9d4ca); canopy(rect([13479, 3903], PITCH_U, 9, 6), 3, CANVAS);
    // ---- the park: nets round the padel courts, the white wall between tennis and pool, loungers on the lawn
    { const f = frame([13575.3, 3952.5], [0.5, -0.866]); for (const t of [-18.6, -5.8, 7, 19.8]) for (let d = -6.4; d <= 14; d += 3.4) rod(f(d + 5, t), heightAt(...f(d + 5, t)), f(d + 5, t), heightAt(...f(d + 5, t)) + 3.2, 0.07, 0x2a2e33); }
    { const l: P[] = [[13604.5, 3952], [13652.5, 3885.5]]; walk(l, 3, 1.5, (x, y, dx, dy) => box(x, y, [dx, dy], 3.05, 0.4, heightAt(x, y) - 0.4, heightAt(x, y) + 2.6, plain(0xf2efe8))); board(13627, 3917, heightAt(13627, 3917) + 5.5, "NIRVANA", 2, 0xffffff, 0x2f5a48); }
    block(outline(1562793909), 4.6, 0xeeebe2, 0xf6f4ee); block(ccw([[13593, 3970], [13601.5, 3976], [13609, 3965.5], [13600.5, 3959.5]]), 3, 0xd9d4ca, 0xd6cfc2);
    for (let k = 0; k < 12; k++) { const q: P = [13576 + (k % 4) * 5.5 + Math.floor(k / 4) * 2, 3928 - (k % 4) * 3.4 - Math.floor(k / 4) * 4.6]; if (k % 2) parasol(q, 0x9a968c, 1.5); lounger([q[0] + 2, q[1] - 1], [0.5, -0.866]); }
    for (let k = 0; k < 10; k++) lounger([13552 + (k % 5) * 5, 3964 - (k % 5) * 2 + Math.floor(k / 5) * 6], [0.5, -0.866]);
    // ---- the water park: white canvas round the pool, the towers and twisting tubes, the three wide flumes down from the pirate ship
    for (let k = 0; k < 4; k++) canopy(rect([13588.5 + k * 8, 3903.5 + k * 4.8], AU, 11, 7), 3.2, CANVAS);
    for (let k = 0; k < 4; k++) canopy(rect(a(27, -20 + k * 6.2), AU, 25, 6), 4.2, k % 2 ? 0xeeece6 : 0xf6f4ee);
    for (const [sm, t, l, w] of [[14, -21, 19, 7], [40, -23, 12, 7], [2, -21, 10, 6]]) canopy(rect(a(sm, t), AU, l, w), 3, 0xc9c6be);
    canopy(box4(a, 2, 42, 13.5, 18.5), 3.2, 0xd6d3ca); canopy(box4(a, 43.5, 47.5, -12, 14), 3.4, 0xd6d3ca);
    for (let sm = 2; sm < 40; sm += 2.6) { lounger(a(sm, 15.8), left(AU).map(v => -v) as P, 0x2f8f8a); if (sm < 12 || sm > 32) lounger(a(sm, -15), left(AU), 0x2f8f8a); }
    { const z = heightAt(...a(68, 0)), at = (sm: number, t: number, h: number): [number, number, number] => [...a(sm, t), h], TUBE = 0x45c4d8, BLUE = 0x2a8ec4, PALE = 0x7fd8e4;
      const tube = (pts: [number, number, number][], c = TUBE, w = 1.8) => slide(pts, c, w, true), spin = (sm: number, t: number, r: number, from: number, n: number, z0: number, z1: number) => coil(a(sm, t), r, from, n, z0, z1);
      // the platforms on blue legs, each with its little dome
      for (const [sm, t, h, c] of [[58, 4, 11, 0x2a8ec4], [66, -3, 9, 0x37b4c8], [71, 7, 13, 0x2a6fb0], [79, 3, 10, 0x37b4c8], [83, -6, 8, 0x2a8ec4], [55, 12, 8, 0x37b4c8], [88, 7, 12, 0x2a6fb0], [63, 11, 12, 0x37b4c8]]) { const q = a(sm, t); for (const e of [-1.6, 1.6]) for (const f of [-1.6, 1.6]) rod(a(sm + e, t + f), z, a(sm + e, t + f), z + h + 2, 0.2, 0x2f6fae); box(...q, AU, 4.2, 4.2, z + h, z + h + 0.4, plain(0x37b4c8, 0xd9c9a0)); turn(...q, [[z + h + 2, 2.6], [z + h + 2.5, 2.3], [z + h + 3.3, 1], [z + h + 3.6, 0.1]], c); }
      for (let sm = 54; sm < 90; sm += 5) rod(a(sm, 1), z + 7, a(sm + 5, 1), z + 7.4, 0.35, 0xd9b45a);
      tube([at(58, 4, 11), ...spin(54, 12, 4, -60, 1.3, 9.5, 5), at(62, 14, 2.6), at(70, 12, 0.6)]);
      tube([at(58, 4, 11), ...spin(53, -1, 4.6, 80, -1.4, 8.6, 3), at(58, -9, 1.4), at(65, -9, 0.6)], BLUE);
      tube([at(63, 11, 12), ...spin(59.5, 8, 3.4, 40, 1.7, 10.5, 4), at(66, 6, 1.5), at(72, 3, 0.6)], PALE, 1.5);
      tube([at(71, 7, 13), ...spin(78, 13, 4.2, 200, 1.5, 11, 6), ...spin(83, 12, 3.6, 180, -1.2, 5, 1.4), at(78, 9, 0.6)]);
      tube([at(71, 7, 13), ...spin(68, -7, 4.4, 90, 1.6, 10, 3.6), at(62, -7, 1.4), at(57, -6, 0.5)], BLUE, 2);
      tube([at(88, 7, 12), ...spin(88, -9, 4.4, 90, -1.5, 9.5, 3), at(82, -9, 1), at(76, -8, 0.5)]);
      tube([at(88, 7, 12), ...spin(84, 4, 4.8, 0, 1.2, 9, 5), ...spin(75, -1, 3.4, 60, -1.4, 4.4, 1.2), at(71, -7, 0.5)], PALE);
      tube([at(79, 3, 10), ...spin(73, -4, 3.2, 40, 2, 8.4, 1.6), at(68, -4, 0.5)], BLUE, 1.5);
      tube([at(66, -3, 9), ...spin(61, -2, 3.6, 0, -1.3, 7.4, 2), at(52, 3, 0.5)], PALE, 1.5);
      tube([at(55, 12, 8), at(50, 10, 5), at(49, 4, 2.4), at(50, -4, 0.5)]);
      // the two tall racing chutes and the low long one with its two whirls
      for (const [t, c] of [[-15.5, 0x4fd0e0], [-20.5, 0x45c4d8]]) { slide([at(92, t, 14), at(84, t, 9.5), at(79, t, 8.6), at(71, t, 3.6), at(65, t, 3), at(57, t, 0.6), at(52, t, 0.4)], c, 3.4); }
      slide([at(91, -22, 12), at(86, -23, 9), ...spin(80, -27, 4, 90, 1, 8, 5.4), ...spin(69, -27.5, 4.4, 30, -1, 4.6, 2.4), at(62, -23, 1.4), at(56, -22.5, 0.8), at(49, -22.5, 0.4)], BLUE, 2.4);
      for (const [sm, t, c] of [[80, -27, 0x1f5f9e], [69, -27.5, 0xe9892c]]) turn(...a(sm, t), [[z + 2, 2.4], [z + 3.4, 1.6], [z + 4.2, 0.2]], c);
      // Poseidon on his tower, the pirate ship, the whale, the pumpkin and the golden ball, the great tipping funnel
      { const q = a(61, 17); box(...q, AU, 3.6, 3.6, z, z + 16, { wall: Wall.BALCONY, wc: 0x37a4c8, rc: 0x5fd0d8, floor: 3 }); turn(...q, [[z + 16, 2.6], [z + 16.6, 2.6]], 0x37b4c8); turn(...q, [[z + 16.6, 1.6], [z + 17.6, 1.2], [z + 19, 0.7], [z + 19.8, 0.9], [z + 20.6, 0.2]], WHITE); const w = a(61, 18.6); rod(w, z + 17, w, z + 22, 0.12, 0xe0b040); rod(a(60, 18.6), z + 21.6, a(62, 18.6), z + 21.6, 0.1, 0xe0b040); }
      { for (const e of [-3, 3]) for (const f of [-2, 2]) rod(a(93 + e, -18 + f), z, a(93 + e, -18 + f), z + 14, 0.25, 0x2f6fae); prism(ccw([a(87.5, -18), a(90, -21.2), a(96, -21), a(97.5, -18), a(96, -15), a(90, -14.8)]), z + 14, z + 16, plain(0x6e4630, 0xa87850)); box(...a(93, -18), AU, 3, 3, z + 16, z + 17.6, { wc: 0x8a5a3a, rc: 0x7a4a2c }); for (const sm of [90.5, 95]) { rod(a(sm, -18), z + 16, a(sm, -18), z + 21, 0.14, 0x5a3a26); box(...a(sm, -18), left(AU), 3.4, 0.2, z + 18.4, z + 20.4, plain(0xe9dfc8, 0xe9dfc8, { airy: true })); } }
      { const q = a(73, 13); rod(q, z, q, z + 18, 0.22, 0x2f6fae); rod(a(71.5, 12.4), z + 18.4, a(75, 13.6), z + 19, 1.1, 0x2a3c50); rod(a(75, 13.6), z + 19, a(76.4, 14), z + 20.6, 0.4, 0x2a3c50); }
      for (const [sm, t, h, r, c] of [[52, 8, 9, 2.2, 0xe9702c], [83.6, 12, 14, 1.6, 0xd9a83c], [88, 2, 11, 1.4, 0xe9892c], [66, -9, 6, 1.3, 0xd9482f]]) { const q = a(sm, t); rod(q, z, q, z + h, 0.18, 0x2f6fae); turn(...q, [[z + h - r, r * 0.3], [z + h - r * 0.6, r * 0.85], [z + h, r], [z + h + r * 0.6, r * 0.85], [z + h + r, r * 0.2]], c); }
      { const q = a(90, 15.5); rod(q, z, q, z + 13, 0.4, 0x2f6fae); turn(...q, [[z + 9, 1], [z + 13, 2.8], [z + 15.4, 3.2]], 0x2a7ec4); turn(...q, [[z + 15.4, 3.3], [z + 15.7, 3.3]], 0x6fd0e0); }
      for (let k = 0; k < 6; k++) { const q = a(61 + k * 3.6, 5 + (k % 2) * 3), h = 14 + (k % 3); rod(q, z + 9, q, z + h, 0.1, 0x2f6fae); rod(q, z + h, a(61.6 + k * 3.6, 5 + (k % 2) * 3), z + h + 1.6, 0.35, k % 3 === 1 ? 0xe58fa8 : 0x5fd8c0); }
      for (let k = 0; k < 9; k++) { const q = a(66 + hash(k, 3210) * 5, 2 + hash(k, 3211) * 4), h = 3 + hash(k, 3212) * 7; turn(...q, [[z + h, 0.6], [z + h + 1, 0.2]], 0xe9fbfd); }
      for (let k = 0; k < 14; k++) { const q = a(50 + hash(k, 3220) * 36, -10 + hash(k, 3221) * 23); turn(...q, [[z, 0.5], [z + 1.1 + hash(k, 3222), 0.12]], 0xdff6f8); } }
    for (let sm = 50; sm < 92; sm += 2.6) lounger(a(sm, 20.5), left(AU).map(v => -v) as P, 0x2f8f8a);
    // ---- behind the slides: the long service house with its striped pergola, the red-roofed children's village, the yard with its stage
    { const h = outline(1562785620), z = heightAt(13683, 3862); prism(h, z - 1.5, z + 4.6, { wall: Wall.GLASS, wc: 0xeeebe2, rc: 0xe3ded2 }); slats(ccw([[13666, 3881], [13673, 3886], [13684, 3871], [13677, 3866]]), 5.4, 0xf4f2ec, 1.5); }
    canopy(rect(a(62, 22), AU, 26, 4.6), 3.2, 0xeeece6);
    block(rect([13687.5, 3873], [0.59, -0.81], 13, 9), 3.6, 0xeeebe2, 0xb5624a, { roof: Roof.HIP, slope: 0.3 }); block(rect([13699, 3856], [0.59, -0.81], 13, 10), 3, 0x8d8880, 0x4a4d52); for (const e of [-2, 1]) rod([13699 + e, 3862], heightAt(13699, 3856) + 3.4, [13707 + e, 3851], heightAt(13699, 3856) + 3.4, 0.45, 0xe9ebea);
    for (const [x, y, l, w] of [[13710, 3846.5, 9, 6.4], [13702, 3833, 21, 6], [13712.5, 3832, 8, 7], [13722, 3827.5, 10, 5.6], [13711, 3822, 8, 7], [13716.5, 3815.5, 8, 7]]) block(rect([x, y], [0.6, -0.8], l, w), 3.2, 0xf4ecdc, 0xb8564a, { wall: Wall.CUBES, roof: Roof.HIP, slope: 0.4 });
    canopy(rect([13704.5, 3842], [0.6, -0.8], 14, 9), 3.6, 0xe9dcc2); canopy(rect([13717, 3824], [0.6, -0.8], 11, 9), 3.6, 0xe9dcc2);
    block(outline(1562785621), 4, 0xeeebe2, 0xf4f2ec);
    for (const [x, y, l, w, h, c] of [[13661, 3808, 11, 8, 3.6, 0x5d6268], [13661, 3826, 14, 9, 3, 0x7a7e83], [13690, 3828, 10, 8, 3.4, 0x8d8880], [13686, 3799, 9, 5, 3, 0xf6f4ee], [13679, 3791.5, 5, 4, 2.6, 0xf6f4ee], [13682, 3787, 7, 4, 2.6, 0xeeece6]]) canopy(rect([x, y], [0.86, 0.51], l, w), h, c);
    { const z = block(rect([13665, 3772], [0.86, 0.51], 13, 10), 3.6, 0xd9d0c0, 0x8d7a66, { wall: Wall.GLASS }); box(13665, 3772, [0.86, 0.51], 13, 0.5, z + 3.6, z + 4.2, plain(0x6d5a4a)); }
    block(rect([13706, 3785], [0.86, 0.51], 12, 10), 3.2, 0x4a4f55, 0x6d7278);
    playground([13690, 3802], 5, 3230); playground([13700, 3808], 4, 3231);
    // ---- the Sea Club: the long white house behind the beach, solar panels on its seaward half, a colonnade and a glass awning to the sea
    { const house = outline(1203154015), z = heightAt(13630, 3740), Z = z + 5.4, u: P = [0.866, 0.5];
      prism(house, z - 1.5, Z, { wall: Wall.GLASS, wc: 0xf4f2ec, rc: 0xefece4 });
      for (let k = 0; k < 5; k++) { const q: P = [13616.5 + k * 9.9, 3732.6 + k * 5.75]; solar(rect(q, u, 10.4, 11), Z, u, 2); box(q[0] + 5.1 * u[0], q[1] + 5.1 * u[1], left(u), 12, 0.5, Z, Z + 0.7, plain(WHITE)); }
      for (let k = 0; k <= 13; k++) { const q: P = [13611 + k * 4.2, 3718 + k * 2.45]; rod(q, heightAt(...q), q, z + 3.6, 0.2, WHITE); }
      for (let k = 0; k < 13; k++) box(13613 + k * 4.2, 3719.2 + k * 2.45, u, 4, 3.6, z + 3.6, z + 3.8, plain(0xbfd8e0, 0xc9e2ea, { airy: true }));
      board(13652, 3741.5, Z + 0.3, "THE SEA CLUB", 1.2, 0x2f3a46, WHITE); }
    for (let k = 0; k < 12; k++) shade([13632 + k * 3, 3724 + k * 1.75], [0.5, -0.866], "bare", CANVAS, 3300 + k);
    // ---- the beach: white awnings over pairs of beds, a row of small parasols before them, tents with beds further west
    const sea: P = [0.5, -0.866], v: P = [0.866, 0.5];
    const awning = (q: P, w: number, d: number, k: number) => { if (!on(q)) return; const z = heightAt(...q), f = frame(q, v); for (const e of [-w / 2 + 0.2, w / 2 - 0.2]) for (const h of [-d / 2 + 0.2, d / 2 - 0.2]) rod(f(e, h), z, f(e, h), z + 2.7, 0.11, 0x8a6e58); prism(box4(f, -w / 2, w / 2, -d / 2, d / 2), z + 2.7, z + 3, plain(0xe3ded2, k % 7 === 3 ? 0xeeeae0 : 0xf8f6f0, { airy: true })); box(...q, v, 0.25, d, z + 3, z + 3.1, plain(0xd6d0c2, 0xd6d0c2, { airy: true })); for (const e of [-w / 4, w / 4]) lounger(f(e, -d / 2 + 0.4), sea, 0xe9e2d4); };
    for (const [k, q] of AWNINGS.entries()) awning(q, 6.6, 5.6, k);
    for (const [k, q] of NEAR.entries()) awning(q, 5.4, 5, k);
    for (let c = 0; c < 9; c++) { const q: P = [13695.9 + c * 7.44, 3724.8 + c * 4.4]; for (const [i, e] of [-1.6, 1.6].entries()) shade([q[0] + v[0] * e, q[1] + v[1] * e], sea, "square", 0xd6ccba, 3400 + c * 2 + i); }
    for (const [k, q] of TENTS.entries()) { if (!on(q)) continue; const z = heightAt(...q), f = frame(q, v); for (const e of [-1.7, 1.7]) for (const h of [-1.7, 1.7]) rod(f(e, h), z, f(e, h), z + 2.5, 0.12, 0xf4f1ea); prism(box4(f, -2.1, 2.1, -2.1, 2.1), z + 2.5, z + 2.8, plain(0xeeeae0, 0xf8f6f0, { roof: Roof.TENT, slope: 0.3, airy: true })); box(...f(0, 1.6), v, 3.8, 0.2, z, z + 2.3, plain(0xf4f1ea)); box(...q, v, 2.4, 1.8, z, z + 0.6, plain(0x8a6e58, 0xf8f6f0)); prism(box4(f, -1.5, 1.5, -4.2, -2.3), z + 1.9, z + 2.1, plain(0xc9bda6, k % 2 ? 0xd6ccb8 : 0xcabfa8, { airy: true })); lounger(f(-0.8, -3.4), sea); lounger(f(0.8, -3.4), sea); }
    for (const [x, y] of [[13604, 3716], [13690, 3741], [13752, 3760]] as P[]) if (on([x, y])) box(x, y, v, 2.2, 2.2, heightAt(x, y), heightAt(x, y) + 2.2, { wc: 0xe9e4da, rc: 0x7d9a8a, roof: Roof.HIP, slope: 0.5 });
    // ---- the pier: a square deck with the orange bar in its middle, parasols of turquoise and straw round the rails, flags
    { const c: P = [13709.8, 3682.4], f = frame(c, unit([13694, 3684.5], [13719.6, 3699])), z = floor(c), u = unit(f(0, 0), f(1, 0));
      box(...f(0, 1), u, 9.4, 5, z, z + 1.2, plain(0x6e4630, 0x9a7452)); for (const e of [-4.8, 4.8]) for (const h of [-1.8, 3.8]) rod(f(e, h), z, f(e, h), z + 3, 0.16, WHITE); box(...f(0, 1), u, 11, 7, z + 3, z + 3.3, plain(0xe0a02c, 0xb9b2a4)); box(...f(0, -2.6), u, 11, 0.4, z + 2.5, z + 3.3, plain(0xe9a82c));
      for (const [k, [d, t]] of ([[-12.5, -7.5], [-8.5, -7.8], [-4.5, -8], [3.5, -8], [11.5, -7.8], [-12.6, -2.5], [-12.6, 2.5], [-12.4, 7.2], [-8, 7.4], [8, 7.4], [12.2, 7], [12.4, 2], [12.4, -3], [7.6, -7.9], [-0.5, -8], [-8.6, -3], [8.4, -3], [-8.4, 3], [8.6, 2.6]] as [number, number][]).entries()) { const q = f(d, t); if (!on(q)) continue; const col = k % 3 ? 0xd8ccb0 : 0x35b6d6; rod(q, z, q, z + 2.3, 0.08, 0xe9e2d4); box(...q, u, 2.6, 2.6, z + 2.3, z + 2.5, { roof: Roof.HIP, slope: 0.3, wc: col, rc: col }); box(...f(d + 1, t), left(u), 1.8, 0.65, z, z + 0.45, plain(0xcfc8ba, 0xf4f1ea)); }
      for (const [k, d] of [-1, 0, 1].entries()) { const q = f(d * 1.6, 4.8); rod(q, z, q, z + 7, 0.09, 0xd9dcdb); box(q[0] + 0.8, q[1], [1, 0], 1.5, 0.08, z + 5.6, z + 6.8, plain(k === 1 ? 0xd23b2e : k ? 0x2f5f9e : 0xf4f4f0, k === 1 ? 0xd23b2e : k ? 0x2f5f9e : 0xf4f4f0, { airy: true })); }
      for (let k = 0; k < 14; k++) { const q = f(-11 + hash(k, 3240) * 22, -6 + hash(k, 3241) * 12); if (on(q) && Math.abs(q[0] - c[0]) > 6) person(q[0], q[1], 3240 + k); }
      for (let d = 4; d < 32; d += 5) for (const e of [-1, 1]) { const q = frame([13687.8, 3718.4], unit([13687.8, 3718.4], [13707.5, 3690]))(d, e * 2.1); rod(q, floor(q), q, floor(q) + 1.1, 0.1, 0x8a6e48); } }
    // ---- cars at the doors, people about
    for (const [x, y, k] of [[13331, 4238, 0], [13352, 4284, 1], [13322, 4346, 2]]) car(x, y, k === 2 ? [0.3, -0.95] : [0.5, -0.866], 3250 + k);
    crowd(ccw([p(0, -16), p(80, -16), p(80, -8), p(0, -8)]), 16, 61); crowd(ccw([p(84, -12), p(100, -12), p(100, 18), p(84, 18)]), 18, 62); crowd(ccw([a(0, -26), a(44, -26), a(44, 16), a(0, 16)]), 22, 63); crowd(ccw([[13345, 4212], [13310, 4250], [13335, 4272], [13362, 4226]]), 10, 64);
    crowd(ccw([[13660, 3712], [13700, 3722], [13740, 3762], [13700, 3790], [13650, 3742]]), 22, 65); crowd(ccw([[13420, 3984], [13510, 3992], [13500, 4024], [13430, 4020]]), 14, 66); crowd(ccw([[13545, 3870], [13630, 3820], [13595, 3760], [13550, 3840]]), 14, 67);
    // the trees of the round-headed row in the drive's garden
    for (const q of offset(ccw([[13336.5, 4260], [13341, 4268], [13351, 4271], [13367.8, 4250.3], [13371.8, 4240], [13368, 4231], [13359.5, 4228], [13350, 4232], [13340, 4247.6]]), -3)) s.tree(q, 2.2, "citrus", Math.round(q[0]));
  },
};
