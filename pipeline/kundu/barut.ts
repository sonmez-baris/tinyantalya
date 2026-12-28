// Lara Barut Collection (BAYOU Lara from 2027): a ten-floor white tower in a V over its portico, red-roofed blocks round a dark green lagoon, villas
// on winding lake pools, three big pools under a leaf-shaped bar, the cobra slides, a long park and the beach with its pier. Read off satellite images
// of 2026, the hotel's own site plan and photographs of 2022 to 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f1e8, TRIM = 0xfbfaf6, TILE = 0xb9654e, FLAT = 0xd8d1c2, GREY = 0x6f737b, DARK = 0x4d5560, WOOD = 0x8a6248;
const poly = (s: string): P[] => ccw(s.split(" ").map(t => t.split(",").map(Number) as P));

/** The pools by the tower: the long curved one, the big one with the bone-shaped island, the one with round steps, the babies' round one. */
const NORTH = curve(poly("13266,3975 13274,3982 13280.5,3975.5 13286.7,3966.7 13290.5,3956.7 13294.4,3947.8 13303,3935.6 13298,3930 13290,3925.6 13284.4,3926.7 13280,3931 13279.4,3942 13279,3953 13274.4,3961 13269,3970"), 3);
const MIDDLE = curve(poly("13301,3924 13311,3934.6 13327,3935.4 13336,3929 13339,3924 13343,3923.5 13347,3918 13355,3908 13354,3904 13346,3892 13335,3888.5 13327,3888 13326,3899 13319,3904 13315,3900 13308,3899 13309,3907 13312,3910 13305,3911 13297,3911 13299,3920"), 3);
const STEPPED = curve(poly("13348,3930 13362,3936 13368,3935 13378,3922 13388,3908 13380,3900.5 13374,3894 13362,3908 13358,3912 13351,3919"), 3);
const BABY = arc([13309, 3896], 4.2, 0, 345, 18), ISLAND = curve(poly("13320,3916 13324,3919.5 13328,3915 13333,3913 13335,3908 13331,3905 13329,3910 13325,3913.5 13320.5,3913"), 3);
/** The lagoon among the red roofs, the deck in its middle and the little square pool on the deck. */
const LAGOON = curve(poly("13171,4133 13178,4139 13188,4141 13194,4138 13196,4130 13202,4125 13202,4118 13206,4110 13211,4101 13214,4095 13209,4090 13203,4089.5 13199,4085 13194.5,4087 13190,4083 13188,4073 13185,4072 13179,4081 13174,4089 13175,4101 13173.5,4114 13171,4125"), 3);
const ISLE = poly("13181,4127 13188,4128 13194,4118 13199,4110 13202,4102 13199,4096 13205,4088 13199,4086 13195.5,4090 13192,4087 13188.5,4091 13190,4096 13184.5,4107 13183,4116 13180.5,4121"), DIP = poly("13189.5,4108.6 13195.5,4110.4 13198,4104 13192,4102");
/** The swim-up moat round block B, the winding lake pools of the villas. */
const MOAT: P[] = [[13184, 4032], [13203, 4004], [13222, 3976], [13230, 3969], [13240, 3973], [13250, 3982], [13248, 3991], [13236, 4010], [13223, 4031]];
const LAKES: P[][] = [
  [[13101, 4147], [13109, 4137], [13103, 4125], [13110, 4113], [13103, 4099], [13111, 4087], [13106, 4075], [13115, 4063], [13112, 4051], [13122, 4042], [13134, 4036]],
  [[13070, 4167], [13083, 4170], [13091, 4178], [13103, 4181], [13113, 4190], [13125, 4191], [13137, 4200]], [[13098, 4168], [13108, 4161], [13117, 4166], [13122, 4156], [13116, 4148], [13106, 4150]],
  [[13143, 4147], [13135, 4137], [13139, 4122], [13134, 4108], [13139, 4096], [13137, 4084], [13146, 4072], [13141, 4060], [13150, 4047]], [[13125, 4060], [13134, 4052], [13128, 4046]],
];
const SPLASH = curve(poly("13387,3806 13397,3809 13403,3805 13406,3796 13413.5,3797 13419.5,3791 13422,3780 13415,3775 13418,3769 13416.5,3762 13410,3758.5 13404,3759 13400.6,3763 13399,3775 13394.5,3787 13390,3796"), 3);
/** The three tennis courts, and the long roofs east of the pools. */
const COURTS: [P, number, number][] = [[[13056, 4209], C.ACRYLIC, C.CLAY], [[13071.5, 4219], C.PITCH, C.CLAY], [[13086, 4228], C.PITCH, C.CLAY]];
/** A line with its corners cut off, twice over. */
const soft = (l: P[], n = 2): P[] => (n ? soft([l[0], ...l.slice(1).flatMap((b, i): P[] => [[l[i][0] * 0.75 + b[0] * 0.25, l[i][1] * 0.75 + b[1] * 0.25], [l[i][0] * 0.25 + b[0] * 0.75, l[i][1] * 0.25 + b[1] * 0.75]]), l[l.length - 1]], n - 1) : l);
const PIER = poly("13636,3626 13647,3633 13655,3621 13644,3614"), GANG: P[] = [[13612, 3670], [13622, 3654], [13641, 3628]];
/** The blocks round the lagoon: outline and storeys. */
const RING: [P[], number][] = ([
  ["13139.5,4136 13154.5,4138.6 13157,4123 13142,4121", 3], ["13150,4124 13169,4127 13173,4111 13154,4109", 3], ["13146,4105 13175.5,4109.5 13179,4096 13149,4091", 3], ["13150,4088 13168,4090.5 13169.5,4081 13153,4079", 2],
  ["13157,4145.5 13172,4152 13178,4138 13166,4131", 3], ["13176,4156 13190,4156.5 13193,4143 13179,4141", 3], ["13194.5,4140.5 13207,4149 13216,4136 13204,4129", 3], ["13204,4124 13215.5,4132 13225,4121 13211,4113.5", 3],
  ["13213,4109.5 13227,4118 13235,4107 13220,4100", 3], ["13226,4100 13235,4107 13243,4096 13237,4091", 2], ["13195.5,4062 13211,4075.5 13219.5,4066 13204.5,4052", 3], ["13211,4081 13225.5,4091 13234,4082 13220,4070.5", 3],
] as [string, number][]).map(([s, f]): [P[], number] => [poly(s), f]);

/** White slabs, rails and dark doors on every floor of every face the camera sees. */
function balconies(s: Stage, p: P[], z: number, floors: number, fh: number) {
  const { box, plain } = s;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), o: P = [u[1], -u[0]];
    if (o[1] > -0.15 || l < 5) return;
    const at = (t: number, d: number): P => [a[0] + u[0] * t + o[0] * d, a[1] + u[1] * t + o[1] * d];
    for (let f = 0; f < floors; f++) {
      const h = z + f * fh;
      for (let t = 2.2; t < l - 1; t += 3.8) box(...at(t, 0.06), u, 2.2, 0.16, h + 0.25, h + fh - 0.6, plain(DARK));
      if (f) { box(...at(l / 2, 0.6), u, l - 0.8, 1.3, h - 0.12, h + 0.14, plain(TRIM)); box(...at(l / 2, 1.2), u, l - 0.8, 0.14, h + 0.14, h + 1.05, plain(TRIM, TRIM, { airy: true })); }
    }
    for (let t = 0.4; t < l; t += 7.6) box(...at(Math.min(t, l - 0.4), 0.5), u, 0.3, 1.2, z, z + floors * fh, plain(TRIM));
  });
}

