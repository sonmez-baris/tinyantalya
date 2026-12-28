// Miracle Resort Hotel, Lara: two white stepped crescents back to back under a glass sky bridge, the newer bow of 2026 with its swim-up pool on a
// colonnade, the lobed pool, the amphitheatre, the slide tower and the red-walked gardens down to the green pier. Read off satellite images; looks from photographs of 2024 and 2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf8f6f1, TERRACES = 0xe6dfd1, ROOFS = 0xcbbca6, SEAWARD: P = [0.53, -0.848], ALONG: P = [0.848, 0.53];

/** The lines the three wings are bent along. */
const WEST: P[] = [[13529.5, 4163], [13541, 4159], [13555, 4150], [13568, 4141], [13580, 4127], [13591, 4111], [13599, 4096], [13606, 4080], [13611, 4065], [13611.5, 4052]];
const EAST: P[] = [[13597.5, 4216], [13597, 4200], [13598, 4182], [13603, 4166], [13611, 4152], [13621, 4139], [13633, 4127], [13646, 4116], [13661, 4107], [13672, 4102], [13680, 4101]];
const BOW: P[] = [[13455.5, 4288], [13456.5, 4266], [13461.5, 4244], [13471, 4223], [13483, 4205], [13498, 4190], [13516, 4178]];

/** The two oval pools inside the new bow and the neck between them. */
const UPPER = curve([[13489.5, 4267], [13493, 4272], [13499, 4272.6], [13505, 4269], [13509, 4263], [13510, 4255], [13508, 4249], [13504, 4247], [13500, 4248], [13494, 4252], [13490.5, 4260]], 3);
const LOWER = curve([[13508, 4243], [13515, 4243.5], [13523, 4238.5], [13527, 4231], [13527.5, 4223], [13524, 4219], [13517.5, 4218.5], [13512, 4222], [13508.5, 4230], [13507, 4237]], 3);
/** The big pool: three lobes, the channel under its bridge, the long rectangle. */
const LOBES = curve([[13650, 4047], [13655, 4054], [13662, 4060], [13672, 4060], [13679, 4057], [13684, 4051], [13692, 4051], [13700, 4047], [13707, 4042], [13709, 4033], [13705, 4027], [13704.5, 4019], [13705, 4012], [13708, 4006], [13711, 4007], [13713, 4002], [13708, 3999], [13701, 4001], [13693, 4001], [13689, 3997], [13682, 3996.5], [13675, 4000], [13670, 4005], [13669, 4011], [13668, 4018], [13664, 4022], [13658, 4024], [13653, 4029], [13649.5, 4037]], 3);
const LAP: P[] = ccw([[13708.5, 4006], [13737, 4013], [13757, 3984.5], [13735.5, 3969.5], [13717.5, 3993], [13710.5, 3999]]);
const HEATED: P[] = ccw([[13691, 4095], [13699, 4103], [13708, 4092.5], [13700, 4083.5]]), CANDY = curve([[13712.5, 4075], [13716, 4079], [13720, 4078], [13723, 4073], [13729, 4071], [13731.5, 4066], [13727, 4062], [13722, 4064], [13718, 4068], [13713, 4070]], 3);
const RIVER = curve([[13735, 4058], [13739.5, 4059], [13742, 4055], [13741, 4050], [13744, 4045], [13744.5, 4039], [13749, 4036], [13756, 4035], [13762, 4031], [13763, 4024], [13758, 4018], [13752, 4017], [13746, 4020], [13744.5, 4027], [13740, 4030], [13737, 4034], [13741, 4040], [13737.5, 4045], [13737.5, 4050], [13735, 4053]], 3);
const SPLASH: P[] = ccw([[13760.5, 4007], [13768.5, 4012.5], [13774, 4003], [13766, 3998.5]]), DIVE: P[] = ccw([[13766.5, 3952], [13772.5, 3948.5], [13777.5, 3960], [13772, 3963]]);
const RELAX = curve([[13533, 4126], [13536, 4129.5], [13540, 4128.6], [13545, 4124.5], [13548, 4119], [13550.5, 4113], [13546, 4112.6], [13544, 4113.8], [13543, 4117], [13540.5, 4120.5], [13537, 4122.3], [13533.6, 4124]], 3);
const KIDS_ROUND: P[] = arc([13501.5, 4288], 1, 0, 345, 20).map(([x, y]): P => [13501.5 + (x - 13501.5) * 5.6, 4288 + (y - 4288) * 3.4]);
const LILY = curve([[13692.5, 3905], [13697, 3906], [13698, 3902], [13696, 3899], [13697.5, 3895], [13701.5, 3891], [13699, 3888], [13695, 3893], [13692.5, 3898]], 3);
/** The deck all the water of the aquapark lies in. */
const DECK: P[] = ccw([[13644, 4050], [13650, 4062], [13664, 4067], [13688, 4068], [13692, 4084], [13689, 4096], [13699, 4108], [13712, 4098], [13721, 4083], [13734, 4072], [13742, 4060], [13757, 4040], [13769, 4020], [13779, 4003], [13772, 3988], [13764, 3962], [13752, 3947], [13736, 3960], [13722, 3974], [13706, 3988], [13690, 3992], [13668, 3992], [13652, 4004], [13644, 4028]]);

/** Vaulted white awnings on the beach, each row from end to end. */
const AWNINGS: [P, P][] = [
  [[13764, 3829], [13789.4, 3845]], [[13769, 3823.3], [13798, 3841]], [[13773, 3817.8], [13801.7, 3836]], [[13776.7, 3812], [13806.7, 3831]], [[13780.5, 3806.7], [13809, 3824.4]],
  [[13829, 3874], [13857, 3894.4]], [[13833, 3866.7], [13861.7, 3887]], [[13836.7, 3861.7], [13867.8, 3880.6]], [[13840, 3855.6], [13872, 3873]], [[13844, 3851], [13873, 3869]],
];
const CABANAS: P[] = [[13806.7, 3834.4], [13811.7, 3837.8], [13816, 3840.5], [13812.5, 3829], [13818, 3831], [13821.7, 3827.8], [13825.6, 3847.8], [13830.6, 3851], [13835, 3854.4], [13832, 3840], [13837, 3843.5]];
const PONTOON: P[] = ccw([[13840, 3791], [13853, 3773.5], [13861, 3779.5], [13861.5, 3783.5], [13866.5, 3787], [13869.5, 3785], [13877.5, 3791], [13863.5, 3808.5], [13852.5, 3800.5], [13851, 3802], [13846, 3798.5], [13847, 3796]]);
const GANGWAY: P[] = ccw([[13826.5, 3832], [13830.5, 3835], [13852, 3806], [13853.5, 3799], [13848, 3803]]);
/** White stalls along the garden walks. */
const STALLS: P[] = [[13747, 3937.5], [13760, 3921], [13767.5, 3904], [13775.5, 3892], [13665, 3988], [13706, 3981], [13647, 4026], [13732, 3953]];
const WALKS: P[][] = [
  [[13640, 4058], [13636, 4044], [13643, 4030], [13646, 4006], [13656, 3995], [13668, 3988], [13688, 3987], [13704, 3979], [13714, 3968], [13724, 3958], [13729, 3948], [13729, 3941]],
  [[13735, 3916], [13741, 3909], [13744, 3901], [13737, 3897], [13731, 3893], [13730, 3884], [13728, 3877], [13721, 3871], [13722, 3864], [13730, 3859], [13743, 3861], [13751, 3866], [13762, 3862], [13771, 3862], [13785, 3866]],
  [[13741, 3933], [13746, 3927], [13747, 3919], [13743, 3912], [13736, 3906], [13727, 3903], [13718, 3905], [13710, 3909], [13704, 3908]],
  [[13742, 3949], [13752, 3930], [13758, 3918], [13764, 3909], [13770, 3902], [13774, 3894], [13779, 3886], [13786, 3877], [13795, 3869]],
  [[13766, 3904], [13758, 3897], [13753, 3892], [13752, 3884], [13754, 3877], [13757, 3872], [13765, 3868], [13774, 3870], [13782, 3876]],
  [[13764, 3958], [13770, 3948], [13775, 3936], [13781, 3928], [13786, 3918], [13785, 3908], [13776, 3904], [13770, 3903]],
  [[13796, 3964], [13808, 3957], [13806, 3944], [13805, 3932], [13799, 3920], [13794, 3910], [13797, 3897], [13801, 3888]],
  [[13699, 3896], [13704, 3883], [13707, 3874], [13713, 3868], [13722, 3864]],
  [[13704, 3979], [13703, 3970], [13709, 3962]],
];
const PINES: P[] = [[13522, 4128], [13527, 4121], [13530, 4115], [13534, 4112], [13536, 4105], [13540, 4108], [13541, 4098], [13546, 4103], [13544, 4093], [13551, 4095], [13550, 4086], [13558, 4090], [13556, 4080], [13565, 4086], [13562, 4073], [13571, 4080], [13577, 4073], [13569, 4096], [13560, 4101]];
/** The road behind the gardens, along the wall the neighbour keeps. */
const ROAD: P[] = [[13711.5, 4117], [13725, 4095], [13756, 4047], [13782, 4008], [13810, 3967], [13836, 3927], [13851, 3908], [13861, 3899]];