export const barut: Resort = {
  name: "barut", zone: ZONES.barut,
  pools: [
    { p: NORTH }, { p: MIDDLE }, { p: STEPPED }, { p: BABY, c: C.AZURE }, { p: LAGOON, c: C.SPRING }, { p: SPLASH }, { p: rect([13279, 4011], unit([13270, 4004], [13286, 4013]), 15, 3.4), c: C.AZURE, bathers: false },
    ...thick(MOAT, 6, false).map(p => ({ p, c: C.SPRING, rim: 0.3, bathers: false })), ...LAKES.flatMap(l => thick(soft(l), 5.6, true).map(p => ({ p, c: C.SPRING, rim: 0, bathers: false }))),
  ],
  courts: [
    ...COURTS.map(([at, round, inner]) => ({ kind: "tennis" as const, at, u: [0.47, -0.88] as P, l: 33, w: 15.5, round, inner, fence: 3.6 })),
    { kind: "padel", at: [13374.4, 3716], u: [0.45, -0.89], fence: 3 }, { kind: "volley", at: [13497, 3691], u: [0.8, 0.6], l: 20, w: 12 },
  ],
  lots: [{ l: [[13190, 4262], [13204, 4234]], full: 0.7 }, { l: [[13199, 4226], [13213, 4199]], full: 0.55 }, { l: [[13211, 4271], [13228, 4243]], full: 0.45 }],
  edges: [
    { l: [[13031.5, 4228], [13087, 4257], [13077, 4289], [13123, 4308]], kind: "wall", h: 1.6, c: 0xe4ded0 }, { l: [[13168, 4327], [13203, 4341], [13215.5, 4331]], kind: "wall", h: 1.6, c: 0xe4ded0 },
    { l: [[13032, 4226], [13055, 4156], [13079, 4044], [13128, 3978], [13177, 3914]], kind: "wall", h: 1.8, c: 0xd9d3c6 }, { l: [[13179, 3914], [13206, 3936], [13376, 3761], [13310, 3692], [13444, 3550]], kind: "fence", h: 1.8 },
    { l: [[13036, 4221], [13058, 4156], [13081, 4047], [13130, 3980], [13176, 3920]], kind: "hedge", h: 2.6, w: 3 }, { l: [[13362, 4045], [13436, 3946], [13528, 3815], [13593, 3727]], kind: "hedge", h: 2.6, w: 3 },
    { l: [[13364, 4050], [13440, 3947], [13532, 3818], [13598, 3728]], kind: "fence", h: 2.2 },
  ],
  rows: [
    { l: [[13268, 3971], [13273, 3960], [13276, 3948], [13276, 3930]], side: -1, rows: 2, step: 3.2, c: 0xe4e0d6 }, { l: [[13278, 3984], [13289, 3972], [13297, 3951], [13307, 3936]], side: 1, c: 0xf8f6f0 },
    { l: [[13303, 3938], [13318, 3939], [13334, 3936]], side: 1, rows: 2, step: 3.2 }, { l: [[13300, 3911], [13296, 3920], [13298, 3928]], side: 1 }, { l: [[13346, 3934], [13362, 3940], [13371, 3937], [13391, 3909]], side: 1, rows: 2, step: 3.2, c: 0xe9e6de },
    { l: [[13318, 3884], [13332, 3884], [13346, 3887]], side: -1, rows: 2, step: 3.2, c: 0xd9d4ca }, { l: [[13385, 3810], [13397, 3813], [13408, 3808]], side: 1, step: 3.4 }, { l: [[13420, 3796], [13426, 3780], [13421, 3766]], side: 1, step: 3.4 },
    { l: [[13184, 4030], [13222, 3973]], side: -1, step: 5.5, kind: "square", c: 0xf4f1ea }, { l: [[13252, 3986], [13225, 4028]], side: -1, step: 5.5, kind: "square", c: 0xf4f1ea },
  ],
  fields: [
    { p: poly("13423,3607 13454,3633 13489,3592 13457,3568"), u: [0.77, 0.64], dx: 6.8, dy: 7.2, kind: "cabana", c: 0x8a6c52 },
    { p: poly("13464,3646 13494,3661 13513,3642 13532,3611 13492,3594 13470,3622"), u: [0.8, 0.6], dx: 4.4, dy: 5, c: 0xf1ece0 },
    { p: poly("13515,3643 13536,3660 13522,3697 13540,3701 13570,3648 13533,3614"), u: [0.8, 0.6], dx: 4.4, dy: 5, kind: "thatch", c: 0xc8b494 },
    { p: poly("13554,3688 13580,3706 13617,3677 13582,3654"), u: [0.8, 0.6], dx: 7.6, dy: 7.6, kind: "cabana", c: 0x7d624c },
  ],
  piers: [{ p: PIER, rail: true }, ...thick(GANG, 3.4, false).map(p => ({ p, rail: true }))],
  lamps: [
    [[13136, 4268], [13178, 4200], [13222, 4128], [13258, 4098]], [[13040, 4218], [13084, 4048], [13178, 3924]], [[13366, 4038], [13520, 3815], [13590, 3728]],
    [[13305, 3872], [13370, 3872], [13392, 3848], [13420, 3790], [13430, 3730], [13420, 3712]], [[13418, 3712], [13470, 3728], [13540, 3716]],
  ],
  palmRows: [
    [[13147, 4266], [13182, 4210], [13226, 4135], [13252, 4103]], [[13134, 4262], [13170, 4204], [13214, 4130]], [[13262, 3989], [13268, 3964], [13270, 3930]], [[13312, 3943], [13336, 3942]], [[13338, 3880], [13306, 3882]],
    [[13428, 3724], [13466, 3735], [13502, 3724]], [[13428, 3714], [13462, 3724]], [[13508, 3726], [13538, 3718], [13560, 3726]], [[13463, 3716], [13479, 3680]], [[13420, 3790], [13429, 3735]], [[13548, 3703], [13579, 3721]], [[13549, 3711], [13572, 3727]],
  ],
  palms: [
    [13308, 3919], [13303, 3932], [13342, 3933], [13350, 3925], [13358, 3903], [13318, 3887], [13340, 3884], [13368, 3890], [13294, 3893], [13299, 3882], [13320, 3951], [13347, 3948], [13268, 3988], [13292, 3979],
    [13186, 4124], [13197, 4112], [13183, 4111], [13198, 4098], [13194, 4133], [13208, 4098], [13180, 4082], [13390, 3818], [13426, 3770], [13440, 3688], [13455, 3668], [13484, 3704], [13516, 3705], [13552, 3694], [13600, 3690], [13446, 3600],
  ],
  tree(x, y, r, k) {
    // the park between the slides and the beach is lawn with single trees; palms stand round the water
    if (x > 13362 && x < 13402 && y > 3752 && y < 3818) return null;
    if (x > 13392 && x < 13545 && y > 3716 && y < 3868 && r < 1.8 && k < 0.6) return null;
    if (x > 13255 && x < 13400 && y > 3870 && y < 3990) return k < 0.45 ? "palm" : "leaf";
    if (x > 13060 && x < 13245 && y > 3940 && y < 4205) return k < 0.3 && r < 3 ? "palm" : k < 0.42 ? "cypress" : "leaf";
    return k < 0.14 && r < 3 ? "palm" : k < 0.6 ? "pine" : "leaf";
  },

  ground({ paint, way, ring }) {
    // gardens over the whole ground, the park's lawn down to the sand
    paint(poly("13078,4042 13033,4226 13087,4256 13077,4289 13203,4340 13219,4308 13340,4086 13597,3725 13570,3700 13440,3700 13376,3759 13207,3936 13178,3914"), C.LAWN);
    paint(poly("13376,3759 13310,3692 13444,3550 13460,3562 13598,3726 13480,3710"), C.LAWN);
    // the beach: all sand, boards down to the water and to the pier
    paint(poly("13444,3550 13420,3575 13414,3604 13440,3645 13462,3668 13465,3686 13490,3702 13515,3702 13542,3709 13548,3692 13560,3700 13574,3724 13598,3726 13668,3628 13648,3590 13540,3510"), C.SAND);
    for (const l of [[[13486, 3704], [13537, 3622]], [[13524, 3701], [13560, 3644]], [[13581, 3728], [13630, 3660]], [[13448, 3656], [13497, 3590]], [[13440, 3600], [13484, 3656], [13500, 3700]]] as P[][]) way(l, 2.4, C.BOARDS);
    // the drive: two lanes and a planted middle from the gate to the portico
    way([[13131, 4296], [13148, 4268], [13184, 4205], [13228, 4132], [13250, 4103], [13268, 4092]], 13, C.TARMAC); way([[13152, 4260], [13184, 4205], [13226, 4135]], 1.8, C.LAWN);
    paint(arc([13287, 4085], 17.5, 0, 350, 30), C.SETTS); paint(arc([13287, 4085], 7.4, 0, 350, 24), C.KORDON); paint(arc([13287, 4085], 6, 0, 350, 24), C.LAWN);
    // the service road inside the western wall, the lane behind the eastern hedge
    way([[13039, 4222], [13061, 4156], [13085, 4048], [13133, 3984], [13180, 3922]], 3.4, C.CONCRETE); way([[13356, 4044], [13430, 3943], [13522, 3812], [13588, 3724]], 5, C.PAVERS);
    way([[13182, 4030], [13222, 3968], [13252, 3940], [13300, 3872]], 4, C.CONCRETE); way([[13207, 3948], [13376, 3772], [13396, 3735], [13414, 3714]], 3.6, C.CONCRETE);
    // the yard behind the entrance: the car park under its awnings
    paint(poly("13178,4268 13206,4284 13242,4216 13216,4196"), C.TARMAC); paint(poly("13216,4196 13242,4216 13252,4196 13232,4180"), C.CONCRETE);
    paint(poly("13296,4108 13308,4112 13326,4068 13314,4064"), C.CONCRETE);
    // paving of the courtyards and round the pools, then the lawns and walks within it
    paint(poly("13139,4136 13172,4156 13195,4160 13240,4102 13226,4072 13200,4046 13178,4046 13152,4076 13146,4100"), C.KORDON);
    paint(poly("13262,3989 13286,3986 13296,3968 13310,3946 13340,3946 13372,3942 13398,3908 13386,3890 13368,3870 13340,3872 13306,3878 13290,3900 13268,3928 13262,3960"), C.KORDON);
    paint(poly("13304,3956 13316,3947 13336,3946 13347,3955 13336,3966 13314,3966"), C.LAWN); paint(poly("13368,3970 13378,3958 13372,3945 13352,3948 13352,3966"), C.LAWN); paint(poly("13286,3918 13296,3926 13286,3930 13276,3926"), C.LAWN);
    way([[13262, 3992], [13296, 3990], [13308, 3966], [13326, 3958], [13352, 3962], [13366, 3952], [13380, 3930], [13398, 3908], [13402, 3884], [13392, 3870], [13370, 3864], [13345, 3868], [13326, 3874], [13312, 3866]], 3, C.KORDON);
    paint(poly("13230,4042 13256,4060 13262,4046 13252,4030 13262,4012 13258,3992 13244,3998"), C.LAWN); way([[13240, 4046], [13246, 4020], [13262, 3990]], 2.6, C.KORDON);
    way([[13292, 3988], [13300, 4004], [13316, 4008]], 3, C.KORDON);
    // the amphitheatre, the pavilions, the children's world and the splash pool's surround
    paint(arc([13437, 3905], 29, 165, 295, 18).concat([[13440, 3912], [13420, 3914]]), C.KORDON); paint(poly("13374,3946 13398,3958 13430,3936 13428,3918 13392,3912 13374,3930"), C.KORDON);
    paint(arc([13348, 3838], 21, 0, 350, 28), C.PLAZA); paint(arc([13348, 3838], 12, 0, 350, 24), C.OCHRE);
    paint(poly("13362,3819 13384,3816 13410,3810 13426,3796 13428,3770 13418,3752 13396,3746 13380,3752 13366,3764 13362,3790"), C.PLAZA);
    way([[13368, 3862], [13388, 3840], [13404, 3818], [13426, 3802], [13434, 3776], [13432, 3745], [13420, 3716]], 3.4, C.KORDON);
    // the park's winding walks, edged in white
    for (const l of [[[13392, 3872], [13404, 3858], [13416, 3836], [13430, 3824], [13437, 3800], [13432, 3776]], [[13436, 3898], [13420, 3870], [13430, 3848], [13460, 3840], [13486, 3826], [13506, 3800], [13508, 3772], [13515, 3744], [13512, 3728]], [[13418, 3714], [13440, 3722], [13468, 3737], [13520, 3730], [13566, 3716]], [[13463, 3737], [13458, 3712], [13466, 3686]], [[13516, 3728], [13532, 3716], [13536, 3700]]] as P[][]) { way(l, 3.6, C.RIM); way(l, 2.4, C.KORDON); }
    // games in the pine wood: the half court, the maze of mini golf, the sandy ground for parties
    paint(poly("13340,3701 13356,3706 13361,3690 13345,3685"), C.COBALT); paint(poly("13347,3703 13352.5,3704.6 13354,3696 13350,3694.5"), C.CLAY);
    paint(poly("13364,3664 13398,3668 13424,3660 13428,3636 13408,3622 13384,3640 13364,3650"), C.DUNE); paint(poly("13379,3676 13397,3678 13401,3664 13383,3662"), C.PITCH);
    paint(rect([13414, 3612], [0.8, 0.6], 22, 10), C.LAWN);
    ring(arc([13427, 3718], 3.6, 0, 350, 20), 0.8, C.RIM);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, seats, footbridge, plant, solar, playground, crowd, plain, slide, coil, tower, flags, heightAt, outline, on, clear, parasol, lounger, palm } = s;
    const level = (p: P[]) => p.reduce((t, q) => t + heightAt(...q), 0) / p.length, middle = (p: P[]): P => [p.reduce((t, q) => t + q[0], 0) / p.length, p.reduce((t, q) => t + q[1], 0) / p.length];
    /** A block of rooms: white floors with balconies under a tiled hip with a flat top and its roof lanterns. */
    const house = (p: P[], floors: number, roof = true) => {
      const z = level(p), t = z + floors * 3.2, m = middle(p);
      prism(p, z - 1.2, t, { wall: Wall.RIBBON, wc: WHITE, rc: FLAT, floor: 3.2 });
      balconies(s, p, z, floors, 3.2);
      if (!roof) return t;
      prism(offset(p, 0.5), t, t + 0.3, { roof: Roof.HIP, slope: 0.34, wc: TRIM, rc: TILE });
      const u = unit(p[0], p[1]);
      box(...m, u, 6, 5, t + 0.3, t + 2.3, plain(TRIM, FLAT)); box(...m, u, 3, 2.4, t + 2.3, t + 3, plain(WHITE, 0xfaf9f6));
      return t;
    };

    // ---- the tower: two wings of ten floors meeting at a grey core with the name on top, the western one stepping down
    { const east = poly("13318,4013 13337,4020 13322,4076 13306,4072"), z = heightAt(13310, 4040);
      prism(east, z - 1.5, z + 32, { wall: Wall.RIBBON, wc: WHITE, rc: FLAT }); balconies(s, east, z, 10, 3.2); prism(offset(east, 0.4), z + 32, z + 32.6, plain(TRIM, FLAT));
      { const a: P = [13327.2, 4016.2], u = unit([13318, 4013], [13337, 4020]); box(a[0] + u[1] * 1.5, a[1] - u[0] * 1.5, u, 2.4, 0.5, z, z + 33.8, plain(0x35547a, 0x5a7ea8)); }
      block(poly("13319,4022 13331,4026 13322,4064 13311,4060"), 0, WHITE, FLAT); prism(poly("13319,4022 13331,4026 13322,4064 13311,4060"), z + 32.6, z + 35.4, { wall: Wall.GLASS, wc: WHITE, rc: FLAT });
      solar(poly("13319,4022 13331,4026 13322,4064 13311,4060"), z + 35.4, unit([13318, 4013], [13337, 4020]), 3.4);
      const wing: [string, number][] = [["13290,4032 13303,4011 13316,4024 13301,4044", 10], ["13281,4043 13290,4032 13301,4044 13292,4054", 9], ["13272,4052 13281,4043 13292,4054 13283,4063", 8], ["13263,4060 13272,4052 13283,4063 13274,4071", 7], ["13250,4069 13263,4060 13274,4071 13262,4080", 5]];
      for (const [i, [q, f]] of wing.entries()) { const p = poly(q), t = z + f * 3.2; prism(p, z - 1.5, t, { wall: Wall.RIBBON, wc: WHITE, rc: FLAT }); balconies(s, p, z, f, 3.2); prism(offset(p, 0.3), t, t + 0.7, plain(TRIM, FLAT)); if (i < 2) solar(offset(p, -1.5), t + 0.7, [0.75, -0.66], 3); else { box(...middle(p), [0.75, -0.66], 5, 4, t + 0.7, t + 2.8, plain(TRIM, FLAT)); slats(rect([middle(p)[0] - 3, middle(p)[1] - 4], [0.75, -0.66], 7, 4), t - z + 3, 0xd9d3c6, 1.2); } }
      const core = poly("13302,4012 13319,4014 13315,4033 13302,4029");
      prism(core, z - 1.5, z + 36, { wall: Wall.SLOTS, wc: GREY, rc: FLAT }); prism(rect([13309.5, 4019], [0.95, 0.3], 14, 3), z + 36, z + 40.5, plain(0xbfe0ee, 0xe4ecee)); board(13302.5, 4011.4, z + 37.2, "BARUT", 2, 0x2f5f8a, 0xbfe0ee);
      for (const x of [13321, 13325, 13329]) box(x, 4070, [1, 0], 2.4, 2.4, z + 32.6, z + 34, plain(0xb9bec1));
      // the red tiled roof that climbs inside the V, set with little skylights
      const red: [string, number][] = [["13300,4029 13316,4032 13312,4044 13294,4043", 17], ["13294,4043 13312,4044 13309,4055 13286,4053", 14], ["13286,4053 13309,4055 13307,4064 13279,4061", 11], ["13279,4061 13307,4064 13305,4071 13274,4071", 8]];
      for (const [q, h] of red) { const p = poly(q), m = middle(p); prism(p, z - 1.5, z + h, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WHITE, rc: 0xa9503f }); for (let k = -1; k <= 1; k++) box(m[0] + k * 6, m[1], [1, 0], 1.2, 1.2, z + h, z + h + 0.5, plain(TRIM, 0xbfd4da)); } }
    // the portico: a half ring of columns round the drop-off, the four tall ones before the door
    { const c: P = [13287, 4085], z = heightAt(...c), o = arc(c, 20, 175, 430, 24), i = arc(c, 16, 175, 430, 24);
      for (let k = 0; k < 24; k++) { prism(ccw([o[k], o[k + 1], i[k + 1], i[k]]), z + 5, z + 6, plain(TRIM, 0xd9d2c4, { airy: true })); rod(o[k], z, o[k], z + 5, 0.3, 0xfbfaf6); rod(i[k], z, i[k], z + 5, 0.3, 0xfbfaf6); }
      for (const x of [-4.5, -1.5, 1.5, 4.5]) box(c[0] + x, c[1] - 13, [1, 0], 0.9, 0.9, z, z + 8, plain(TRIM)); box(c[0], c[1] - 13, [1, 0], 11, 2.4, z + 8, z + 9.2, plain(TRIM, TILE));
      turn(...c, [[z, 0.5], [z + 2.4, 0.3], [z + 3.6, 0.9], [z + 4.2, 0.1]], 0x8d8880); flags([[13268, 4098], [13268, 4086]], 4); }
    // the green service roof along the drive's eastern side
    canopy(poly("13297,4106 13307,4110 13326,4068 13316,4064"), 4.2, 0xb5c6ae); canopy(poly("13318,4064 13328,4068 13340,4030 13334,4028"), 4, 0xb5c6ae);

    // ---- the congress hall: white walls, a wide pale green roof, a waved terrace round it; the barrel roof behind
    { const p = outline(152259218), z = level(p); prism(p, z - 1.5, z + 6, { wall: Wall.FLATS, wc: WHITE, rc: FLAT, floor: 3 });
      prism(offset(p, 0.3), z + 6, z + 6.9, plain(TRIM, 0xcfc8ba));
      prism(poly("13246,4148 13258,4158 13288,4122 13268,4112"), z + 6, z + 8.6, { wall: Wall.PLAIN, roof: Roof.VAULT, wc: TRIM, rc: 0xc3d3bc });
      prism(rect([13251, 4168], [0.85, 0.53], 18, 9), z - 1, z + 5, { wall: Wall.GLASS, roof: Roof.VAULT, wc: WHITE, rc: 0xfaf9f6 }); plant(poly("13268,4108 13292,4106 13296,4116 13280,4124"), z + 6.9, 6, 5101); }
    // ---- the white office block at the entrance, the long villa reception, the greenhouse roof, the gatehouse
    { const p = outline(152483580); const t = house(p, 3, false); prism(offset(p, 0.4), t, t + 0.6, plain(TRIM, FLAT)); box(13238, 4190, [0.85, 0.53], 9, 7, t + 0.6, t + 3.2, plain(WHITE, FLAT)); plant(p, t + 0.6, 8, 5102);
      const q = outline(1369924898), h = block(q, 6.6, WHITE, FLAT, { wall: Wall.CURTAIN, floor: 3.3 }); prism(offset(q, 0.6), h + 6.6, h + 7.2, plain(TRIM, FLAT)); plant(q, h + 7.2, 7, 5103); }
    block(outline(1369924894), 4, 0xd9d9d4, 0x9aa6ad, { roof: Roof.SOLAR }); block(outline(1369924895), 3, WHITE, FLAT);
    block(poly("13188,4266 13200,4273 13206,4263 13194,4256"), 3.4, WHITE, 0xf4f1ea, { roof: Roof.METAL }); block(poly("13226,4249 13236,4255 13242,4244 13232,4239"), 3.6, 0xe4ded0, 0x8f9498);
    for (const q of [[13214, 4245], [13220, 4232], [13225.5, 4219.5], [13228, 4209]] as P[]) { canopy(rect(q, [0.87, 0.5], 21, 7), 2.8, 0xf1efe8, { roof: Roof.METAL }); }
    { const z = heightAt(13141, 4289); for (const q of [arc([13129, 4296], 10, 200, 290, 8), arc([13160, 4286], 10, 60, 150, 8)]) for (const e of thick(q, 1, false)) prism(e, z - 0.5, z + 4.2, plain(TRIM));
      prism(poly("13131,4285.5 13153,4297 13156,4291.5 13135,4280.5"), z + 5, z + 6.4, { roof: Roof.HIP, slope: 0.3, wc: TRIM, rc: 0x8a5a48 }); for (const q of [[13133, 4283], [13144, 4289], [13154.5, 4294.5]] as P[]) box(...q, [0.87, 0.5], 1, 1, z, z + 5, plain(TRIM));
      block(poly("13108,4276 13122,4284 13126,4277 13112,4269"), 3.4, WHITE, GREY, { roof: Roof.HIP, slope: 0.35, wall: Wall.GLASS }); board(13139, 4283, z + 6.8, "BARUT", 1, 0xfbfaf6, 0x2f4f6a); }

    // ---- the red roofed blocks round the lagoon, the long four floored block B with the panels on its ridge
    for (const [p, f] of RING) house(p, f);
    { const p = outline(152400303), t = house(p, 2, false); prism(offset(p, 0.4), t, t + 0.3, { roof: Roof.HIP, slope: 0.3, wc: TRIM, rc: TILE }); box(13171, 4064, unit([13160, 4074], [13180, 4051]), 26, 7, t + 0.6, t + 2.2, plain(FLAT, FLAT));
      const w = poly("13144,4064 13155,4073 13173,4050 13161,4040"), h = block(w, 4, WHITE, FLAT); plant(w, h + 4, 14, 5104); }
    { const ends: [string, number][] = [["13189,4033 13199,4019 13217,4033 13207,4047", 3], ["13199,4019 13219,3990 13238,4002 13217,4033", 4], ["13219,3990 13228,3977 13247,3989 13238,4002", 3]];
      for (const [q, f] of ends) house(poly(q), f);
      for (let k = 0; k < 12; k++) box(13202.5 + k * 2.55, 4031 - k * 3.65, [0.57, -0.82], 3.4, 2, heightAt(13218, 4010) + 16, heightAt(13218, 4010) + 16.4, plain(0x8d979c, 0x2b3a55)); }
    { const c = poly("13201,4054 13207,4047 13250,4084 13244,4091"), t = house(c, 3, false); prism(c, t, t + 0.3, { roof: Roof.HIP, slope: 0.4, wc: TRIM, rc: TILE }); }
    { const z = heightAt(13195, 4153); for (const e of thick(arc([13196, 4140], 15, 35, 105, 10), 4, false)) prism(e, z + 3, z + 4, plain(TRIM, 0xe4ded0)); }
    // the lagoon: the timber deck with its square pool, palms in beds, umbrellas, the red footbridge and the round red swim-up bar
    { const z = heightAt(13192, 4105); prism(ISLE, z - 0.6, z + 0.45, plain(0x7a5236, 0xb07a52)); prism(DIP, z + 0.45, z + 0.55, plain(TRIM, 0x58bcd0));
      for (const [i, q] of ([[13184, 4123], [13190, 4123], [13191, 4117], [13187, 4113], [13194, 4098], [13187, 4101], [13200, 4091]] as P[]).entries()) { parasol(q, 0xe9e2d4, 1.5); lounger([q[0] + 1.6, q[1] - 0.4], [0.5, -0.86]); if (i % 3 === 0) turn(q[0] - 2, q[1] + 1.6, [[z + 0.4, 1.4], [z + 1.3, 1.1]], 0x4f8a48); }
      footbridge([13199, 4118], [13211, 4124], 2.4, 0.8, 0x9a3f30, 0x9a3f30);
      const b: P = [13178.5, 4089]; turn(...b, [[z - 0.4, 3], [z + 0.9, 3]], 0xd9cdb8); for (const q of arc(b, 3, 0, 300, 5)) rod(q, z + 0.9, q, z + 3.2, 0.14, 0xfbfaf6); turn(...b, [[z + 3.2, 4.2], [z + 3.6, 4], [z + 4.6, 0.4]], 0xb0503c); }
    // swim-up terraces round block B: timber squares with pale umbrellas, a bridge over the moat
    for (const [q, u] of [[[13191, 4029], [0.57, -0.82]], [[13199, 4017], [0.57, -0.82]], [[13207, 4005], [0.57, -0.82]], [[13216, 3992], [0.57, -0.82]], [[13243, 3993], [-0.57, 0.82]], [[13235, 4006], [-0.57, 0.82]], [[13227, 4018], [-0.57, 0.82]]] as [P, P][]) { const z = heightAt(...q); box(...q, u, 6, 3, z - 0.3, z + 0.35, plain(0x8a5c3c, 0xbc8a60)); parasol(q, 0xf4f1ea, 1.3); }
    footbridge([13192, 3996], [13205, 4005], 2.4, 0.9, 0xb98a5c);

    // ---- the villas: two floors, the upper set back, brown timber, a flat roof; a terrace with pergola and a pool of its own
    const villa = (id: number, front: P, pool: number) => {
      const p = outline(id), z = level(p), m = middle(p), n: P = [-front[1], front[0]];
      prism(p, z - 1, z + 3.3, { wall: Wall.GLASS, wc: WHITE, rc: 0xcfc8b8 }); prism(offset(p, 0.4), z + 3.3, z + 3.7, plain(TRIM, FLAT));
      const q = offset(p, -0.9); prism(q, z + 3.7, z + 6.4, { wall: Wall.RIBBON, wc: WHITE, rc: 0xbdb8a4, floor: 2.7 }); prism(offset(q, 0.5), z + 6.4, z + 6.8, plain(TRIM, id % 3 ? 0xd9d3c4 : 0x9da184));
      box(m[0] + front[0] * 2, m[1] + front[1] * 2, n, 3, 0.6, z + 3.7, z + 6.4, plain(WOOD)); box(m[0] - front[0] * 2, m[1] - front[1] * 2, front, 2.4, 2, z + 6.8, z + 7.8, plain(FLAT, WOOD));
      const t: P = [m[0] + front[0] * 9.6, m[1] + front[1] * 9.6];
      box(...t, front, 5.4, 7, z - 0.3, z + 0.25, plain(0x8a5c3c, 0xc69a72));
      if (pool) { const w: P = [m[0] + front[0] * 14.6, m[1] + front[1] * 14.6]; box(...w, front, 4.6, pool + 0.6, z - 0.3, z + 0.3, plain(TRIM)); box(...w, front, 4, pool, z + 0.3, z + 0.34, plain(0x3f9fb0)); }
      slats(rect([m[0] + front[0] * 7.8, m[1] + front[1] * 7.8], n, 6, 3), 3, 0x8a6a52, 0.8);
      lounger([t[0] + n[0] * 1.6 + front[0], t[1] + n[1] * 1.6 + front[1]], front); lounger([t[0] - n[0] * 0.2 + front[0], t[1] - n[1] * 0.2 + front[1]], front); parasol([t[0] - n[0] * 2.4, t[1] - n[1] * 2.4], 0xf4f1ea, 1.4);
    };
    for (const id of [1369924881, 1369924882, 1369924883, 1369924884, 1369924885, 1369924886, 1369924887, 1369924888]) villa(id, [0.98, 0.2], 3);
    for (const id of [1369924889, 1369924890, 1369924891, 1369924892]) villa(id, [0.8, 0.6], 6);
    villa(1369924893, [0.78, 0.62], 0); { const q: P = [13188, 3968], z = heightAt(...q); box(...q, [0.78, 0.62], 10, 7, z - 0.3, z + 0.3, plain(TRIM)); box(...q, [0.78, 0.62], 9, 6, z + 0.3, z + 0.34, plain(0x3f9fb0)); box(13192, 3962, [0.78, 0.62], 5, 4, z - 0.2, z + 0.3, plain(0x8a5c3c, 0xc69a72)); parasol([13192, 3962], 0xf4f1ea); }
    for (const id of [1369924903, 1369924904, 1369924905, 1369924906, 1369924907, 1369924908, 1369924909]) villa(id, [0.5, -0.87], 0);
    for (const id of [1369924899, 1369924900, 1369924901, 1369924902]) villa(id, [-0.45, 0.89], 0);
    // the villas' shared house between the two halves of the northern row, the little bridges over the lakes
    block(poly("13094,4195 13104,4200 13110,4190 13100,4185"), 3.4, WHITE, 0xb89a7c, { wall: Wall.GLASS }); for (const [a, b] of [[[13098, 4108], [13113, 4108]], [[13100, 4068], [13119, 4069]], [[13131, 4128], [13144, 4128]], [[13082, 4177], [13096, 4168]]] as [P, P][]) footbridge(a, b, 1.8, 0.7, 0xb98a5c);
    // the timber cat house by the courts
    block(poly("13098,4238 13103,4241 13105,4237 13100,4234"), 2.2, 0xa87a52, 0x8a4a34, { roof: Roof.HIP, slope: 0.6 }); board(13096, 4232, heightAt(13100, 4236) + 2.6, "BARUT CATS", 0.5, 0x4a3524, 0xe4d3b0);

    // ---- the indoor pool under its grey ridged roof with a glass front, the white vault beside it
    { const p = outline(152259223), z = level(p); prism(p, z - 1, z + 5, { wall: Wall.GLASS, roof: Roof.VAULT, wc: WHITE, rc: 0x8b9298 }); block(poly("13249,4040 13259,4046 13264,4035 13255,4031"), 4, WHITE, 0xfaf9f6, { wall: Wall.GLASS, roof: Roof.VAULT }); }
    // ---- the main restaurant: a low hall of white vaults and long rows of panels, terraces with tables all round
    { const p = outline(153261339), z = level(p); prism(p, z - 1.2, z + 4.6, { wall: Wall.CURTAIN, wc: 0xf0ebe0, rc: 0xc9c2b2 }); prism(offset(p, 0.5), z + 4.6, z + 5.1, plain(TRIM, 0xcdc6b6));
      for (const [x, y, w, l] of [[13311, 3984, 8, 7], [13311, 3975, 8, 7], [13346, 4001, 11, 7], [13346, 3992, 11, 7], [13345.5, 3983, 11, 7], [13345.5, 3976, 11, 5], [13328.5, 3977, 6, 9]]) prism(rect([x, y], [1, -0.06], w, l), z + 5.1, z + 5.6, { roof: Roof.VAULT, wc: TRIM, rc: 0xfaf9f6 });
      for (const x of [13319.5, 13337]) for (let y = 3973; y < 4008; y += 3) box(x, y, [1, -0.06], 2.6, 2.4, z + 5.1, z + 5.6, plain(0x8d979c, 0x2b3a55));
      plant(poly("13321,3985 13335,3985 13335,4000 13321,4000"), z + 5.1, 7, 5105);
      slats(poly("13310,3960 13356,3964 13355,3971 13309,3967"), 3.2, 0x8a8478, 1.3); }
    for (const q of [[13303, 3971], [13309, 3955], [13316, 3953], [13324, 3951], [13333, 3951], [13341, 3954], [13349, 3959], [13358, 3974], [13360, 3986], [13362, 3996], [13305, 3983], [13303, 3995]] as P[]) if (clear(...q, 1.2)) { table(q, 0xf4f1ea, q[0]); parasol([q[0] + 1.6, q[1] + 1.2], q[1] < 3965 ? 0xd9d2c4 : 0x8a4a3c, 1.5); }

    // ---- round the pools: the bone shaped island, the green carpeted bridge, the lifeguard's red hut
    { const z = heightAt(13326, 3912); prism(ISLAND, z - 0.6, z + 0.35, plain(0xcdbb9c, 0xeadfc6)); }
    footbridge([13340, 3930], [13360, 3906], 3, 0.6, 0x5f9a58, 0xb9bec1); { const q: P = [13359, 3903], z = heightAt(...q); if (on(q)) turn(...q, [[z - 0.5, 3.2], [z + 0.35, 3.2]], 0xd9cdb8); }
    block(rect([13346, 3936.5], [1, 0.1], 3.4, 2.8), 2.4, 0x8a4638, 0x5d3a30, { roof: Roof.HIP, slope: 0.5 }); { const q: P = [13342, 3939], z = heightAt(...q); if (on(q)) { for (const e of [-0.6, 0.6]) rod([q[0] + e, q[1]], z, [q[0] + e * 0.5, q[1]], z + 2.4, 0.1, 0xf4f4f0); box(...q, [1, 0], 1.4, 1.2, z + 2.4, z + 2.7, plain(0xf4f4f0, 0xd23b2e)); } }
    // the leaf-shaped pool bar: a pointed oval of dark slats on posts over its counter, tables under white umbrellas behind
    { const c: P = [13356, 3894], z = heightAt(...c), u: P = [0.45, 0.89], n: P = [-0.89, 0.45], at = (a: number, b: number): P => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b], half = (a: number) => 9.5 * (1 - (a / 14) ** 2);
      for (let a = -13; a < 13; a += 2) { const w = [half(a), half(a + 1.7)]; prism(ccw([at(a, -w[0]), at(a + 1.7, -w[1]), at(a + 1.7, w[1]), at(a, w[0])]), z + 3.8, z + 4.1, { roof: Roof.PLAIN, wc: 0x6d4636, rc: (a + 13) % 4 ? 0x7a4e3c : 0x8d5e48, airy: true }); }
      for (let a = -10; a <= 10; a += 5) for (const e of [-1, 1]) rod(at(a, e * half(a) * 0.82), z, at(a, e * half(a) * 0.82), z + 3.8, 0.18, 0x5d3a2c);
      rod(at(-14, 0), z + 4.3, at(14, 0), z + 4.3, 0.22, 0x4a2e22); turn(...c, [[z, 3.4], [z + 1.2, 3.4]], 0x8a6248); turn(...c, [[z + 1.2, 3.8], [z + 1.4, 3.8]], 0xd9cdb8); }
    for (const q of [[13340, 3878], [13346, 3877], [13352, 3878], [13358, 3879], [13364, 3882], [13369, 3887], [13343, 3871], [13351, 3871], [13359, 3873], [13372, 3896], [13370, 3904]] as P[]) if (clear(...q, 1.2)) { table(q, 0x6d4a3a, q[0]); parasol([q[0] + 1.4, q[1] + 1], 0xf4f1ea, 1.5); }
    // the babies' pool under its ring of pale sails
    { const c: P = [13309, 3896], z = heightAt(...c); for (let k = 0; k < 6; k++) { const a = 2.6 + k * 0.82, q = (r: number, t: number): P => [c[0] + Math.cos(a + t) * r, c[1] + Math.sin(a + t) * r]; prism(ccw([q(5.6, -0.3), q(12, -0.32), q(12, 0.32), q(5.6, 0.3)]), z + 3, z + 3.3, { roof: Roof.TENT, slope: 0.4, wc: 0xe9e2d4, rc: k % 2 ? 0xe9dfca : 0xf2eadb, airy: true }); rod(q(11.6, 0), z, q(11.6, 0), z + 3, 0.12, 0xd9d4ca); } }
    canopy(rect([13393, 3894], [0.8, 0.6], 6, 4.4), 3, 0xf4f1ea, { roof: Roof.TENT, slope: 0.4 });

    // ---- the pizzeria, sushi bar and snack pavilions: long hipped roofs side by side, a flat roofed house behind
    for (const [q, c] of [["13378,3944 13396,3954.5 13400,3949 13383,3938.7", 0xd4c3a4], ["13387,3938 13405,3948 13410,3938.6 13392,3929", 0xa9604a], ["13390,3924 13410,3935 13413,3930 13394,3919", 0xd4c3a4]] as [string, number][]) block(poly(q), 3.4, 0xf0e9da, c, { roof: Roof.HIP, slope: 0.42, wall: Wall.GLASS });
    { const p = outline(153261346), z = block(p, 4.2, WHITE, FLAT, { wall: Wall.GLASS }); plant(p, z + 4.2, 4, 5106); block(rect([13421, 3928], [0.8, 0.6], 8, 6), 3, WHITE, 0xd4c3a4, { roof: Roof.HIP, slope: 0.4 }); }
    // ---- the amphitheatre: curved white terraces before a stage under a brown roof
    seats([13437, 3905], 9, 27, 178, 288, 8, 0xdcd3c2, 0.45);
    { const z = heightAt(13437, 3905), st = poly("13428,3904 13440,3898 13449,3908 13440,3918 13431,3915"); prism(st, z - 0.5, z + 1, plain(0x6a4a3c, 0x9a7a60)); canopy(poly("13432,3911 13442,3903 13448,3910 13438,3918"), 6.4, 0x8a5f4c, { roof: Roof.HIP, slope: 0.3 }, 0x5d5048); block(rect([13437, 3918], [0.8, 0.6], 14, 4), 4, 0xe4ded0, 0x8a5f4c);
      for (const q of [[13428, 3904], [13449, 3908]] as P[]) { rod(q, z, q, z + 7, 0.14, 0x4b5258); box(...q, [1, 0], 1.6, 0.6, z + 6.6, z + 7.3, plain(0x3c4247)); } }

    // ---- Kids World: a round white tent with a pennant and sails about it, the curved club house, climbing frames
    { const c: P = [13350, 3838], z = heightAt(...c); if (on(c)) { turn(...c, [[z, 0.3], [z + 7.4, 0.2]], 0xd9d4ca); turn(...c, [[z + 3, 8.6], [z + 3.4, 8], [z + 7, 0.4]], 0xf2eadb); for (let k = 0; k < 12; k++) { const a = k * 0.524, q: P = [c[0] + Math.cos(a) * 8, c[1] + Math.sin(a) * 8]; rod(q, z, q, z + 3.1, 0.11, 0xe9e2d4); rod(q, z + 3.3, c, z + 7.1, 0.1, k % 2 ? 0xd8cdb6 : 0xfbfaf6); } rod(c, z + 7, c, z + 9.4, 0.08, 0xd9dcdb); box(c[0] + 0.8, c[1], [1, 0], 1.6, 0.1, z + 8.4, z + 9.3, plain(0xd23b2e)); }
      for (const q of thick(arc([13348, 3838], 19, 100, 250, 14), 5.4, false)) prism(q, z - 0.5, z + 3.6, { wall: Wall.GLASS, roof: Roof.PLAIN, wc: 0xf0e9da, rc: 0xcfc8ba });
      for (const [q, col] of [["13361,3834 13368,3842 13358,3846", 0xf2eadb], ["13356,3826 13366,3827 13359,3832", 0xe3d6b8], ["13343,3825 13351,3821 13352,3829", 0xf2eadb]] as [string, number][]) canopy(poly(q), 3.4, col, { roof: Roof.TENT, slope: 0.35 }); }
    playground([13361, 3838], 6, 5107); playground([13342, 3848], 5, 5108);

    // ---- the cobra water park: the steel stair tower, two striped bowls, the great hooded funnel, the winding cream and green flumes
    { const z = heightAt(13385, 3785), TEAL = 0x3fb0ac, LEAF = 0x9fd09a, CREAM = 0xf0ead2;
      tower([13371, 3813], [0.87, 0.5], 7, 15, 0xf4f1ea, 0xc3cacd); for (const e of [-3.4, 3.4]) for (let h = 2; h < 15; h += 3) rod([13368 + e, 3810], z + h, [13374 + e, 3816], z + h + 3, 0.1, 0x8d979c);
      for (const [cx, cy, h] of [[13377, 3801], [13382, 3792]].map(([x, y], i) => [x, y, 10 - i * 1.5])) { for (let k = 0; k < 18; k++) { const a = arc([cx, cy], 5.4, k * 20, k * 20 + 20, 1), b = arc([cx, cy], 2.4, k * 20, k * 20 + 20, 1); prism(ccw([a[0], a[1], b[1], b[0]]), z + h, z + h + 0.5, plain(k % 2 ? TEAL : LEAF)); prism(ccw([a[0], a[1], [a[1][0] * 0.94 + cx * 0.06, a[1][1] * 0.94 + cy * 0.06], [a[0][0] * 0.94 + cx * 0.06, a[0][1] * 0.94 + cy * 0.06]]), z + h + 0.5, z + h + 1.8, plain(k % 2 ? LEAF : TEAL)); } rod([cx, cy], z, [cx, cy], z + h, 0.45, 0x9aa4aa); }
      // the hood: a great cupped fan that rises to its crest at the south-west, on steel legs
      const hood: P = [13388, 3776];
      for (let r = 0; r < 7; r++) for (let k = 0; k < 10; k++) { const a = 180 + k * 17, r0 = 2 + r * 1.7, o = arc(hood, r0 + 1.75, a, a + 17.4, 1), i = arc(hood, r0, a, a + 17.4, 1), f = 0.17 * (1 - Math.abs(k - 4.5) / 9), lift = 0.8 + r * r * f, c = (r + k) % 3 === 0 ? CREAM : (r + k) % 2 ? TEAL : LEAF; prism(ccw([i[0], o[0], o[1], i[1]]), z + 0.6 + Math.max(0, r - 1) ** 2 * f, z + lift + 0.7, plain(c, c, { airy: true })); if (r === 6 && k % 2 === 0) { rod(o[0], z, o[0], z + lift, 0.28, 0x9aa4aa); rod(o[0], z + lift + 0.7, o[1], z + lift + 0.7, 0.45, CREAM); } }
      slide([[13374, 3811, 13], [13384, 3790, 9], [13387, 3781, 5], [13387, 3773, 2]], LEAF, 3);
      slide([[13370, 3815, 14.6], [13381, 3817, 14], [13389, 3811, 12.6], ...coil([13389, 3800], 4, 110, -1.1, 11.6, 8.6), [13395, 3786, 7], [13396, 3770, 4.6], [13392, 3757, 2.4], [13398, 3750, 0.6]], CREAM, 1.7, true);
      turn(13393.5, 3752, [[z, 0.6], [z + 2, 2.6], [z + 4.4, 0.4]], CREAM);
      slide([[13372, 3809, 13], ...coil([13390, 3797], 3.6, 180, 1.2, 9, 5), [13392, 3784, 3], [13399, 3778, 0.4]], 0xd8dc74, 1.6, true);
      slide([[13368, 3810, 11], [13364, 3795, 8], ...coil([13370, 3782], 4.4, 150, 1.3, 6.4, 2.4), [13381, 3762, 0.5]], 0x5aa884, 1.6, true);
      for (const [i, c] of [LEAF, TEAL, LEAF].entries()) slide([[13372 + i * 1.7, 3808, 8], [13378 + i * 1.7, 3795, 4.6], [13384 + i * 1.7, 3783, 2.4], [13390 + i * 1.7, 3776, 0.4]], c, 1.4);
      slide([[13413, 3744, 5], ...coil([13408, 3752], 3.6, -60, 1.3, 4.4, 1), [13405, 3763, 0.4]], LEAF, 1.5); tower([13414, 3743], [1, 0], 3.4, 5, 0x3fb0ac, 0xc3cacd);
      prism(rect([13405, 3783], [0.26, -0.97], 18, 2.4), z - 0.6, z + 0.4, plain(0xd9cdb8, 0xeadfc6)); }
    block(outline(1416584968), 3.4, WHITE, 0x9aa4aa, { roof: Roof.METAL }); block(rect([13352, 3812], [0.6, -0.8], 12, 7), 3.2, 0xe4ded0, FLAT); board(13362, 3820, heightAt(13362, 3820) + 3, "AQUA", 1, 0xfbfaf6, 0x2f8f9a);

    // ---- the houses in the park: the Kuyu and Sandal restaurants, the green roofed Yasemin bar
    { const p = outline(152483590), z = block(p, 4.2, 0xf0e9da, 0x9a8878, { wall: Wall.GLASS }); prism(rect([13483, 3855], [0.96, -0.28], 14, 10), z + 4.2, z + 4.6, { roof: Roof.HIP, slope: 0.34, wc: TRIM, rc: 0xa89484 }); plant(p, z + 4.2, 6, 5109); slats(poly("13459,3843 13478,3838 13476,3831 13457,3836"), 3, 0xd9cdb8, 1.2); }
    { const p = outline(152483585), z = block(p, 3.8, WHITE, TILE, { roof: Roof.HIP, slope: 0.34, wall: Wall.GLASS }); block(poly("13519,3771 13534,3785 13546,3775 13537,3763"), 3.8, WHITE, FLAT, { wall: Wall.GLASS }); plant(poly("13522,3772 13534,3782 13543,3775 13535,3766"), z + 3.8, 5, 5110); }
    block(poly("13426,3757 13434,3760 13439,3749 13431,3746"), 3, 0xf0e9da, 0x7f9a84, { roof: Roof.HIP, slope: 0.35 });
    for (const q of [[13422, 3752], [13424, 3744], [13441, 3744], [13462, 3825], [13470, 3829], [13521, 3741], [13529, 3743], [13537, 3746], [13545, 3749]] as P[]) if (clear(...q, 1.2)) { table(q, 0xf4f1ea, q[0]); parasol([q[0] + 1.5, q[1] + 1], 0xf4f1ea, 1.4); }
    // the carousel tent beside the slides
    { const c: P = [13364, 3822], z = heightAt(...c); if (on(c)) { for (const q of arc(c, 3.6, 0, 300, 5)) rod(q, z, q, z + 2.6, 0.12, 0xd9482f); turn(...c, [[z + 2.6, 4.4], [z + 2.9, 4.2], [z + 5, 0.3]], 0xf2e4c4); turn(...c, [[z, 2.4], [z + 0.6, 2.4]], 0xd9a058); } }

    // ---- the pine wood: a house, a white party tent, the long green shed, the Kumda Kirpi grill and its picnic benches, the bow range
    block(poly("13377,3694 13386,3696.5 13391,3689 13382,3684"), 3.4, 0xe4ded0, 0x9aa0a4, { roof: Roof.HIP, slope: 0.3 });
    canopy(rect([13400.5, 3645], [0.95, 0.3], 9, 12), 3, 0xf6f3ec, { roof: Roof.TENT, slope: 0.3 }); block(poly("13381,3621 13386,3619 13390,3635 13385,3637"), 3, 0xd9d3c6, 0x7f9a84, { roof: Roof.HIP, slope: 0.3 });
    block(poly("13428,3654 13442,3664 13449,3653 13435,3644"), 3.6, 0xe9e2d4, 0x9a8878, { wall: Wall.GLASS }); block(poly("13449,3646 13456,3651 13465,3637 13458,3633"), 3.2, 0xd9cdb8, 0xc8b494, { roof: Roof.HIP, slope: 0.3 });
    for (let k = 0; k < 8; k++) { const q: P = [13419 + (k % 4) * 4.6 + (k > 3 ? 2 : 0), 3642 - Math.floor(k / 4) * 5 + (k % 4) * 2]; if (clear(...q, 1)) table(q, 0xb98a5c, 0.6, 0x8a6248); }
    for (let k = 0; k < 5; k++) { const q: P = [13408 + k * 3.4, 3606 + k * 2.4], z = heightAt(...q); if (on(q)) { rod(q, z, q, z + 1.6, 0.12, 0x8a6248); box(...q, [0.8, 0.6], 1.4, 0.3, z + 0.8, z + 2.2, plain(0xf4f1ea, 0xe0c060)); box(q[0] + 0.1, q[1] - 0.2, [0.8, 0.6], 0.6, 0.1, z + 1.2, z + 1.8, plain(0xd23b2e)); } }
    for (const [q, u] of [[[13364, 3661], [1, 0.1]], [[13375, 3662], [0.6, -0.8]], [[13381, 3655], [1, -0.2]], [[13391, 3653], [1, 0.2]], [[13412, 3661], [0.6, 0.8]], [[13398, 3690], [0.6, 0.8]]] as [P, P][]) walk([q, [q[0] + u[0] * 9, q[1] + u[1] * 9]], 1.4, 0, (x, y) => { if (clear(x, y, 0.3)) box(x, y, u, 1.1, 1.6, heightAt(x, y), heightAt(x, y) + 0.12, plain(0xf4f1ea)); });
    // the herb garden by the service gate
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const q: P = [13178 + i * 7 + j * 2, 4308 + i * 4 - j * 5]; if (on(q)) { box(...q, [0.86, 0.5], 5.4, 2.6, heightAt(...q) - 0.2, heightAt(...q) + 0.4, plain(0x8a6248, 0x6d8f4a)); for (let k = -1; k <= 1; k++) s.tree([q[0] + k * 1.5, q[1] + k * 0.9], 0.6, "bush", 5300 + i * 9 + j * 3 + k, 0.9); } }
    // the mini golf's little greens with their kerbs, humps and flags
    for (const [i, q] of ([[13383, 3673], [13390, 3675], [13396, 3672], [13386, 3667], [13394, 3666]] as P[]).entries()) { if (!on(q)) continue; const z = heightAt(...q); for (const e of thick(arc(q, 2.4, i * 70, i * 70 + 250, 10), 0.45, false)) prism(e, z - 0.3, z + 0.45, plain(0xe4ded0)); turn(...q, [[z, 0.9], [z + 0.5, 0.3]], i % 2 ? 0xc9704a : 0xd9cdb8); rod([q[0] + 1.2, q[1]], z, [q[0] + 1.2, q[1]], z + 1.6, 0.06, 0xf4f4f0); box(q[0] + 1.6, q[1], [1, 0], 0.7, 0.1, z + 1.1, z + 1.6, plain(0xd23b2e)); }
    // the crossfit frames by the slides
    for (const x of [13374, 13378.5]) { const q: P = [x, 3744], z = heightAt(...q); if (!on(q)) continue; for (const e of [-1.6, 1.6]) { rod([x + e, 3744], z, [x + e, 3744], z + 2.8, 0.14, 0x34393f); rod([x + e, 3747], z, [x + e, 3747], z + 2.8, 0.14, 0x34393f); rod([x + e, 3744], z + 2.8, [x + e, 3747], z + 2.8, 0.1, 0xd9482f); } rod([x - 1.6, 3745.5], z + 2.8, [x + 1.6, 3745.5], z + 2.8, 0.1, 0xd9482f); }
    // the basket over the half court
    { const q: P = [13351, 3704], z = heightAt(...q); if (on(q)) { rod(q, z, q, z + 3.2, 0.13, 0x3a4350); box(13350.6, 3702.6, [0.95, 0.3], 1.8, 0.16, z + 2.8, z + 4, plain(0xf4f4f0)); } }

    // ---- the beach: the white tent, Majo beach club under waves of thatch, the children's corner, the watersports hut
    canopy(poly("13475,3659 13485,3670 13496,3660 13486,3650"), 3.2, 0xf8f6f0, { roof: Roof.TENT, slope: 0.25 });
    { const p = outline(1369928516), z = level(p), u = unit(p[0], p[1]), m = middle(p); prism(offset(p, -2), z - 0.5, z + 2.8, { wall: Wall.GLASS, wc: 0x8a6248, rc: 0x7d6a52 });
      for (const q of p) rod(q, z, q, z + 3.4, 0.16, 0x8a6248);
      const n: P = [-u[1], u[0]]; for (let k = -2; k <= 2; k++) prism(rect([m[0] + u[0] * k * 6, m[1] + u[1] * k * 6], u, 6.2, 11), z + 3.3, z + 3.7, { roof: Roof.VAULT, wc: 0x8a6a4a, rc: k % 2 ? 0xa8875c : 0xb59468 });
      prism(rect([m[0] + n[0] * 8, m[1] + n[1] * 8], u, 18, 5), z, z + 3.4, { wc: 0xe4ded0, rc: 0x7f9a84 }); }
    canopy(poly("13488,3668 13495,3675 13501,3668 13494,3661"), 3, 0x5d6058); playground([13466, 3672], 5, 5111);
    block(rect([13452, 3556], [0.8, 0.6], 10, 8), 3.2, 0xc9a882, 0x8a6a52, { roof: Roof.HIP, slope: 0.3 }); for (let k = 0; k < 3; k++) box(13462 + k * 3, 3552 + k * 1.6, [0.53, -0.85], 3.2, 1.1, heightAt(13462, 3552), heightAt(13462, 3552) + 0.8, plain([0xd9482f, 0xf0c33c, 0x2f8fc0][k]));
    // hedges between the beach's gardens, the young palms in their rows, lifeguard chairs
    for (const [a, b] of [[[13425, 3598], [13447, 3567]], [[13467, 3631], [13487, 3595]], [[13555, 3692], [13573, 3658]], [[13541, 3704], [13549, 3688]]] as [P, P][]) walk([a, b], 2.2, 0, (x, y) => s.tree([x, y], 1.5, "bush", Math.round(x + y), 1.8));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) palm([13551 + i * 5 - j * 1.6, 3706 + i * 2.4 + j * 4.4 - i * 0.6], 3.6, 5200 + i * 7 + j, 1.6);
    for (const q of [[13492, 3586], [13548, 3628], [13596, 3668]] as P[]) { if (!on(q)) continue; const z = heightAt(...q); for (const e of [-0.8, 0.8]) for (const f of [-0.8, 0.8]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.7, q[1] + f * 0.7], z + 2.8, 0.11, 0xf4f4f0); box(...q, [0.8, 0.6], 1.8, 1.8, z + 2.8, z + 3, plain(0xd9d4ca)); box(...q, [0.8, 0.6], 2, 2, z + 4.4, z + 4.6, plain(0xd23b2e)); }
    // ---- the pier: a thatched shelter and loungers on its head
    { const c: P = [13645.5, 3623.5]; canopy(rect(c, [0.82, 0.57], 7, 6), 3.2, 0xa8875c, { roof: Roof.HIP, slope: 0.55 }, 0x7a5a3c); for (const e of [-1, 1]) lounger([c[0] + e * 5, c[1] + e * 2], [0.53, -0.85]); }

    // ---- people by the water, on the walks, in the park and on the sand
    crowd(poly("13300,3940 13340,3944 13370,3940 13390,3906 13360,3870 13310,3880 13280,3920"), 46, 5112); crowd(poly("13268,4092 13306,4092 13300,4068 13274,4068"), 7, 5113);
    crowd(poly("13400,3860 13440,3830 13500,3800 13520,3735 13430,3730 13432,3790"), 16, 5114); crowd(poly("13440,3600 13500,3660 13560,3700 13600,3680 13540,3610 13480,3565"), 30, 5115); crowd(poly("13366,3816 13420,3796 13426,3750 13380,3756"), 14, 5116);
  },
};