/** A line bent smooth: how long it is, the point `d` metres along it and `off` to its left, the way it runs there, and a band beside a stretch of it from `lo` to `hi`, its ends rounded. */
interface Spine { length: number; at(d: number, off?: number): P; way(d: number): P; band(a: number, b: number, lo: number, hi: number): P[] }
function spine(s: Stage, line: P[]): Spine {
  const p = s.bend(line.map(([x, y]): [number, number, number] => [x, y, 0]), 5), run = [0];
  for (let i = 1; i < p.length; i++) run.push(run[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const length = run.at(-1)!;
  const at = (d: number, off = 0): P => {
    let i = 1; while (i < p.length - 1 && run[i] < d) i++;
    const l = run[i] - run[i - 1] || 1, ux = (p[i][0] - p[i - 1][0]) / l, uy = (p[i][1] - p[i - 1][1]) / l, t = (d - run[i - 1]) / l;
    return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t - uy * off, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t + ux * off];
  };
  const way = (d: number): P => unit(at(d - 1), at(d + 1));
  const band = (a: number, b: number, lo: number, hi: number): P[] => {
    const r = Math.min((hi - lo) * 0.3, (b - a) / 3), mid: number[] = [];
    for (let d = a + r; d < b - r - 2; d += 7) mid.push(d);
    mid.push(b - r);
    return ccw([...mid.map(d => at(d, lo)), at(b - r * 0.3, lo + r * 0.3), at(b, lo + r), at(b, hi - r), at(b - r * 0.3, hi - r * 0.3), ...mid.toReversed().map(d => at(d, hi)), at(a + r * 0.3, hi - r * 0.3), at(a, hi - r), at(a, lo + r), at(a + r * 0.3, lo + r * 0.3)]);
  };
  return { length, at, way, band };
}

export const miracle: Resort = {
  name: "Miracle", zone: ZONES.miracle,
  decks: [{ p: DECK }],
  pools: [
    { p: UPPER }, { p: LOWER }, { p: ccw([[13503.5, 4247], [13508.5, 4249.5], [13513, 4244], [13508.5, 4241]]), rim: 0 }, { p: KIDS_ROUND, c: C.AZURE }, { p: RELAX },
    { p: LOBES }, { p: LAP }, { p: HEATED }, { p: CANDY, c: C.AZURE, rim: 1.6 }, { p: RIVER, c: C.AZURE }, { p: SPLASH }, { p: DIVE, c: C.AZURE }, { p: LILY, c: C.POND },
  ],
  courts: [
    { kind: "football", at: [13408.5, 4325], u: [0.58, -0.815], l: 70, w: 54, round: C.PITCH, fence: 5 },
    { kind: "tennis", at: [13463.5, 4325.5], u: [0.07, -0.998], l: 27, w: 13, round: C.CLAY, inner: C.CLAY }, { kind: "tennis", at: [13481.5, 4327], u: [0.07, -0.998], l: 27, w: 13, round: C.CLAY, inner: C.CLAY },
    { kind: "basket", at: [13499.5, 4328.5], u: [0.07, -0.998], l: 29, w: 15.5, round: C.CLAY }, { kind: "volley", at: [13761, 3812], u: ALONG, l: 20, w: 12 },
  ],
  lots: [{ l: [[13584, 4211], [13584.5, 4190]], full: 0.7 }, { l: [[13627, 4194], [13645, 4170]], full: 0.45 }],
  edges: [
    { l: [[13337, 4375], [13520, 4125.5], [13640, 3961.5], [13749, 3812.5]], kind: "wall", h: 1.7, c: 0xe9e4da }, { l: [[13340.5, 4374], [13523, 4125], [13643, 3961], [13751, 3814]], kind: "hedge", h: 2.2, w: 1.8 },
    { l: [[13706, 4111], [13750, 4044], [13776, 4004], [13804, 3963], [13830, 3924], [13845, 3904]], kind: "hedge", h: 1.7, w: 2 },
    { l: [[13450, 4306], [13510, 4311], [13507, 4346], [13452, 4343], [13450, 4306]], kind: "fence", h: 4, c: 0x3f6a55 },
    { l: [[13533, 4292], [13538, 4268], [13537, 4225], [13533, 4208], [13546, 4186]], kind: "fence", h: 1.3, c: 0xf4f1ea }, { l: [[13536, 4290], [13540.5, 4268], [13540, 4226], [13536.5, 4211]], kind: "hedge", h: 1.8, w: 2.4 },
    { l: [[13742, 3830], [13759, 3843], [13775, 3855], [13789, 3859]], kind: "hedge", h: 1.4, w: 2.4 }, { l: [[13815, 3871], [13826, 3884], [13840, 3896], [13852, 3900]], kind: "hedge", h: 1.4, w: 2.4 },
    { l: [[13476, 4346], [13462, 4364], [13441, 4372]], kind: "hedge", h: 2 },
  ],
  rows: [
    { l: [...UPPER.filter((_, i) => i % 3 === 0), UPPER[0]], side: -1, step: 3.3, c: 0xefe6d2 }, { l: [...LOWER.filter((_, i) => i % 3 === 0), LOWER[0]], side: -1, step: 3.3, c: 0xefe6d2 },
    { l: [...LOBES.filter((_, i) => i % 2 === 0), LOBES[0]], side: -1, step: 3.9 }, { l: [[13712, 4009], [13737, 4015], [13759, 3984], [13736, 3967], [13716, 3992]], step: 3.9 },
    { l: [...LOBES.filter((_, i) => i % 2 === 0), LOBES[0]].map(([x, y]): P => [x + (x - 13680) * 0.11, y + (y - 4026) * 0.11]), side: -1, step: 2.9, kind: "bare" },
    { l: [[13485, 4236], [13494, 4218], [13506, 4207]], step: 2.9, kind: "bare" }, { l: [[13532, 4218], [13533.5, 4252], [13531, 4274]], side: 1, step: 2.9, kind: "bare" },
    { l: [[13534, 4129], [13541, 4129.5], [13550, 4121], [13552, 4112]], step: 3.4 }, { l: [[13688.5, 4096], [13699, 4107], [13710, 4094]], side: 1, step: 3 },
    { l: [[13779, 3804], [13809.5, 3822.5]], side: -1, step: 3, rows: 2 }, { l: [[13843, 3848.5], [13875, 3868]], side: -1, step: 3, rows: 2 },
  ],
  fields: [
    { p: [[13712, 4018], [13724, 4006], [13736, 4016], [13731, 4031], [13720, 4045], [13708, 4040], [13707, 4024]], u: [0.62, -0.785], dx: 4, dy: 4.6 },
    { p: [[13691, 4060], [13712, 4062], [13732, 4042], [13734, 4052], [13724, 4060], [13708, 4068], [13692, 4070]], u: [0.62, -0.785], dx: 4.4, dy: 4.8 },
    { p: [[13704, 4072], [13712, 4084], [13721, 4078], [13714, 4068]], u: [0.62, -0.785], dx: 3, dy: 3.4, kind: "bare" },
    { p: [[13742, 3963], [13754, 3951], [13764, 3966], [13762, 3980], [13752, 3978]], u: [0.62, -0.785], dx: 4, dy: 4.4 },
    { p: [[13728, 3952], [13737, 3942], [13752, 3950], [13742, 3962], [13734, 3962]], u: [0.62, -0.785], dx: 3, dy: 3.2, kind: "bare" },
    { p: [[13799, 3838], [13812, 3846], [13805, 3857], [13793, 3849]], u: ALONG, dx: 4, dy: 4.2 }, { p: [[13815, 3849], [13834, 3861], [13826, 3874], [13811, 3862]], u: ALONG, dx: 4, dy: 4.2 },
  ],
  piers: [{ p: PONTOON }, { p: GANGWAY }, { p: ccw([[13783.7, 3771], [13786.3, 3773], [13805.5, 3749], [13802.9, 3747]]) }],
  lamps: [ROAD, WALKS[0], WALKS[1], WALKS[3], WALKS[6], [[13538, 4295], [13541, 4260], [13540, 4214], [13547, 4180]]],
  palmRows: [
    [[13796, 3860], [13810, 3842], [13823, 3827]], [[13813, 3868], [13826, 3851], [13838, 3836]], [[13548, 4288], [13551, 4250], [13548, 4222]], [[13640, 4040], [13642, 4022]],
    [[13645, 3999], [13662, 3990], [13686, 3988]], [[13700, 3981], [13716, 3963]], [[13748, 4060], [13776, 4016], [13798, 3982]], [[13690, 4064], [13708, 4053], [13722, 4036]],
    [[13808, 3920], [13812, 3900], [13808, 3888]], [[13478, 4272], [13482, 4238], [13492, 4218], [13508, 4204]],
  ],
  tree: (x, y, r, k) =>
    y < 3846 ? null
    : Math.hypot(x - 13729, y - 3927) < 17 ? (k < 0.3 ? "palm" : null)
    : y < 3960 && x < 13800 ? (k < 0.32 ? null : k < 0.66 ? "palm" : k < 0.78 ? "pine" : "leaf")
    : x < 13600 && y < 4150 ? (k < 0.8 ? "pine" : "leaf")
    : x > 13640 && x < 13772 && y > 3960 && y < 4100 ? (r < 3 && k < 0.7 ? "palm" : null)
    : y > 4340 ? (k < 0.6 ? "pine" : "leaf")
    : k < 0.5 && r < 3 ? "palm" : k < 0.7 ? "pine" : "leaf",

  ground({ paint, way, ring }) {
    // the gate road down to the turning circle under the entrance, the service yard beside it, the road behind the gardens
    paint(ccw([[13536, 4332], [13540, 4292], [13542, 4250], [13544, 4230], [13538, 4214], [13540, 4192], [13547, 4174], [13560, 4166], [13576, 4172], [13586, 4184], [13586, 4214], [13571, 4218], [13566, 4228], [13557, 4256], [13553, 4292], [13556, 4318], [13552, 4330]]), C.TARMAC);
    paint(ccw([[13557, 4288], [13562, 4222], [13582, 4212], [13604, 4214], [13610, 4176], [13652, 4178], [13655, 4190], [13624, 4236], [13600, 4268], [13580, 4288]]), C.PAVERS);
    paint(ccw([[13652, 4166], [13662, 4156], [13690, 4122], [13700, 4126], [13664, 4180], [13652, 4182]]), C.PAVERS);
    way(ROAD, 6, C.TARMAC);
    // the new wing's garden: pale terrace round the ovals, lawn with a walk up to the courts
    paint(ccw([[13479, 4266], [13484, 4282], [13490, 4297], [13503, 4303], [13516, 4298], [13522, 4291], [13534, 4290], [13537, 4258], [13536, 4222], [13530, 4211], [13520, 4202], [13508, 4206], [13497, 4217], [13489, 4232], [13483, 4248]]), C.PLAZA);
    paint(ccw([[13471, 4292], [13474, 4305], [13500, 4307], [13490, 4297], [13480, 4272]]), C.LAWN); way([[13443, 4283], [13463, 4298], [13476, 4302], [13520, 4306], [13538, 4298]], 3, C.KORDON); way([[13476, 4302], [13473, 4286], [13473, 4268]], 2.4, C.KORDON);
    paint(ccw([[13452, 4308], [13509, 4312], [13506, 4344], [13453, 4341]]), C.PITCH); paint(ccw([[13418, 4376], [13430, 4345], [13455, 4344], [13488, 4348], [13480, 4364], [13452, 4372], [13440, 4369]]), C.DUNE);
    paint(ccw([[13338, 4372], [13344, 4366], [13398, 4398], [13390, 4410], [13354, 4414], [13340, 4398]]), C.CONCRETE);
    // behind the wings: the walk under the pines, the relax pool's deck, the little castle square and the chess board
    paint(ccw([[13516, 4136], [13524, 4150], [13542, 4144], [13555, 4132], [13561, 4118], [13556, 4108], [13546, 4108], [13532, 4120]]), C.PLAZA);
    way([[13530, 4118], [13545, 4098], [13556, 4087], [13567, 4078], [13584, 4064], [13593, 4048], [13600, 4040], [13620, 4035], [13634, 4038], [13643, 4030]], 3.2, C.CLAY);
    paint(ccw([[13567, 4067], [13578, 4072], [13591, 4053], [13580, 4045]]), C.CLAY);
    // between the wings and the pool: the café terrace, the lawns with their curved walks
    paint(ccw([[13602, 4108], [13621, 4121], [13638, 4104], [13645, 4094], [13634, 4086], [13627, 4081], [13620, 4088], [13612, 4094]]), C.PLAZA);
    paint(ccw([[13618, 4082], [13626, 4072], [13630, 4046], [13642, 4048], [13646, 4062], [13668, 4068], [13686, 4072], [13680, 4080], [13660, 4080], [13645, 4088], [13630, 4086]]), C.LAWN);
    way([[13633, 4087], [13640, 4078], [13644, 4064]], 3.4, C.KORDON); way([[13686, 4078], [13678, 4072], [13662, 4072], [13646, 4068], [13640, 4058]], 2.4, C.CLAY); way([[13686, 4079], [13690, 4092], [13686, 4106], [13678, 4116], [13670, 4120]], 2.6, C.CLAY);
    // the aquapark's deck, blue rubber round the children's water, the chair terrace beside the theatre
    paint(DECK, C.PLAZA); paint(curve([[13709, 4076], [13716, 4083], [13724, 4080], [13732, 4074], [13735, 4064], [13727, 4058], [13715, 4064], [13709, 4068]], 3), C.COBALT);
    paint(ccw([[13631, 4003], [13646, 4008], [13668, 3984], [13652, 3970], [13640, 3972], [13628, 3990]]), C.KORDON);
    // the theatre's yard, the curved promenade beside it and the gardens' circle
    paint(arc([13679, 3951], 35, 0, 345, 30), C.KORDON); paint(curve([[13705, 3964], [13715, 3961], [13721, 3950], [13719, 3938], [13712, 3932], [13708, 3940], [13709, 3952]], 4), C.PLAZA);
    paint(ccw([[13704, 3930], [13704, 3906], [13716, 3876], [13722, 3862], [13742, 3834], [13790, 3862], [13812, 3870], [13846, 3900], [13808, 3960], [13775, 3992], [13762, 3960], [13736, 3960], [13716, 3964]]), C.LAWN);
    for (const l of WALKS) way(l, 3.6, C.CLAY);
    paint(arc([13729, 3927], 17, 0, 345, 30), C.CLAY); ring(arc([13729, 3927], 14.4, 0, 345, 30), 1.6, C.LAWN); paint(arc([13729, 3927], 11, 0, 345, 24), C.CLAY); paint(arc([13729, 3927], 7.4, 0, 345, 20), C.LAWN); paint(arc([13729, 3927], 3, 0, 345, 12), C.BEDS);
    // the square by the sea with its palms, the round bar's apron, the green carpet to the pier
    paint(ccw([[13806, 3936], [13815, 3922], [13834, 3928], [13840, 3936], [13822, 3957], [13809, 3953]]), C.PLAZA); paint(ccw([[13786, 3928], [13794, 3930], [13806, 3926], [13812, 3916], [13804, 3908], [13792, 3918]]), C.KORDON);
    paint(ccw([[13783, 3872], [13790, 3889], [13804, 3897], [13815, 3884], [13822, 3871], [13812, 3861], [13797, 3861]]), C.CLAY); paint(ccw([[13792, 3858], [13812, 3868], [13840, 3848], [13828, 3832], [13806, 3840]]), C.LAWN);
    way([[13801, 3866], [13807, 3860], [13829, 3832]], 5, C.PITCH);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, seats, footbridge, solar, plant, playground, crowd, plain, cabin, lounger, tower, slide, coil, palm, tree, clear, shade, flags, heightAt, rooms } = s;
    const g = heightAt(13600, 4140);
    const west = spine(s, WEST), east = spine(s, EAST), bow = spine(s, BOW);
    // ---- the two crescents: a glass ground floor, eight decks that step back from both ends, white brims round each
    const crescent = (w: Spine, cutA: number, cutB: number) => {
      const L = w.length;
      prism(w.band(1, L - 1, -9.6, 9.6), g - 2, g + 5, { wall: Wall.CURTAIN, wc: 0xaac2c8, rc: WHITE }); prism(w.band(0, L, -11.3, 11.3), g + 4.5, g + 5.2, plain(WHITE, TERRACES));
      for (let f = 0; f < 8; f++) {
        const a = f * cutA, b = L - f * cutB, z = g + 5.2 + f * 3.2;
        const deck = w.band(a + 0.3, b - 0.3, -10.8, 10.8);
        prism(deck, z, z + 2.4, { wall: Wall.CURTAIN, wc: 0x748b9c, rc: TERRACES }); rooms([...deck, deck[0]], z, 1, 3.2);
        prism(w.band(a, b, -11.2, 11.2), z + 2.3, z + 3.2, plain(WHITE, f === 7 ? ROOFS : TERRACES, { bright: true }));
        for (let d = a + 3; d < b - 2; d += 5.5) { const u = w.way(d); for (const o of [-10.9, 10.9]) box(...w.at(d, o), u, 0.6, 0.3, z, z + 2.3, plain(WHITE)); }
        if (f < 7) for (const [d, e] of [[a + cutA * 0.55, -1], [b - cutB * 0.55, 1]]) {   // the dividers and day beds of each exposed terrace
          const u = w.way(d), n: P = [-u[1], u[0]];
          for (const o of [-4, 4]) box(...w.at(d, o), u, cutA * 0.7, 0.25, z + 3.2, z + 3.9, plain(WHITE));
          for (const o of [-7, 0, 7]) box(...w.at(d + e, o), n, 0.9, 1.9, z + 3.2, z + 3.6, plain(0xd9cdb8, 0xb99a74));
        }
      }
    };
    crescent(west, 6, 4.8); crescent(east, 5.4, 4.8);
    const top = g + 30.8;
    for (const [p, c] of [[[[13574, 4118.5], [13582, 4108], [13595.5, 4117.5], [13588, 4128]], 0xc9b59a], [[[13606.5, 4141], [13616, 4131.5], [13627, 4141], [13620, 4150]], 0xc9b59a]] as [P[], number][]) { prism(ccw(p), top, top + 3, { wall: Wall.PLAIN, wc: WHITE, rc: c }); plant(p, top + 3, 4, 3100 + p[0][0]); }
    solar(west.band(45, 65, -8, 8), top, west.way(55), 2.6); solar(east.band(40, 64, -8, 8), top, east.way(52), 2.6);
    plant(west.band(92, 108, -8, 8), top, 5, 3111); plant(east.band(92, 110, -8, 8), top, 5, 3112);
    // the teal glass of the lift shafts, the bridge between them with its pointed lantern, the braces under it
    { const a: P = [13592, 4119], b: P = [13612.5, 4133.5], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), z = g + 26;
      for (const q of [a, b]) box(...q, [-u[1], u[0]], 7, 3.4, g, g + 33.4, { wall: Wall.CURTAIN, wc: 0x4f8f8c, rc: WHITE });
      box(...m, u, l, 6.6, z - 0.8, z, plain(WHITE)); box(...m, u, l, 5.2, z, z + 3.2, { wall: Wall.CURTAIN, wc: 0x5f9c96, rc: 0x9fc4bc }); box(...m, u, l, 6.4, z + 3.2, z + 3.7, plain(WHITE, 0xdfe6e4));
      const d = ccw([[m[0] - 5 * u[0], m[1] - 5 * u[1]], [m[0] + 5 * u[1], m[1] - 5 * u[0]], [m[0] + 5 * u[0], m[1] + 5 * u[1]], [m[0] - 5 * u[1], m[1] + 5 * u[0]]]);
      prism(d, z - 1, z + 4.4, { wall: Wall.CURTAIN, wc: 0x6fa8a2, rc: WHITE }); prism(d, z + 4.4, z + 4.8, { roof: Roof.PYRAMID, slope: 0.9, wc: WHITE, rc: 0x5f9c96 });
      for (const q of [a, b]) rod(m, z - 4, q, z - 0.8, 0.22, 0xd9dcdb); rod(m, z - 4, m, z - 1, 0.22, 0xd9dcdb); }
    // ---- the glass hall under the bridge: a green roof with a skylight down its middle, vaults stepping up from the entrance
    prism(ccw([[13581.5, 4142], [13605, 4109], [13621, 4120.5], [13596, 4149]]), g - 1, g + 6.4, { wall: Wall.CURTAIN, wc: 0x9fbfb8, rc: 0x5f9a55, roof: Roof.PLAIN });
    for (let k = 0; k < 7; k++) { const q: P = [13591 + k * 3, 4141 - k * 4.3]; box(...q, [-0.81, -0.59], 6.4, 3.2, g + 6.4, g + 7.1, { roof: Roof.GLASSHOUSE, slope: 0.3, wc: 0xd9e4e2, rc: 0xbfd8d8 }); }
    for (const [x, y, l, w, h] of [[13573.5, 4166, 14, 13, 7], [13583, 4152.5, 13, 14, 8.4]]) box(x, y, [0.55, -0.835], l, w, g - 1, g + h, { roof: Roof.VAULT, slope: 0.32, wall: Wall.CURTAIN, wc: 0xb9d0d4, rc: 0x6fa862 });
    // the porch over the drive with the name on it, the flower ring in the turning circle
    { const q: P = [13562.5, 4180], u: P = [0.52, -0.854], z = heightAt(...q); for (const a of [-8, 0, 8]) for (const b of [-4.6, 4.6]) { const c: P = [q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b]; turn(...c, [[z - 0.3, 0.45], [z + 6, 0.45]], 0xe9e4da); }
      box(...q, u, 19, 11.6, z + 6, z + 7.2, plain(WHITE)); box(...q, u, 17.4, 10, z + 7.2, z + 7.35, plain(0x5f9a55)); board(13558.5, 4187.5, z + 7.2, "MIRACLE", 1.2, 0x7a6330, WHITE); }
    { const q: P = [13556.5, 4196], z = heightAt(...q); prism(ccw(arc(q, 7.4, 0, 345, 24)), z - 0.3, z + 0.35, plain(0xd9d4ca, 0x5f8f47)); for (let k = 0; k < 18; k++) { const a = k * 0.349; turn(q[0] + Math.cos(a) * 5.4, q[1] + Math.sin(a) * 5.4, [[z + 0.35, 0.8], [z + 0.9, 0.6]], k % 3 ? 0xc8385a : 0xf4f1ea); } turn(...q, [[z + 0.35, 2.6], [z + 0.9, 2.2], [z + 1.3, 0.4]], 0x3f7a3a); palm([q[0] - 1.6, q[1] + 1], 6); palm([q[0] + 1.8, q[1] - 1], 5); }
    flags([[13546, 4300], [13546.5, 4312]], 4);
    // the arched glass front to the terrace, its white bow with the name
    { const m: P = [13616, 4115.4], u: P = [0.81, 0.586], z = heightAt(...m), H = (t: number) => 5 + 4.6 * Math.sqrt(1 - t * t);
      for (let k = -9; k <= 9; k++) { const t = k / 10, q: P = [m[0] + u[0] * k * 1.05, m[1] + u[1] * k * 1.05]; box(...q, u, 1.1, 1.6, z - 0.5, z + H(t), { wall: Wall.CURTAIN, wc: 0x8fb8cc, rc: WHITE }); box(...q, u, 1.1, 2.6, z + H(t), z + H(t) + 0.8, plain(WHITE, 0xe3e6e6)); }
      for (const e of [-10.6, 10.6]) box(m[0] + u[0] * e, m[1] + u[1] * e, u, 1.4, 2.6, z - 0.5, z + 7, plain(WHITE)); board(m[0] + 0.6, m[1] - 2.2, z + 9.6, "MIRACLE", 1, 0x8a6a2a, WHITE); }
    // café tables between striped flower boxes on the terrace
    for (let i = 0; i < 4; i++) { const a: P = [13609 + i * 6.4, 4103.5 + i * 3.4]; for (let k = 0; k < 4; k++) { const q: P = [a[0] + k * 2.9, a[1] - k * 4.1]; if (!clear(...q, 0.8)) continue; if (i % 2) { box(...q, [0.57, -0.82], 3.6, 1.1, heightAt(...q), heightAt(...q) + 0.7, plain(0xf4f1ea, 0x6f9a4a)); turn(...q, [[heightAt(...q) + 0.7, 0.45], [heightAt(...q) + 1, 0.3]], 0xd05a7a); } else table(q, 0xf4f1ea, k); } }
    { const q: P = [13633, 4090], z = heightAt(...q); turn(...q, [[z, 1.4], [z + 0.8, 1.6]], 0xe9e4da); turn(...q, [[z + 0.8, 1.2], [z + 1.6, 0.3]], 0x3f7a3a); }
    // ---- one-storey wings under white roofs that reach into the garden from both crescents, and the low halls behind
    for (const p of [
      [[13617, 4089], [13627, 4090], [13630.5, 4070], [13631, 4050], [13626, 4042.5], [13606, 4041], [13598, 4048], [13601, 4054], [13619, 4056], [13620, 4072]],
      [[13634, 4098], [13646, 4109], [13662, 4101], [13678, 4097], [13685, 4101], [13684, 4087], [13677, 4079], [13661, 4079], [13646, 4085]],
    ] as P[][]) { prism(ccw(p), g - 1.5, g + 4.6, { wall: Wall.CURTAIN, wc: 0x9fb8b4, rc: WHITE }); prism(ccw(p), g + 4.6, g + 5.2, plain(WHITE, 0xf1efe8)); }
    { const p = ccw([[13512, 4150], [13525, 4153], [13541, 4146], [13554, 4133], [13560.5, 4119], [13555, 4116.5], [13548, 4125], [13539, 4131], [13526, 4135], [13514, 4138]]); prism(p, g - 1.5, g + 4.4, { wall: Wall.CURTAIN, wc: 0x9fb8b4, rc: WHITE }); prism(p, g + 4.4, g + 5, plain(WHITE, 0xf1efe8)); }
    block(ccw([[13555, 4113], [13566, 4121], [13574, 4106], [13565, 4098]]), 4.2, 0xe9e4da, 0x9c9a94);
    for (const [p, h, c] of [
      [[[13607, 4207], [13621, 4206], [13625, 4184], [13612, 4180]], 7, ROOFS], [[[13620, 4166], [13637, 4177], [13651, 4156], [13632, 4140]], 7.4, ROOFS],
      [[[13641, 4141], [13652, 4149], [13665, 4130], [13653, 4122]], 5, 0x8d9094], [[[13658, 4143], [13669, 4152], [13691, 4128], [13680, 4120]], 4.6, 0xf1efe8],
      [[[13660, 4123], [13668, 4128], [13674, 4121], [13666, 4117]], 3.6, 0xf4f2ec], [[[13601, 4229], [13607, 4234], [13617, 4224], [13611, 4219]], 4.4, 0xf1efe8], [[[13625, 4210], [13635, 4216], [13654, 4185], [13644, 4180]], 4.6, 0xf1efe8],
    ] as [P[], number, number][]) { const z = block(ccw(p), h, 0xf0ede6, c); plant(p, z, 3, 3200 + p[0][0]); }
    // the staff park's white tensile roofs
    for (const [x, y, l, w, u] of [[13566, 4261, 32, 4.6, [0.21, -0.978]], [13576.5, 4274, 17, 10, ALONG], [13585, 4261, 24, 10, ALONG], [13587, 4245.5, 30, 10, ALONG], [13591.5, 4231.5, 36, 8.4, ALONG]] as [number, number, number, number, P][]) canopy(rect([x, y], u, l, w), 3.6, 0xf4f2ec, { roof: Roof.METAL });
    // ---- the gate on the road
    canopy(rect([13546, 4325], [0.962, 0.273], 19, 5.4), 5.4, WHITE); block(rect([13534, 4320], [0.962, 0.273], 5, 4), 3.2, 0xf4f1ea, 0xc9c4ba, { wall: Wall.GLASS }); board(13541, 4321.5, heightAt(13546, 4325) + 5.7, "MIRACLE", 1, 0x7a6330, WHITE);
    // ---- the bow of 2026: white columns round the swim-up pool, seven decks stepping down to both ends, a striped crown
    { const w = bow, L = w.length, b = heightAt(13475, 4230);
      prism(w.band(1, L - 1, -11, 10.6), b - 2, b + 7.4, { wall: Wall.BALCONY, wc: 0xd3b494, rc: WHITE, floor: 3.7 });
      for (let d = 3; d < L - 2; d += 6.4) turn(...w.at(d, 16.8), [[b - 0.5, 0.62], [b + 7.4, 0.62]], 0xf4f2ec);
      prism(w.band(0, L, -11.6, 17.8), b + 7.2, b + 8.4, plain(WHITE, 0xf1efe8));
      prism(w.band(4, L - 4, 12.6, 16.4), b + 8.4, b + 8.55, plain(0x2f8fb0, 0x45b4d0));
      for (let d = 18; d < L - 10; d += 22) { const u = w.way(d); box(...w.at(d, 14.5), [-u[1], u[0]], 4.4, 1, b + 8.55, b + 8.75, plain(0xe9e4da)); }
      for (let d = 2; d < L - 2; d += 3) rod(w.at(d, 17.5), b + 9.4, w.at(Math.min(L - 2, d + 3), 17.5), b + 9.4, 0.07, 0xc9d4d6);
      for (let f = 0; f < 7; f++) {
        const a = f * 6.6, e = L - f * 6.2, z = b + 8.4 + f * 3.2;
        const deck = w.band(a + 0.3, e - 0.3, -11, 11);
        prism(deck, z, z + 2.5, { wall: Wall.CURTAIN, wc: f % 2 ? 0x5f7888 : 0x6a8494, rc: TERRACES }); rooms([...deck, deck[0]], z, 1, 3.2);
        for (let d = a + 3; d < e - 2; d += 7) { const u = w.way(d); for (const o of [-11.1, 11.1]) box(...w.at(d, o), u, 0.7, 0.3, z, z + 2.5, plain(WHITE)); }
        prism(w.band(a, e, -11.4, 11.6), z + 2.4, z + 3.2, plain(WHITE, f === 6 ? ROOFS : TERRACES, { bright: true }));
        if (f < 6) { const u = w.way(a + 3.4); box(...w.at(a + 3.4, -0.5), [-u[1], u[0]], 18, 4.6, z + 5.4, z + 5.65, { roof: Roof.VAULT, slope: 0.4, wc: WHITE, rc: 0xf6f4ee }); for (const o of [-9, 8]) rod(w.at(a + 3.4, o), z + 3.2, w.at(a + 3.4, o), z + 5.5, 0.14, WHITE);
          const v = w.way(e - 3); for (const o of [-6, 1, 8]) box(...w.at(e - 3, o), [-v[1], v[0]], 0.3, 4.4, z + 3.2, z + 3.9, plain(WHITE)); }
      }
      const c = w.band(41, L - 39, -8.6, 8.4); prism(c, b + 30.8, b + 34, { wall: Wall.BANDS, wc: 0xa8917c, rc: ROOFS, floor: 1.6 }); plant(c, b + 34, 9, 3300); plant(w.band(44, L - 46, -7, 7), b + 34, 5, 3301); }
    // the stair tower where the bow meets the old house, the flat roofs joining them
    { const p = ccw([[13509, 4177], [13520, 4193], [13536, 4187], [13541, 4171], [13529, 4154], [13519, 4146], [13508, 4165]]); block(p, 7.6, WHITE, 0xf1efe8, { wall: Wall.GLASS }); block(rect([13520.5, 4183], [0.8, 0.6], 8, 7), 14, WHITE, ROOFS, { wall: Wall.PLAIN }); }
    // the pool bar: a curved white house, square cream parasols before it
    { const p = ccw([[13517.5, 4280], [13525, 4287.5], [13531.5, 4278.5], [13534.8, 4261.5], [13526, 4260.5], [13524, 4273]]); block(p, 3.8, WHITE, 0x9a9c9c, { wall: Wall.GLASS }); for (const [x, y] of [[13512, 4277], [13516, 4272], [13519, 4267], [13521.5, 4262], [13516.5, 4263], [13514, 4268], [13510, 4272.5]]) canopy(rect([x, y], [0.8, -0.6], 3.8, 3.8), 2.6, 0xf2ead8, { roof: Roof.TENT, slope: 0.35 }); }
    footbridge([13504.5, 4241], [13515, 4248.5], 3, 0.6, 0x9a7352);
    for (const [x, y] of [[13528, 4245], [13499, 4238.5]] as P[]) { turn(x, y, [[heightAt(x, y) - 0.2, 2.2], [heightAt(x, y) + 0.4, 2.2]], 0x6f9a4a); palm([x, y], 6.5); }
    { const q: P = [13501.5, 4288], z = heightAt(...q); turn(...q, [[z, 0.2], [z + 1.8, 0.2]], 0xe9e4da); turn(...q, [[z + 1.7, 1.6], [z + 2, 1.5], [z + 2.5, 0.1]], 0x3f9fd0); }
    // ---- the castle play square with its round turrets, the giant chess board
    for (const [x, y] of [[13568, 4067], [13578.5, 4071.5], [13590.5, 4053], [13580, 4045.5]] as P[]) { const z = heightAt(x, y); turn(x, y, [[z - 0.3, 1.7], [z + 2.8, 1.7]], 0xb9735a); turn(x, y, [[z + 2.8, 2.1], [z + 3.1, 2.1], [z + 5, 0.15]], 0x8a4a3a); }
    playground([13579.5, 4059], 6, 3400);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = 13586 + i * 1.3 - j * 0.2, y = 4040 + j * 1.3 + i * 0.2; box(x, y, [0.99, 0.15], 1.3, 1.3, heightAt(x, y), heightAt(x, y) + 0.08, plain((i + j) % 2 ? 0x3a3f46 : 0xf4f1ea)); }
    for (const q of [[13583, 4040], [13587, 4047], [13591, 4042]] as P[]) turn(...q, [[heightAt(...q), 0.45], [heightAt(...q) + 1.4, 0.2]], 0xf4f1ea);
    // ---- the big pool: the palm island in its lobes, the two blue bridges
    { const q: P = [13677, 4028], z = heightAt(...q); prism(ccw(arc(q, 7.2, 0, 345, 24)), z - 0.3, z + 0.35, plain(0xf4f1ea, 0xe3ddd0)); turn(...q, [[z + 0.35, 4.4], [z + 0.7, 4.2]], 0x5f8f47); palm([13675.5, 4029], 9); palm([13679, 4026.5], 7.5); palm([13678, 4030.5], 6); }
    footbridge([13663.5, 4017], [13672.5, 4024], 3.2, 0.7, 0x3f5f9a, 0xf4f1ea); footbridge([13706, 3998.5], [13712.5, 4007.5], 3.6, 0.6, 0x3f5f9a, 0xf4f1ea);
    // ---- the heated pool's white pergola, the candy splash's toys
    slats(rect([13693.5, 4101.5], [0.707, 0.707], 12, 3.6), 3, WHITE, 1.2);
    { const z = heightAt(13720, 4071), C_ = [0xe8486a, 0xf0c33c, 0x3f9a4f, 0x8a4fa8, 0x2f8fd0, 0xe8762a]; for (let k = 0; k < 9; k++) { const x = 13715 + k * 1.8, y = 4075.5 - k * 1.1 + (k % 2) * 2 - 1; turn(x, y, [[z, 0.16], [z + 1.2 + (k % 3) * 0.6, 0.16]], 0xf4f1ea); turn(x, y, [[z + 1.2 + (k % 3) * 0.6, 0.9], [z + 1.6 + (k % 3) * 0.6, 0.7], [z + 1.9 + (k % 3) * 0.6, 0.1]], C_[k % 6]); }
      slide([[13717, 4073, 2.1], [13715, 4070, 1], [13716, 4067, 0.3]], 0xe8689a, 0.9); slide([[13723, 4070, 2.1], [13726, 4069, 1], [13728, 4066, 0.3]], 0xf0c33c, 0.9); }
    // ---- the children's pool: the white pyramid tent at its head, a slide fort, the play tower standing in the round end
    canopy(rect([13739.5, 4057.5], [0.62, -0.785], 10.5, 10.5), 4.2, 0xf6f4ee, { roof: Roof.TENT, slope: 0.6 });
    { const z = heightAt(13732, 4040); tower([13731, 4039.5], [0.8, 0.6], 4.4, 3.6, 0, 0x2f6fae); tower([13727.5, 4042.5], [0.8, 0.6], 3, 2.6, 0xd9482f, 0xf0c33c); slide([[13732, 4039, 3.6], [13736, 4037, 2], [13741, 4035.5, 0.3]], 0x3fae49, 3); slide([[13731, 4038, 3.6], ...coil([13733, 4033.5], 3, 150, 0.9, 2.8, 0.8), [13741, 4031, 0.3]], 0xe8762a, 1.2);
      const q: P = [13754, 4027]; turn(...q, [[z, 2.4], [z + 0.3, 2.4]], 0xe0b880); for (const e of [-1.2, 1.2]) for (const f of [-1.2, 1.2]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 3.6, 0.16, 0xf4f1ea); box(...q, [1, 0], 3.2, 3.2, z + 2.2, z + 2.5, plain(0x2f8fd0)); turn(...q, [[z + 3.6, 2.4], [z + 4, 2.2], [z + 5.4, 0.15]], 0xd23b2e);
      slide([[13753, 4026, 2.5], [13749.5, 4025, 1.2], [13748, 4022, 0.3]], 0xe8489a, 1.1, true); slide([[13755, 4028, 2.5], [13758.5, 4029, 1.2], [13759, 4025, 0.3]], 0xf0c33c, 1); slide([[13754, 4026, 2.5], [13755, 4022.5, 1], [13752.5, 4020.5, 0.3]], 0x2f8fd0, 1); }
    // ---- the space tower: white steel with its astronauts and rockets, coils of green, yellow and blue, five racing lanes
    { const q: P = [13781, 3981], z = heightAt(...q);
      for (const e of [-3.6, 3.6]) for (const f of [-3.6, 0, 3.6]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 11, 0.24, 0xf4f4f0);
      for (const h of [4, 7.7, 11]) box(...q, [1, 0], 8.4, 8.4, z + h - 0.3, z + h, plain(0xe9ebea));
      for (const h of [4, 7.7]) for (const f of [-4.2, 4.2]) rod([q[0] - 4.2, q[1] + f], z + h + 1, [q[0] + 4.2, q[1] + f], z + h + 1, 0.1, 0xd9dcdb);
      for (const e of [-3, 3]) for (const f of [-3, 3]) rod([q[0] + e, q[1] + f], z + 11, [q[0] + e, q[1] + f], z + 13.4, 0.12, 0xf4f4f0);
      box(...q, [1, 0], 8, 8, z + 13.4, z + 13.8, plain(WHITE, 0xf4f4f0));
      for (const [e, f, c] of [[-3.4, -3.4, 0xd23b2e], [0, -3.6, 0x8d9aa4], [3.4, -3.4, 0xd23b2e], [-3.4, 3, 0x3f9a4f], [3.4, 3, 0x2f6fae], [0, 1, 0xf0c33c]]) { turn(q[0] + e, q[1] + f, [[z + 13.8, 0.35], [z + 14.8, 0.75], [z + 15.6, 0.45], [z + 16.1, 0.1]], c); }
      slide([[13779, 3984, 7.7], ...coil([13777.5, 3990], 4.6, -80, 1.25, 6.6, 1.4), [13772, 3999, 0.5], [13769, 4004, 0.3]], 0x3fae49, 1.6);
      for (const [i, c] of [0xf4f1ea, 0xe8662a, 0xd23b2e, 0xf0c33c, 0x8a4fa8].entries()) { const o = (i - 2) * 1.15; slide([[13778 + o * 0.86, 3982 + o * 0.51, 7.7], [13773.5 + o * 0.86, 3989.5 + o * 0.51, 4.4], [13771.5 + o * 0.86, 3993 + o * 0.51, 3.3], [13766.5 + o * 0.86, 4001 + o * 0.51, 0.4]], c, 0.95); }
      slide([[13781, 3978, 11], ...coil([13780, 3971], 4.2, 90, 1.4, 9.4, 5), ...coil([13778.5, 3962], 3.8, 70, -1.2, 4.2, 1.2), [13774.5, 3958, 0.8], [13772, 3954.5, 0.4]], 0xf0bb1c, 1.9, true);
      slide([[13784, 3980, 11], ...coil([13790.5, 3975], 4.4, 130, -1.3, 9.6, 6), ...coil([13789.5, 3965], 4.4, 80, 1.3, 5.2, 1.6), [13782, 3962, 1], [13775, 3956, 0.4]], 0x2f8fd0, 1.9, true);
      slide([[13778, 3979, 7.7], [13775.5, 3971, 4], [13772, 3962, 1.4], [13770, 3957, 0.4]], 0x7a6ab0, 1.5);
      turn(13788, 3962, [[z + 3, 2.6], [z + 4.2, 3], [z + 5.4, 1], [z + 6, 0.2]], 0x9a7ac0); }
    // ---- the amphitheatre: blue and white rows, yellow aisles, a canvas ring behind, the stage under its dark shell
    { const q: P = [13679, 3951], z = heightAt(...q);
      seats(q, 8.5, 24, 2, 196, 10, 0x9fbfe4, 0.45);
      for (const deg of [50, 99, 148]) for (let k = 0; k < 10; k++) { const a = (deg * Math.PI) / 180, r = 9.3 + k * 1.55; box(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, [Math.cos(a), Math.sin(a)], 1.55, 1.1, z + 0.45 * (k + 1), z + 0.45 * (k + 1) + 0.12, plain(0xe0b83a)); }
      for (let k = 0; k < 14; k++) { const a = 8 + k * 10.6, p = ccw([...arc(q, 25.5, a, a + 10, 2), ...arc(q, 33, a, a + 10, 2).reverse()]); prism(p, z + 5.4, z + 5.7, { roof: Roof.PLAIN, wc: 0xd9c9a8, rc: k % 2 ? 0xe3d6b8 : 0xd3c2a0, airy: true }); for (const r of [25.8, 32.6]) { const w: P = [q[0] + Math.cos((a * Math.PI) / 180) * r, q[1] + Math.sin((a * Math.PI) / 180) * r]; rod(w, z - 0.2, w, z + 5.5, 0.16, 0x8a6a4a); } }
      prism(ccw(arc([13679.5, 3950], 7.6, 180, 360, 14)), z - 0.4, z + 1, plain(0x6a6460, 0xb98a5c));
      prism(ccw(arc([13680.5, 3943], 7, 0, 345, 18)), z + 6.4, z + 7.1, { roof: Roof.PLAIN, wc: 0x55524e, rc: 0x6a665f }); for (let a = 0; a < 6; a++) { const w: P = [13680.5 + Math.cos(a * 1.047) * 6.4, 3943 + Math.sin(a * 1.047) * 6.4]; rod(w, z, w, z + 6.4, 0.2, 0x8a847a); }
      for (const [x, y, l, w, h] of [[13662, 3940, 8, 7, 6], [13697, 3949.5, 8, 7, 6], [13682, 3934.5, 13, 7, 4.2], [13670, 3936, 6, 6, 3.6]]) block(rect([x, y], [0.97, 0.24], l, w), h, 0xe9dfcc, 0x9c8f7c);
      canopy(rect([13685, 3926.5], [0.97, 0.24], 7, 5), 3, 0x8a6a4a, { roof: Roof.HIP, slope: 0.4 }); }
    // the white gazebo and the rows of tables on the chair terrace
    cabin([13631.5, 4001], [0.6, -0.8], 8, 0xf4f1ea, false);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) { const q: P = [13637 + i * 2.6 + j * 2.4, 3991 + i * 1.7 - j * 3.4]; if (q[0] > 13633 && clear(...q, 0.8)) { turn(...q, [[heightAt(...q), 0.5], [heightAt(...q) + 0.75, 0.5]], 0xf8f6f0); box(q[0] + 0.9, q[1] + 0.3, ALONG, 0.5, 0.5, heightAt(...q), heightAt(...q) + 0.55, plain(0xe9e2d4)); } }
    // ---- the gardens: the long curved arbour, the pavilion restaurant and its pond, the little stalls
    { const a = spine(s, [[13708.5, 3933], [13707.5, 3925], [13710, 3917], [13717.5, 3910]]), p = a.band(0, a.length, -3.6, 3.6), z = heightAt(13710, 3922); prism(p, z + 3.2, z + 3.6, { roof: Roof.PLAIN, wc: WHITE, rc: 0xf4f2ec }); for (let d = 1; d < a.length; d += 4) for (const o of [-3, 3]) rod(a.at(d, o), z - 0.3, a.at(d, o), z + 3.2, 0.14, 0xd9d4ca); }
    { const p = ccw([[13705, 3884], [13707, 3896], [13726, 3892], [13723.5, 3877], [13714, 3878], [13713.5, 3882]]), z = block(p, 4.4, WHITE, 0xf1efe8, { wall: Wall.GLASS, roof: Roof.METAL }); box(13716, 3887.5, [0.98, -0.2], 17, 0.4, z, z + 0.5, plain(0xb9a88e)); canopy(rect([13710.5, 3878], [0.98, -0.2], 9, 6), 3, 0xe9e2d4); }
    footbridge([13725, 3888], [13733, 3880], 2.6, 0.5, 0x9a7352, 0x7a5a3c);
    for (const q of STALLS) canopy(rect(q, [0.57, -0.82], 4.8, 3.4), 2.8, 0xf4f2ec, { roof: Roof.HIP, slope: 0.3 });
    for (const [x, y] of [[13741, 3890], [13779, 3865]] as P[]) cabin([x, y], [0.6, -0.8], 4.4, 0x8a6a4a, false);
    { const q: P = [13751, 3914], z = heightAt(...q); box(...q, [0.78, 0.62], 9, 0.8, z, z + 0.9, plain(0xf4f1ea, 0x3f6a9a)); }
    // the little train that tours the grounds
    for (let k = 0; k < 4; k++) { const q: P = [13671 + k * 4, 3987.6 - k * 0.1], z = heightAt(...q); box(...q, [1, -0.04], 3.4, 1.8, z + 0.3, z + 1.3, plain(k ? 0xf0c33c : 0xc8372d)); if (k) canopy(rect(q, [1, -0.04], 3.2, 1.8), 2.4, 0xc8372d); else box(q[0] + 0.6, q[1], [1, 0], 1.4, 1.6, z + 1.3, z + 2.6, plain(0xc8372d, 0x2f4a6a)); }
    // ---- the event square: the white gazebo, the striped beach restaurant, the slide garden's white-roofed bar
    cabin([13829, 3943], [0.6, -0.8], 6.4, 0xf6f4ee, false);
    { const u: P = [0.929, 0.37], c: P = [13827.5, 3914], z = heightAt(...c); for (let k = 0; k < 9; k++) { const d = (k - 4) * 2.45, q: P = [c[0] + u[0] * d, c[1] + u[1] * d]; box(...q, [-u[1], u[0]], 15.6, 2.45, z + 3.6, z + 3.95, plain(k % 2 ? 0xc9b294 : 0xf6f4ee)); } for (const e of [-10.5, 0, 10.5]) for (const f of [-7, 7]) { const w: P = [c[0] + u[0] * e - u[1] * f, c[1] + u[1] * e + u[0] * f]; rod(w, z - 0.2, w, z + 3.6, 0.18, 0x8a6a4a); } block(rect([13831, 3922.5], u, 15, 3.6), 3.4, 0xf4f1ea, 0xd9d4ca, { wall: Wall.GLASS }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) table([13820 + i * 4.6 + j * 1.6, 3906 + i * 1.8 - j * 4], 0xf8f6f0, i); }
    { const p = ccw([[13777, 3934.6], [13780.8, 3947], [13790.8, 3947.7], [13792, 3963], [13803, 3962], [13799, 3931]]), z = block(p, 4.2, WHITE, 0xf1efe8, { wall: Wall.GLASS, roof: Roof.METAL }); box(13790, 3940, [0.98, -0.2], 16, 5, z, z + 0.7, plain(0xd9d4ca, 0xf6f4ee)); block(ccw([[13801.5, 3946], [13802.5, 3960.5], [13808.5, 3960], [13808.5, 3946]]), 3.6, 0xd9d4ca, 0x6e7074); slats(ccw([[13768, 3930], [13777, 3934], [13780, 3946], [13771, 3944]]), 3, 0xf1efe8, 1.2); }
    // ---- the white round bar on the shore walk, two tents behind it
    { const q: P = [13801, 3875], z = heightAt(...q); turn(...q, [[z - 0.3, 4], [z + 1.2, 4]], 0x9a7352); for (let k = 0; k < 10; k++) { const w: P = [q[0] + Math.cos(k * 0.628) * 8.6, q[1] + Math.sin(k * 0.628) * 8.6]; rod(w, z - 0.2, w, z + 3.4, 0.16, 0xe9e2d4); } turn(...q, [[z + 3.4, 10], [z + 3.9, 9.8], [z + 5.8, 4], [z + 7, 0.9], [z + 8, 0.12]], 0xf4f2ec); for (let k = 0; k < 10; k++) { const a = k * 0.628; table([q[0] + Math.cos(a) * 12, q[1] + Math.sin(a) * 9 - 1], 0xf8f6f0, a); } }
    for (const [x, y] of [[13791.5, 3887], [13800, 3891]] as P[]) canopy(rect([x, y], [0.9, 0.44], 8, 8.5), 3.4, 0xf6f4ee, { roof: Roof.HIP, slope: 0.3 });
    // ---- the beach: two blocks of vaulted awnings with loungers between the rows, brown-roofed cabanas by the carpet
    for (const [i, [a, b]] of AWNINGS.entries()) {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = heightAt(...m);
      box(...m, u, l, 4.2, z + 2.6, z + 2.85, { roof: Roof.VAULT, slope: 0.42, wc: 0xe9e4da, rc: 0xf4f1e8 });
      for (let d = 0.6; d < l; d += 6.8) for (const f of [-1.8, 1.8]) { const w: P = [a[0] + u[0] * d - u[1] * f, a[1] + u[1] * d + u[0] * f]; rod(w, z - 0.2, w, z + 2.7, 0.1, 0xd9d3c6); }
      for (let d = 1.5; d < l - 1; d += 2.6) lounger([a[0] + u[0] * d + u[1] * 2.9, a[1] + u[1] * d - u[0] * 2.9], SEAWARD, i < 5 ? 0x9a4a3a : 0xf8f6f0);
    }
    for (const q of CABANAS) { cabin(q, SEAWARD, 3.8, 0x8a6e5c); lounger([q[0] + SEAWARD[0] * 3, q[1] + SEAWARD[1] * 3], SEAWARD); }
    // the water sports tent, the lifeguard's chair, the stacked beds at the far end
    canopy(rect([13764.5, 3794], ALONG, 8, 6), 3, 0xf6f4ee, { roof: Roof.TENT, slope: 0.5 });
    { const q: P = [13819.5, 3820], z = heightAt(...q); for (const e of [-0.6, 0.6]) rod([q[0] + e, q[1]], z, [q[0] + e * 0.6, q[1]], z + 2.4, 0.1, 0xf4f1ea); box(...q, ALONG, 1.6, 1.4, z + 2.4, z + 2.6, plain(0xd23b2e)); }
    for (let k = 0; k < 10; k++) { const x = 13748 + k * 1.3 + (k % 3), y = 3822 + k * 1.2; if (x > 13333 + (4376 - y) * 0.7306 + 2) box(x, y, SEAWARD, 1.9, 0.7, heightAt(x, y), heightAt(x, y) + 0.8, plain(0xe3ddd0, 0xf8f6f0)); }
    // ---- the pier: green turf on the gangway and the platform, its parasols round the edge and in two rows, a white rail
    for (const p of [GANGWAY, PONTOON]) prism(p, 0.85, 1.02, plain(0x3f9a52, 0x56ab5c));
    { const u: P = [0.81, 0.586], v: P = [0.586, -0.81], at = (a: number, b: number): P => [13840 + u[0] * a + v[0] * b, 3791 + u[1] * a + v[1] * b];
      const spots: P[] = [...[2.5, 7.5, 21, 26].map(a => at(a, 2.6)), ...[2.5, 8, 14, 20.5, 26.5].map(a => at(a, 19.4)), ...[7.6, 13].map(b => at(2.6, b)), ...[7.6, 13].map(b => at(26.6, b)), ...[8, 13.5, 19].map(a => at(a, 8.5)), ...[10, 17].map(a => at(a, 14))];
      for (const [i, q] of spots.entries()) shade(q, SEAWARD, "square", 0xf8f6f0, 3500 + i);
      for (let i = 0; i < PONTOON.length; i++) { const a = PONTOON[i], b = PONTOON[(i + 1) % PONTOON.length]; if (a[1] > 3796 && b[1] > 3796 && a[0] < 13853 && b[0] < 13853) continue; rod(a, 2, b, 2, 0.08, 0xf4f1ea); const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let k = 0; k < n; k++) { const q: P = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; rod(q, 1, q, 2, 0.07, 0xf4f1ea); } }
      for (const [a, b] of [[[13828, 3833.5], [13848.5, 3805.5]], [[13832, 3836.5], [13852.5, 3808.5]]] as [P, P][]) { rod(a, 2, b, 2, 0.08, 0xf4f1ea); for (let k = 0; k <= 8; k++) { const q: P = [a[0] + ((b[0] - a[0]) * k) / 8, a[1] + ((b[1] - a[1]) * k) / 8]; rod(q, 0.9, q, 2, 0.07, 0xf4f1ea); } }
      flags([at(1, 20), at(27.5, 20)], 2); }
    { const q: P = [13800, 3760], u: P = [0.62, -0.785]; box(...q, u, 6, 2.2, 0.2, 1, plain(0xf4f4f0, 0xc9d4d6)); box(q[0] - u[0] * 0.8, q[1] - u[1] * 0.8, u, 2, 1.6, 1, 1.8, plain(0x2f6fae)); }
    // ---- the white tent hall beside the football field, the service sheds at the road
    { const p = ccw([[13352, 4355], [13402, 4389], [13413, 4372], [13364, 4338]]); prism(p, heightAt(13382, 4363) - 1, heightAt(13382, 4363) + 5.4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.22, wc: 0xe9e7e0, rc: 0xf4f2ec }); }
    for (const p of [[[13340, 4396], [13353, 4406], [13370, 4381], [13355, 4371]], [[13355, 4407], [13363, 4412], [13381, 4388], [13371, 4383]]] as P[][]) block(ccw(p), 5.6, 0xd9dcdb, 0x8fb4b4, { wall: Wall.PLAIN, roof: Roof.METAL });
    block(ccw([[13410, 4382], [13416, 4389], [13448, 4375], [13443, 4367]]), 3.4, 0xb9b8b4, 0x6e7074, { roof: Roof.METAL }); block(rect([13452, 4371], [0.92, -0.39], 6, 4), 3, 0xf4f1ea, 0xf4f1ea);
    // ---- the grove of pines between the west crescent and the wall
    for (const [i, q] of PINES.entries()) if (clear(...q, 1.6)) tree(q, 2.6 + (i % 3) * 0.7, "pine", 3600 + i);
    // ---- people about
    crowd(ccw([[13710, 4040], [13722, 4046], [13742, 4018], [13760, 3990], [13752, 3978], [13735, 4006], [13714, 4018]]), 22, 51); crowd(ccw([[13645, 4046], [13660, 4066], [13686, 4068], [13680, 4062], [13652, 4056]]), 8, 52);
    crowd(ccw([[13602, 4106], [13620, 4117], [13640, 4097], [13624, 4088]]), 12, 53); crowd(ccw([[13782, 3864], [13800, 3862], [13796, 3870], [13786, 3884]]), 8, 54); crowd(PONTOON, 9, 55);
    crowd(ccw([[13794, 3824], [13826, 3842], [13846, 3846], [13824, 3822]]), 10, 56); crowd(ccw([[13488, 4246], [13500, 4240], [13506, 4216], [13490, 4232]]), 6, 57);
  },
};
