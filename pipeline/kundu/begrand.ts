// Delphin BE Grand Resort, Lara: four eight-striped round towers under gilded domes, joined by balcony wings round a court, the great white
// round terrace, pools tiled in blue chevrons, an adventure aquapark and a children's one by the river, garden cabins, tennis, football and the
// beach with its long white awnings and pier. Read off satellite images (2026); looks from the hotel's and travel firms' aerial photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, left, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf8f4ea, OCHRE = 0xeaac6c, TILE = 0xd9bd8e, CREAM = 0xf3eee0, GOLD = 0xeab93a, RIB = 0xfbf6e4, TAUPE = 0xa28f78, BRONZE = 0x6f6253;
const ORANGE = 0xf0902c, YELLOW = 0xf2c53a, PURPLE = 0x8b4cb8, MAGENTA = 0xd2459a, GREEN = 0x4cae52, TEAL = 0x35b4c4, BLUE = 0x2f78c4, RED = 0xd9482f;
/** Along the shore, and from the gardens down to the sea. */
const U: P = [0.836, 0.549], S: P = [0.549, -0.836];
const disc = (q: P, r: number, n = 16): P[] => arc(q, r, 0, 360 - 360 / n, n - 1);

// ---- the hotel: four towers, the half-dome where three wings meet
const TOWERS: P[] = [[13843, 4319.5], [13951, 4352.5], [13922, 4245.5], [14030.5, 4317.5]], HUB: P = [13904.5, 4308];
const TERRACE: P[] = ccw([[13869.7, 4243], [13870.5, 4256], [13875, 4268], [13884, 4273], [13900, 4266], [13938, 4270], [13948, 4259], [13959, 4248], [13966, 4240], [13964, 4231.6], [13966.5, 4223.5], [13970.5, 4215.5], [13966, 4212], [13920, 4191.6], [13899.5, 4196], [13886.6, 4207], [13875, 4220], [13870.5, 4231.6]]);
const POOL_HALL: P[] = ccw([[13920, 4191.6], [13930, 4176.8], [13977, 4197.7], [13966, 4212]]);
const BAR: P[] = ccw([[13978.5, 4225.5], [13999, 4233.5], [14002, 4231], [14011, 4234.5], [14014, 4231.6], [14023, 4234], [14028.5, 4208], [14015, 4200], [14010, 4207], [13996, 4204], [13992, 4211], [13986.6, 4208]]);

// ---- water
const MAIN = ccw([[13962, 4251], [13969, 4245], [13976, 4248], [13985, 4248], [13992, 4242], [13998, 4236], [14005, 4235], [14009, 4242], [14006, 4247], [13999, 4253], [13996, 4261], [13996, 4268], [14001, 4277], [14011, 4279], [14021, 4274], [14029, 4272], [14036, 4280], [14034, 4287], [14021, 4291], [14011, 4297], [14009, 4301], [13989, 4297], [13990, 4285], [13981, 4266], [13971, 4259]]);
const ACTIVE = ccw([[14061, 4264], [14075, 4272], [14088, 4248], [14073, 4237], [14069, 4240], [14071, 4236], [14055, 4226], [14046, 4230], [14045, 4235], [14050, 4243], [14059, 4247], [14064, 4255], [14063, 4262]]);
const BEACH_POOL = ccw([[14122, 4286], [14131, 4280], [14138, 4268], [14140, 4252], [14126, 4253], [14124, 4250], [14115, 4246], [14113, 4249], [14101, 4242], [14092, 4258], [14107, 4266], [14116, 4275], [14118, 4282]]);
const SEMI: P[] = ccw([[13942, 4170], [13956, 4145], [13999, 4165], [13985, 4191]]), LOUNGE: P[] = ccw([[13934.5, 4178.5], [13938.5, 4172], [13979, 4193], [13975, 4199.5]]);
const SPA: P[] = [[13995.5, 4121], [14001, 4124.8], [14004.3, 4119], [13999, 4115.2]], CURL = curve([[13962, 4272], [13968, 4275], [13974, 4268], [13970, 4263], [13966, 4267], [13963, 4265]], 4);
const KIDS = ccw([[14121, 4383], [14113.5, 4362], [14113, 4343], [14149, 4343.5], [14148.5, 4355], [14138, 4371]]), STRIP: P[] = ccw([[14151, 4353], [14186, 4355.5], [14187, 4346.5], [14151, 4344]]);
const LANDING: P[] = ccw([[14191, 4291.5], [14198, 4278.5], [14212, 4284], [14206, 4296]]), SPLASH = curve([[14247, 4317], [14255, 4315], [14261, 4305], [14258, 4298], [14249, 4299], [14244, 4308]], 5);
/** The lazy river round the aquapark, from under the slides back to them. */
const RIVER: P[] = [[14199, 4334], [14189, 4328.5], [14176.5, 4325], [14167, 4323], [14160, 4318.5], [14155, 4308], [14151, 4300], [14150, 4292], [14153, 4285], [14159, 4278.5], [14160, 4271], [14162, 4264], [14170, 4261.5], [14177, 4263], [14184, 4261], [14190, 4257], [14198, 4256.5], [14206, 4265], [14213, 4269], [14226, 4273], [14238, 4275], [14240.5, 4283], [14239, 4292], [14240.5, 4299], [14246, 4304], [14249.5, 4309], [14249, 4315], [14245, 4320]];

// ---- the beach: the blocks of straw parasols, and the middle and length of each pair of white awnings in front of them
const STRAW: P[][] = [[[14041, 4030], [14066, 4046.5], [14075, 4035.5], [14050, 4019.5]], [[14070, 4049.5], [14088.5, 4063], [14097, 4051.5], [14078.5, 4037.5]], [[14092.5, 4067], [14108, 4077.5], [14116.5, 4067], [14100.5, 4054]], [[14169, 4123], [14180.5, 4128.5], [14191, 4112], [14178.5, 4105]], [[14182.5, 4130.5], [14198.5, 4139], [14206.5, 4126], [14191.5, 4116]]];
const AWNINGS: [P, number][] = [[[14057, 4013], 13], [[14073, 4024], 20], [[14092, 4038.5], 21], [[14114.5, 4054], 17], [[14141, 4069], 23], [[14163, 4083.5], 23], [[14185.5, 4098], 23], [[14202.5, 4112.5], 15]];
const PIER_WALK: P[] = [[14126, 4049.5], [14171, 3994]], PLATFORM: P[] = ccw([[14155, 3987], [14170.5, 3962], [14200, 3980], [14185, 4004]]), JETTY: P[] = ccw([[14064.5, 3985.5], [14067.5, 3987], [14080.5, 3964.5], [14077.5, 3963]]);

/** The east edge: a fence along the river bank. */
const BANK: P[] = [[14222, 4173], [14262, 4192], [14288, 4210], [14295, 4230], [14278, 4262], [14268, 4300], [14258, 4350], [14226, 4358], [14170, 4368], [14148, 4390], [14122, 4393]];
const FOOTBALL: P = [14236, 4227];
/** The boardwalk among the dining cabins of the south garden. */
const GARDEN_WALK: P[] = [[14004, 4116], [14016, 4108], [14024, 4100.5], [14034, 4098], [14043, 4101], [14051, 4106.5], [14057, 4113], [14061, 4121], [14066, 4131]];

export const begrand: Resort = {
  name: "begrand", zone: ZONES.begrand,
  decks: [{ p: ccw([[13805, 4340], [13830, 4372], [13900, 4392], [13985, 4385], [14050, 4325], [14045, 4230], [13995, 4140], [13940, 4140], [13866, 4215]]) }],
  pools: [
    { p: MAIN }, { p: ACTIVE }, { p: BEACH_POOL }, { p: ccw([[14122, 4286], [14131, 4280], [14138, 4268], [14139.5, 4254], [14127, 4254], [14118, 4263], [14116.5, 4274], [14118, 4282]]), c: C.AZURE, rim: 0 },
    { p: SEMI }, { p: LOUNGE, c: C.AZURE }, { p: SPA }, { p: CURL, c: C.AZURE, bathers: false }, { p: KIDS, c: C.AZURE }, { p: LANDING }, { p: SPLASH, c: C.AZURE },
  ],
  courts: [
    { kind: "tennis", at: [14134, 4202], u: [0.45, -0.89], l: 33, w: 16, round: C.CLAY, inner: C.CLAY }, { kind: "tennis", at: [14148, 4210], u: [0.45, -0.89], l: 33, w: 16, round: C.CLAY, inner: C.CLAY }, { kind: "tennis", at: [14162, 4218], u: [0.45, -0.89], l: 33, w: 16, round: C.CLAY, inner: C.CLAY },
    { kind: "tennis", at: [14152, 4171.5], u: [0.45, -0.89], l: 33, w: 16, round: C.PATH, inner: C.PATH }, { kind: "tennis", at: [14166, 4179.5], u: [0.45, -0.89], l: 33, w: 16, round: C.PATH, inner: C.PATH }, { kind: "tennis", at: [14179.5, 4187], u: [0.45, -0.89], l: 33, w: 16, round: C.PATH, inner: C.PATH },
    { kind: "football", at: FOOTBALL, u: [0.87, 0.493], l: 90, w: 50 }, { kind: "volley", at: [14229, 4148], u: U, l: 17, w: 10 }, { kind: "volley", at: [14240, 4133], u: U, l: 17, w: 10 },
  ],
  lots: [{ l: [[13918, 4386], [13934, 4391]], full: 0.6 }, { l: [[13999, 4384], [14013, 4388]], full: 0.5 }],
  edges: [
    { l: [[13779, 4337], [13825, 4264], [13864, 4210], [13900, 4156], [13932, 4116], [13962, 4063], [14006, 4004]], kind: "hedge", h: 2.2, w: 1.8 },
    { l: [[14006, 4012], [14030, 4038], [14070, 4067], [14100, 4089]], kind: "hedge", h: 2.4, w: 3 }, { l: [[14110, 4097], [14150, 4128], [14188, 4154], [14216, 4170]], kind: "hedge", h: 2.4, w: 3 },
    { l: BANK, kind: "fence", h: 1.8 }, { l: [[14222, 4176], [14262, 4195], [14286, 4212]], kind: "hedge", h: 1.6 },
    { l: [[13782, 4366], [13814, 4385], [13858, 4398]], kind: "wall", h: 1.8, c: 0xe9e4da }, { l: [[13996, 4398], [14010, 4387], [14044, 4353], [14056, 4341], [14088, 4334], [14116, 4391]], kind: "wall", h: 2, c: 0xd9d4c8 },
  ],
  rows: [
    { l: [[14101, 4286], [14111, 4288]], step: 4 }, { l: [[14141, 4340.5], [14114, 4340]], rows: 2, side: -1, step: 4 }, { l: [[14110, 4343], [14110, 4362], [14118, 4386]], side: 1, step: 4 }, { l: [[14124, 4386], [14150, 4358]], side: 1, step: 4 }, { l: [[14152, 4341], [14186, 4343]], rows: 1, side: -1, step: 3.6 },
    { l: [[14175, 4290], [14186, 4272]], rows: 2, step: 4 }, { l: [[14200, 4277], [14222, 4280]], step: 3.6 },
  ],
  fields: STRAW.map(p => ({ p: ccw(p), u: U, dx: 3.1, dy: 3.3, kind: "thatch" as const, c: 0x9b8669 })),
  piers: [{ p: ccw(rect([14148.5, 4021.75], unit(PIER_WALK[0], PIER_WALK[1]), 71.5, 4)) }, { p: PLATFORM, rail: true }, { p: JETTY }],
  lamps: [[[13797, 4352], [13820, 4355], [13868, 4356]], [[14052, 4189], [14070, 4158], [14088, 4120], [14106, 4092]], [[13995, 4022], [14040, 4053], [14090, 4085]], [[13784, 4332], [13826, 4270], [13866, 4214], [13898, 4166], [13938, 4096], [13990, 4024]], [[14062, 4332], [14120, 4334], [14165, 4336]]],
  palmRows: [
    [[14205, 4177], [14240, 4196], [14270, 4213], [14289, 4224]], [[14057, 4180], [14072, 4152], [14092, 4114], [14103, 4096]], [[14046, 4178], [14062, 4148], [14082, 4108], [14094, 4090]],
    [[14118, 4128], [14150, 4150], [14180, 4170]], [[13818, 4360], [13846, 4363], [13866, 4367]], [[14091, 4224], [14144, 4252]], [[14090, 4297], [14074, 4283], [14058, 4272]], [[13945, 4146], [13955, 4140], [13986, 4155], [14004, 4166]],
  ],
  tree: (x, y, r, k) => {
    if ([MAIN, ACTIVE, BEACH_POOL, SEMI, KIDS].some(p => inside(offset(p, 9), x, y))) return r < 2.2 ? null : "palm";
    if (y > 4340 || x > 14255 || (x < 13950 && y < 4210)) return k < 0.6 ? "leaf" : "pine";
    if (GARDEN_WALK.some(([a, b]) => Math.hypot(x - a, y - b) < 9)) return null;
    if (y < 4097 && x > 13975) return k < 0.22 ? "palm" : null;   // a lawn with young palms well apart
    return k < 0.4 ? "palm" : k < 0.65 ? "pine" : "leaf";
  },

  ground({ paint, way, ring, outline }) {
    // ---- the way in: forecourt behind the gate, the two lanes with a palm garden between them, the turning circle under the canopy, service road and yard
    paint(ccw([[13771, 4340], [13783, 4364], [13812, 4378], [13818, 4357], [13817, 4343], [13796, 4336], [13782, 4337]]), C.TARMAC);
    way([[13800, 4346], [13830, 4350], [13866, 4352], [13882, 4357], [13890, 4368]], 9, C.TARMAC); way([[13808, 4364], [13845, 4376], [13872, 4377], [13890, 4368]], 8, C.TARMAC); paint(disc([13890, 4367], 15, 24), C.TARMAC);
    paint(ccw([[13815, 4357], [13850, 4370], [13871, 4371], [13875, 4363], [13868, 4357], [13834, 4356]]), C.LAWN); paint(ccw([[13898, 4350], [13908, 4346], [13940, 4368], [13930, 4380], [13903, 4379]]), C.PAVERS);
    way([[13814, 4381], [13855, 4394], [13892, 4398], [13934, 4404], [13970, 4398], [13992, 4384], [14014, 4363], [14040, 4340]], 7, C.CONCRETE); way([[13850, 4384], [13878, 4389], [13903, 4387]], 4, C.RUBBER);
    paint(ccw([[13994, 4386], [14017, 4393], [14022, 4384], [14012, 4367], [14000, 4374]]), C.CONCRETE); way([[14040, 4340], [14062, 4334], [14090, 4332], [14118, 4334], [14140, 4336], [14170, 4338]], 3, C.KORDON);
    // ---- the service road down the Titanic side, past the terrace and the gardens to the beach
    way([[13785, 4338], [13805, 4305], [13838, 4266], [13860, 4232], [13874, 4208], [13896, 4168], [13912, 4140], [13936, 4096], [13958, 4058], [13990, 4022], [14002, 4012]], 4.2, C.TARMAC);
    // ---- the court of the hotel: terracotta in a grid of brick, lawn crescents, the round stage square with its tiers, rows of tables
    const court = ccw([[13918, 4302], [13926, 4262], [13940, 4256], [13958, 4250], [13966, 4252], [13982, 4268], [13990, 4296], [14012, 4301], [14016, 4306], [14004, 4314], [13966, 4346], [13944, 4330]]);
    paint(court, C.TERRACE); for (let k = -5; k <= 9; k++) { way([[13916 + k * 9, 4250 - k * 5], [13966 + k * 9, 4334 - k * 5]], 0.5, C.BRICKS); way([[13918 + k * 5, 4258 + k * 9], [14005 + k * 5, 4206 + k * 9]], 0.5, C.BRICKS); }
    paint(disc([13975, 4288], 19, 28), C.KORDON); for (const r of [7, 11, 15]) ring(disc([13975, 4288], r, 28), 0.5, C.BRICKS);
    for (const [a, b] of [[104, 152], [163, 215]]) paint(ccw([...arc([13975, 4288], 27, a, b, 8), ...arc([13975, 4288], 21, b, a, 8)]), C.LAWN);
    paint(curve([[13958, 4262], [13966, 4278], [13978, 4266], [13970, 4258]], 4), C.BEDS);
    // ---- decks round the pools
    for (const p of [MAIN, ACTIVE, BEACH_POOL]) ring(p, 13, C.KORDON);
    paint(ccw([[13952, 4251], [13964, 4238], [13972, 4226], [13980, 4220], [14012, 4232], [14006, 4252], [13990, 4254], [13968, 4262]]), C.TERRACE);
    paint(ccw([[14040, 4220], [14058, 4214], [14092, 4232], [14120, 4240], [14146, 4246], [14148, 4266], [14138, 4290], [14122, 4296], [14100, 4288], [14078, 4284], [14062, 4280], [14044, 4244]]), C.KORDON);
    for (const p of [SEMI, LOUNGE]) ring(p, 11, C.KORDON);
    // ---- walks of the gardens
    way([[13990, 4300], [14030, 4300], [14062, 4288], [14092, 4292], [14125, 4296], [14146, 4300], [14152, 4332]], 3, C.KORDON); way([[14012, 4232], [14034, 4236], [14046, 4222], [14052, 4196]], 3.4, C.KORDON); way([[13975, 4199], [14000, 4200], [14030, 4190], [14052, 4189]], 3.4, C.KORDON);
    way([[14052, 4189], [14066, 4210], [14092, 4222], [14146, 4250], [14155, 4262]], 3, C.KORDON); way([[14146, 4250], [14174, 4222], [14186, 4196], [14200, 4180], [14216, 4171]], 4, C.KORDON); way([[14060, 4224], [14090, 4200], [14118, 4178]], 3, C.KORDON);
    way([[13996, 4116], [13988, 4140], [13975, 4148]], 2.2, C.KORDON); way([[14052, 4189], [14040, 4168], [14018, 4168], [13998, 4156]], 2.6, C.KORDON);
    way([[14052, 4189], [14060, 4178], [14072, 4153], [14086, 4126], [14096, 4106], [14107, 4091]], 5.4, C.PLAZA); way([[13998, 4022], [14030, 4046], [14060, 4065], [14098, 4090], [14130, 4113], [14164, 4141], [14196, 4164], [14214, 4172]], 3.4, C.KORDON);
    // ---- the fountain circle, the spa pool's terrace, the winding walk among the cabins on white gravel drawn with dark rings
    paint(disc([14052, 4189], 10, 24), C.PLAZA); ring(disc([14052, 4189], 6.5, 24), 0.6, C.BRICKS);
    paint(ccw([[13991, 4117], [14001, 4129], [14010, 4120], [14000, 4109]]), C.TERRACE);
    way(GARDEN_WALK.slice(1), 9, C.PLAZA); for (const q of [[14023, 4099], [14032, 4097], [14041, 4099.5], [14050, 4105], [14058, 4115]] as P[]) ring(disc(q, 2.8), 0.7, C.BASALT); way(GARDEN_WALK, 2, C.WOOD);
    // ---- the event hall's yards
    paint(ccw([[14055, 4186], [14066, 4214], [14118, 4208], [14134, 4166], [14080, 4136], [14060, 4170]]), C.KORDON);
    paint(ccw([[14083, 4137], [14112, 4159], [14128, 4165], [14140, 4146], [14126, 4125], [14098, 4112]]), C.LAWN); paint(ccw([[14106, 4146], [14126, 4157], [14138, 4137], [14118, 4126]]), C.CONCRETE); way([[14097, 4139], [14112, 4147]], 2.4, C.SIGNAL);
    paint(outline(1321866691), C.KORDON); ring(outline(1321866691), 6, C.KORDON);
    // ---- the aquapark: warm paving inside the river, the red jogging loop, lawns and rock round it
    paint(ccw([[14162, 4290], [14172, 4304], [14170, 4316], [14188, 4322], [14214, 4336], [14252, 4340], [14262, 4322], [14262, 4302], [14250, 4294], [14234, 4284], [14222, 4278], [14198, 4266], [14174, 4270], [14166, 4280]]), C.KORDON);
    paint(ccw([[14170, 4292], [14178, 4306], [14212, 4318], [14238, 4318], [14232, 4286], [14204, 4272], [14180, 4274]]), C.TERRACE);
    way([[14164, 4304], [14176, 4295], [14188, 4284], [14201, 4277], [14214, 4285.5], [14228, 4285], [14243, 4274], [14250, 4292], [14262, 4310], [14258, 4334], [14244, 4340]], 1.8, C.SIGNAL);
    way(RIVER, 10, C.RIM); way(RIVER, 7.6, C.WATER); way([[14173, 4322], [14166, 4318.5], [14162, 4314], [14167, 4312.5], [14173, 4318]], 2.4, C.WATER);
    paint(ccw([[14108, 4340], [14118, 4394], [14140, 4376], [14152, 4358], [14189, 4358], [14190, 4340]]), C.KORDON);
    paint(STRIP, C.ROSE); for (let k = 0; k < 7; k++) paint(disc([14154.5 + k * 5, 4348 + (k % 2) * 3 + k * 0.2], 2.6), [C.COBALT, C.AZURE, C.OCHRE, C.ACRYLIC][k % 4]);
    // ---- the north: the fun fair's coloured walks, the children's castle garden
    paint(ccw([[13808, 4386], [13826, 4394], [13860, 4401], [13900, 4403], [13918, 4408], [13920, 4420], [13870, 4421], [13830, 4416], [13808, 4400]]), C.LAWN);
    way([[13810, 4392], [13826, 4400], [13845, 4396], [13866, 4403], [13884, 4406], [13900, 4400], [13916, 4410]], 3.6, C.HARD); way([[13826, 4400], [13826, 4412], [13852, 4414], [13866, 4403]], 3, C.HARD);
    for (const [x, y, r] of [[13832, 4404, 6], [13876, 4405, 6], [13818, 4397, 5], [13893, 4399, 5], [13861, 4411, 4]]) paint(disc([x, y], r), C.HARD);
    paint(ccw([[13942, 4408], [13970, 4404], [13992, 4402], [14006, 4420], [14002, 4446], [13975, 4462], [13950, 4446]]), C.LAWN); way([[13934, 4409], [13950, 4412], [13966, 4406], [13980, 4404]], 3, C.ROSE);
    // ---- the beach's boards: along the back and the front of the parasols, out between them towards the water
    for (const l of [[[14035, 4028], [14104, 4077]], [[14047, 4016], [14124, 4068]], [[14155, 4113], [14199, 4142], [14214, 4151], [14228, 4162]], [[14156, 4101], [14207, 4134]], [[14035, 4028], [14059, 3996]], [[14066, 4050], [14090, 4017]], [[14090, 4067], [14113, 4033]], [[14108, 4089], [14134, 4051]], [[14139, 4098], [14154, 4076]], [[14161, 4113], [14177, 4088]], [[14180, 4129], [14200, 4099]], [[14206, 4133], [14219, 4111]], [[14047, 4016], [14022, 3999]]] as P[][]) way(l, 2.6, C.SLATE);
    paint(ccw([[14153, 4119], [14163, 4105], [14178, 4103], [14169, 4126]]), C.KORDON);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, cabin, shade, lounger, parasol, table, person, clear, palm, boulder, heightAt, classAt, slide, coil, seats, footbridge, plant, fountain, flags, playground, crowd, plain, outline, floor, board, add } = s;
    const g = heightAt(...HUB);
    const gold = (x: number, y: number, z: number, r: number, gores = Array.from({ length: 36 }, (_, k) => (k % 6 ? GOLD : RIB))) => {
      add({ k: "lathe", x, y, prof: [[z, r], [z + r * 0.26, r * 0.97], [z + r * 0.52, r * 0.82], [z + r * 0.72, r * 0.58], [z + r * 0.84, r * 0.32], [z + r * 0.9, r * 0.16]], tex: Tex.PLAIN, c: GOLD, seed: Math.round(x), gores });
      turn(x, y, [[z + r * 0.9, r * 0.22], [z + r * 1.08, r * 0.22]], RIB); turn(x, y, [[z + r * 1.08, r * 0.23], [z + r * 1.2, r * 0.14], [z + r * 1.28, r * 0.05], [z + r * 1.75, 0.1]], GOLD);
    };
    // ---- the four towers: white with eight ochre stripes of arched windows, a tiled mansard with dormers, an arched drum, the gilded dome
    const bigTower = (c: P) => {
      prism(disc(c, 16.2, 20), g - 2, g + 4.6, { wall: Wall.ARCHES, wc: WHITE, rc: TILE });
      prism(disc(c, 15.5, 20), g + 4.6, g + 27, { wall: Wall.PALACE, wc: WHITE, rc: TILE, floor: 3.2, bright: true });
      for (let k = 0; k < 8; k++) {
        const a = k * 45 + 22.5, r = (a * Math.PI) / 180, d: P = [Math.cos(r), Math.sin(r)];
        prism(ccw([...arc(c, 16.1, a - 10, a + 10, 2), ...arc(c, 15.2, a + 10, a - 10, 2)]), g + 4.6, g + 27, { wc: OCHRE, rc: CREAM, bright: true });
        if (d[1] < 0.5) for (let f = 0; f < 7; f++) { const z = g + 5.3 + f * 3.2; box(c[0] + d[0] * 16.1, c[1] + d[1] * 16.1, left(d), 2.2, 0.3, z, z + 2.2, plain(RIB)); box(c[0] + d[0] * 16.25, c[1] + d[1] * 16.25, left(d), 1.4, 0.2, z + 0.3, z + 1.8, plain(0x4f6a80)); }
      }
      turn(...c, [[g + 27, 16.6], [g + 27.8, 16.6]], WHITE);
      prism(disc(c, 15.2, 20), g + 27.8, g + 30, { wall: Wall.PALACE, wc: WHITE, rc: TILE, floor: 2.4 });
      turn(...c, [[g + 30, 16.2], [g + 30.4, 15.8], [g + 35, 9]], TILE, Tex.TILES);
      for (let k = 0; k < 12; k++) { const a = k * 0.5236, d: P = [Math.cos(a), Math.sin(a)]; box(c[0] + d[0] * 13.6, c[1] + d[1] * 13.6, d, 2.4, 1.8, g + 30, g + 32.4, { roof: Roof.HIP, slope: 1, wc: WHITE, rc: TILE }); }
      prism(disc(c, 8.4, 8), g + 34, g + 41, { wc: WHITE, rc: WHITE });
      for (let k = 0; k < 8; k++) { const r = k * 0.7854 + 0.3927, d: P = [Math.cos(r), Math.sin(r)], x = c[0] + d[0] * 7.85, y = c[1] + d[1] * 7.85; box(x, y, left(d), 3, 0.3, g + 35.4, g + 39, plain(0x6c8ca4)); box(x, y, left(d), 1.8, 0.3, g + 39, g + 39.9, plain(0x6c8ca4)); box(x, y, left(d), 0.25, 0.45, g + 35.4, g + 39.9, plain(RIB)); }
      turn(...c, [[g + 41, 9], [g + 41.8, 9]], WHITE); for (const q of disc(c, 8.6, 8)) turn(...q, [[g + 41.8, 0.5], [g + 43, 0.45], [g + 43.8, 0.08]], GOLD);
      gold(...c, g + 41.8, 7.6);
    };
    // the wings: a glass ground floor, seven floors of balconies, a tiled roof with a row of dormers on either side and the machines between
    const body = outline(319643545), east = outline(1321866684);
    for (const p of [body, east]) { prism(p, g - 2, g + 4.6, { wall: Wall.GLASS, wc: WHITE, rc: CREAM }); prism(p, g + 4.6, g + 25.6, { wall: Wall.CUBES, wc: WHITE, rc: 0xcfc9bc, floor: 3, bright: true }); }
    const wingRoof = (a: P, b: P, w: number) => {
      const u = unit(a, b), n = left(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t: number, e: number): P => [a[0] + u[0] * t + n[0] * e, a[1] + u[1] * t + n[1] * e], z = g + 25.6;
      for (const e of [-1, 1]) {
        prism(rect(at(l / 2, e * (w / 2 - 3.4)), u, l, 6.8), z, z + 0.4, { roof: Roof.HIP, slope: 0.6, wc: WHITE, rc: TILE });
        for (let t = 2.6; t < l - 2; t += 3.9) box(...at(t, e * (w / 2 - 1.4)), [n[0] * e, n[1] * e], 2.6, 1.8, z, z + 1.7, { roof: Roof.HIP, slope: 1.1, wc: WHITE, rc: TILE });
      }
      const flat = rect(at(l / 2, 0), u, l, w - 13.6); prism(flat, z, z + 1, { wc: CREAM, rc: 0xb9b5ad }); plant(flat, z + 1, Math.round(l / 2.4), Math.round(a[0]));
    };
    wingRoof([13858, 4315.5], [13895, 4310.5], 25); wingRoof([13911, 4314], [13938, 4338], 23); wingRoof([13906.5, 4297], [13918, 4255], 24); wingRoof([13976, 4361], [14016, 4327], 25);
    // the hub: a white pylon with the gilded emblem towards the court, a drum, the half-dome ribbed in gold
    box(13916.5, 4298.5, [0.55, 0.835], 9, 4, g - 2, g + 31, { wc: WHITE, rc: CREAM }); box(13918.4, 4297.3, [0.55, 0.835], 3.6, 0.5, g + 26, g + 29.6, plain(GOLD)); box(13918.6, 4297.1, [0.55, 0.835], 1.8, 0.5, g + 26.9, g + 28.7, plain(RIB));
    box(13917, 4298.2, [0.55, 0.835], 2.4, 3.6, g + 4.6, g + 24, { wall: Wall.CURTAIN, wc: 0x7fa6bc, rc: CREAM });
    prism(disc(HUB, 13.5, 6), g + 25.6, g + 30.5, { wall: Wall.PALACE, wc: WHITE, rc: CREAM, floor: 4.6 }); turn(...HUB, [[g + 30.5, 9.6], [g + 33, 9.6]], WHITE);
    gold(...HUB, g + 33, 9, [RIB, RIB, GOLD, RIB, RIB, GOLD, RIB, RIB, GOLD, RIB, RIB, GOLD, RIB, RIB, GOLD, RIB, RIB, GOLD]);
    for (const c of TOWERS) bigTower(c);
    // ---- the canopy over the door with its blue fretted edge and pointed prow, the name, flags
    { const p = outline(319643544); canopy(p, 8, CREAM, {}, 0xb5623f); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; rod(a, g + 8.6, b, g + 8.6, 0.55, 0x8fb6cf); });
      prism(ccw([[13894, 4361], [13887.5, 4338], [13903, 4347]]), g + 8.4, g + 9, { roof: Roof.HIP, slope: 0.35, wc: WHITE, rc: CREAM }); }
    for (const l of [[[13850, 4381.5], [13878, 4386.5], [13904, 4384.5]], [[13849, 4386.5], [13877, 4391.5], [13903, 4389.5]]] as P[][]) walk(l, 3, 1.5, (x, y, dx, dy) => box(x, y, [dx, dy], 3.1, 0.5, heightAt(x, y) - 0.5, heightAt(x, y) + 1, plain(WHITE)));   // the ramp's parapets
    board(13908, 4343, g + 9, "BE GRAND", 1.2, 0x8a6a2a, RIB); flags([[13903, 4376], [13920, 4383]], 6);
    // the horses leaping from their fountain in the turning circle
    { const q: P = [13885, 4369], z = heightAt(...q); turn(...q, [[z, 5.4], [z + 0.8, 5.4]], 0xf1ead8); turn(...q, [[z + 0.8, 4.6], [z + 0.9, 4.6]], 0x6fc4d8);
      for (const [dx, d] of [[-2, -1], [2, 1]]) { const x = q[0] + dx, y = q[1]; for (const e of [-0.4, 0.4]) { rod([x - d * 0.9, y + e], z + 0.8, [x - d * 0.6, y + e], z + 2.6, 0.18, BRONZE); rod([x + d * 1.5, y + e], z + 2.2, [x + d * 0.8, y + e], z + 3, 0.16, BRONZE); }
        rod([x - d * 0.8, y], z + 2.8, [x + d * 0.8, y], z + 3.3, 0.6, BRONZE); rod([x + d * 0.8, y], z + 3.4, [x + d * 1.5, y], z + 4.7, 0.3, BRONZE); rod([x + d * 1.5, y], z + 4.7, [x + d * 2.1, y], z + 4.2, 0.24, BRONZE); rod([x - d * 0.9, y], z + 3, [x - d * 1.7, y], z + 1.9, 0.14, BRONZE); } }
    // the gate: a white arch between two round posts with gilt caps
    { const a: P = [13776.5, 4342], b: P = [13784, 4360], z = heightAt(...a); for (const q of [a, b]) { turn(...q, [[z, 2.1], [z + 7.4, 1.9]], WHITE); turn(...q, [[z + 7.4, 2.5], [z + 8, 2.5]], TILE); gold(...q, z + 8, 1.8); }
      const u = unit(a, b); for (let k = 0; k < 14; k++) { const t = (k + 0.5) / 14, h = z + 6 + Math.sin(t * Math.PI) * 2.2; box(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, u, 1.45, 2.4, h, h + 1.1, plain(WHITE, CREAM, { airy: true })); } }
    // ---- low wings round the western tower: lounges and the spa's roofs
    block(outline(319643549), 5, WHITE, CREAM, { wall: Wall.GLASS });
    for (const [p, h] of [[[[13844, 4269], [13858, 4269], [13858, 4296], [13844, 4296]], 5.6], [[[13860, 4272], [13873, 4265], [13881, 4285], [13868, 4292]], 6.4], [[[13846, 4256], [13866, 4256], [13866, 4267], [13846, 4267]], 3.4]] as [P[], number][]) { const q = ccw(p), z = block(q, h, WHITE, CREAM, { wall: Wall.GLASS }); plant(q, z + h, 4, Math.round(p[0][0])); }
    plant(outline(319643549), heightAt(13860, 4290) + 5, 10, 58);
    for (let k = 0; k < 8; k++) block(rect([13830 + k * 4.4, 4288 - k * 6.2], [0.58, -0.815], 6, 4.4), 3, 0x8d9296, 0x6f757c);
    for (let k = 0; k < 3; k++) { const y = 4218 + k * 5; rod([13866, y], heightAt(13866, y), [13876, y + 5], heightAt(13866, y) + 3, 0.3, WHITE); rod([13876, y], heightAt(13876, y), [13866, y + 5], heightAt(13876, y) + 3, 0.3, WHITE); }
    // ---- the great round terrace over the restaurants: glass walls, a white roof stepped up round the southern tower
    prism(TERRACE, g - 2, g + 7, { wall: Wall.GLASS, wc: WHITE, rc: 0xf1ebdc });
    TERRACE.forEach((a, i) => { const b = TERRACE[(i + 1) % TERRACE.length]; rod(a, g + 7.3, b, g + 7.3, 0.45, WHITE); });
    { const c = TOWERS[2], p = arc(c, 37, 118, 352, 30); prism(ccw([...p, [c[0], c[1]]]), g + 7, g + 8.2, { wc: 0xe3dccb, rc: 0xf8f4e8 });
      for (let k = 0; k <= 13; k++) { const a = ((118 + k * 18) * Math.PI) / 180, d: P = [Math.cos(a), Math.sin(a)]; box(c[0] + d[0] * 26.5, c[1] + d[1] * 26.5, d, 20, 0.35, g + 8.2, g + 8.26, plain(0xd9d1bd)); box(c[0] + d[0] * 43, c[1] + d[1] * 43, d, 11, 0.35, g + 7, g + 7.06, plain(0xd9d1bd)); } }   // the seams of its roof
    // the indoor pool's hall under a white frame of glass
    { prism(POOL_HALL, g - 2, g + 4.6, { wall: Wall.GLASS, wc: WHITE, rc: 0xcfdde0 }); const u = unit([13930, 4176.8], [13977, 4197.7]), n = left(u), at = (a: number, e: number): P => [13930 + u[0] * a + n[0] * e, 4176.8 + u[1] * a + n[1] * e];
      for (let a = 0; a <= 51; a += 6.4) box(...at(a, 8.8), n, 17.6, 0.9, g + 4.6, g + 4.9, plain(CREAM)); for (const e of [0.4, 6, 11.6, 17.2]) box(...at(25.6, e), u, 51.4, 0.7, g + 4.7, g + 5, plain(CREAM)); }
    for (let k = 0; k < 13; k++) { const t = (k + 0.5) / 13, q: P = [13936.4 + t * 40.8, 4175.4 + t * 20.6]; box(...q, [-0.45, 0.893], 3.6, 1, heightAt(...q), heightAt(...q) + 0.4, plain(0xf8f6f0)); }
    // ---- the tiles of the pools: nested squares of darker blue round a navy cross
    const tiles = (p: P[], centres: P[], step = 4.2) => {
      const n = left(U), z = heightAt(...centres[0]) + 0.02, lay = (c: P, a: P, b: P, w: number, col: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), m = Math.ceil(l / 1.6); for (let i = 0; i < m; i++) { const t = ((i + 0.5) / m) * l, x = a[0] + u[0] * t, y = a[1] + u[1] * t; if (inside(p, x, y) && centres.every(o => o === c || Math.hypot(x - c[0], y - c[1]) <= Math.hypot(x - o[0], y - o[1]))) box(x, y, u, l / m + 0.1, w, z, z + 0.03, plain(col)); } };
      for (const c of centres) {
        const at = (a: number, e: number): P => [c[0] + U[0] * a + n[0] * e, c[1] + U[1] * a + n[1] * e];
        for (let d = step; d < 30; d += step) for (const [a, b] of [[at(-d, -d), at(d, -d)], [at(d, -d), at(d, d)], [at(d, d), at(-d, d)], [at(-d, d), at(-d, -d)]]) lay(c, a, b, 1, 0x35a4d6);
        lay(c, at(-34, 0), at(34, 0), 1.3, 0x3567b4); lay(c, at(0, -34), at(0, 34), 1.3, 0x3567b4);
      }
    };
    tiles(MAIN, [[13994, 4262], [14012, 4286]]); tiles(ACTIVE, [[14070, 4255]]); tiles(LANDING, [[14201.5, 4287.5]], 2.4);
    { const u = unit([13942, 4170], [13985, 4191]), n = left(u); for (let k = 1; k < 9; k++) { const q: P = [13964 - n[0] * (k * 3.05 - 14.5) + 6.5, 4168 - n[1] * (k * 3.05 - 14.5)]; box(q[0], q[1], u, 42, 0.4, heightAt(...q) + 0.02, heightAt(...q) + 0.05, plain(0x2f6fc0)); } }
    // ---- loungers along the pools' edges, a white parasol by every other pair
    const beds = (p: P[], out: number, step: number, open = true) => walk([...p, p[0]], step, step / 2, (x, y, dx, dy, at) => {
      const q: P = [x + dy * out, y - dx * out], k = Math.round(at * 7 + p[0][0]);
      if (classAt(...q) === C.WATER || classAt(...q) === C.AZURE || classAt(...q) === C.RIM || !clear(...q, 1.3)) return;
      for (const e of [-0.65, 0.65]) lounger([q[0] + dx * e, q[1] + dy * e], [-dy, dx], e < 0 ? 0xf8f6f0 : 0xdfe9ef);
      if (Math.round(at / step) % 2) return;
      const w: P = [q[0] + dy * 1.6, q[1] - dx * 1.6]; if (!clear(...w, 0.8) || classAt(...w) === C.WATER) return;
      if (open) parasol(w, 0xf8f6f0, 1.5); else turn(...w, [[heightAt(...w), 0.08], [heightAt(...w) + 1.2, 0.34], [heightAt(...w) + 2.8, 0.06]], 0xf8f6f0);
      if (hash(k, 3, 9) < 0.3) person(q[0] + dy * 3, q[1] - dx * 3, 500000 + k);
    });
    // ---- the pool bar under its brown roofs, the gilt kiosk, the round stage with its tiers of tables and its arch
    block(BAR, 4.4, WHITE, TAUPE, { wall: Wall.GLASS }); block(rect([14004, 4218], U, 13, 8), 5.4, WHITE, 0x948069);
    { const q: P = [13986, 4235], z = heightAt(...q); box(...q, U, 4.6, 4.6, z, z + 3, { wall: Wall.GLASS, wc: WHITE, rc: CREAM }); gold(...q, z + 3, 2.4); }
    { const c: P = [13975, 4288], z = heightAt(...c); for (const [r, n] of [[9, 7], [13, 10], [17, 13]]) for (let k = 0; k < n; k++) { const a = 1.75 + (k / (n - 1)) * 2.5; table([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], 0xf8f6f0, a, 0xa06a52); }
      for (let k = 0; k < 9; k++) { const t = (k / 8) * Math.PI, q: P = [c[0] + 6 + Math.cos(t) * 1.4, c[1] + 4 + Math.cos(t) * 3.6], w: P = [c[0] + 6 + Math.cos(t + 0.39) * 1.4, c[1] + 4 + Math.cos(t + 0.39) * 3.6]; if (k < 8) rod(q, z + Math.sin(t) * 5, w, z + Math.sin(t + 0.39) * 5, 0.22, RED); } }
    // ---- rows of tables in the court's north, white awnings along the wings' feet
    { const u = unit([13976, 4361], [14016, 4327]), n = left(u); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const q: P = [13954 + u[0] * i * 4.4 - n[0] * j * 4.2, 4337 + u[1] * i * 4.4 - n[1] * j * 4.2]; if (clear(...q, 1.2) && hash(i, j, 71) < 0.9) table(q, 0xf8f6f0, Math.atan2(u[1], u[0])); } }
    for (const [a, b, w] of [[[13964, 4337], [14003, 4304], 5], [[13924.5, 4302], [13947, 4324], 4.6], [[13920, 4265], [13915, 4292], 4.6], [[13934, 4327], [13962, 4343], 4]] as [P, P, number][]) canopy(rect([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), w), 3.4, 0xf4f0e4);
    // ---- the garden restaurant under the gilded dome, the brown-roofed hall of the meetings with its open-air theatre
    { const p = outline(1321866691), z = block(p, 5.4, WHITE, 0x8f7f6e, { wall: Wall.GLASS }), c: P = [14096, 4306]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; rod(a, z + 5.7, b, z + 5.7, 0.3, WHITE); }); turn(...c, [[z + 5.4, 6.4], [z + 6.4, 6]], CREAM); gold(...c, z + 6.4, 5); }
    for (const [id, h] of [[1321866701, 6.4], [1321866702, 7]]) { const p = outline(id), z = block(p, h, WHITE, TAUPE, { wall: Wall.PLAIN }); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; rod(a, z + h + 0.1, b, z + h + 0.1, 0.25, 0x6f6258); }); }
    { const p = ccw([[14077.5, 4192], [14084, 4180.5], [14100.5, 4190], [14096, 4199], [14088, 4200.5]]); block(p, 8.4, 0x57504c, 0x4c4642); board(14081, 4184, heightAt(14081, 4184) + 6.6, "DELPHIN", 0.9, 0x2a5a8a, WHITE); }
    { const u: P = [0.88, 0.48], n: P = [0.48, -0.88], z = heightAt(14097, 4176) + 7.05; for (let j = 0; j < 6; j++) for (let i = -6; i <= 6; i++) { const q: P = [14092 + u[0] * i * 1.7 + n[0] * j * 2, 4183 + u[1] * i * 1.7 + n[1] * j * 2]; box(...q, u, 0.9, 0.8, z, z + 0.6, plain(0xf8f6f0)); } }
    block(rect([14139, 4153], [0.5, -0.87], 15, 11), 4, 0xc9ced0, 0x8d949a, { roof: Roof.METAL });
    for (let k = 0; k < 5; k++) parasol([14090 + k * 1.6, 4129 - k * 3], 0xc8362c, 1.7);
    // ---- the fountain circle: the bronze tree with its golden crown, a violet-domed kiosk
    { const q: P = [14052, 4189], z = heightAt(...q); fountain([14052, 4180.5], 2); turn(...q, [[z, 3.4], [z + 0.5, 3.2]], 0xf1ead8); rod(q, z, q, z + 4.6, 0.55, 0x6d4f38);
      for (let k = 0; k < 14; k++) { const a = k * 0.449, x = q[0] + Math.cos(a) * 3.4, h = z + 7.4 + Math.sin(a) * 3.4, next: P = [q[0] + Math.cos(a + 0.449) * 3.4, q[1]]; rod([x, q[1]], h, next, z + 7.4 + Math.sin(a + 0.449) * 3.4, 0.3, 0x6d4f38); turn(x, q[1] - 0.2, [[h - 0.8, 0.5], [h, 1.1], [h + 0.8, 0.4]], 0x4f8a48); }
      turn(...q, [[z + 11, 1.4], [z + 12, 1.7], [z + 12.2, 1]], GOLD); for (const e of [-1.2, 0, 1.2]) turn(q[0] + e, q[1], [[z + 12, 0.3], [z + 13.4, 0.08]], GOLD); }
    { const q: P = [14036, 4213], z = heightAt(...q); for (const w of disc(q, 2.6, 6)) rod(w, z, w, z + 3, 0.16, WHITE); turn(...q, [[z + 3, 3.2], [z + 3.6, 3], [z + 4.8, 2], [z + 5.6, 0.5], [z + 6.6, 0.1]], 0x9a4f8a); }
    for (const q of [[14118, 4290], [13950, 4246]] as P[]) { const z = heightAt(...q); turn(...q, [[z, 1.6], [z + 2.8, 1.6]], 0xf1ead8); turn(...q, [[z + 2.8, 2.1], [z + 3.4, 1.8], [z + 4.6, 0.1]], 0xb0587a); }
    // the lifeguards' chairs
    for (const q of [[14098, 4253], [13946, 4158], [14041, 4244]] as P[]) { const z = heightAt(...q); for (const e of [-0.8, 0.8]) for (const f of [-0.8, 0.8]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.5, q[1] + f * 0.5], z + 3.2, 0.12, WHITE); box(...q, U, 1.5, 1.5, z + 3.2, z + 3.5, plain(WHITE)); box(...q, U, 1.8, 1.8, z + 4.8, z + 5, plain(RED)); for (const e of [-0.6, 0.6]) rod([q[0] + e, q[1]], z + 3.4, [q[0] + e, q[1]], z + 4.8, 0.08, WHITE); }
    // ---- the south garden: pavilions with little gilt domes, the dining cabins under dark roofs along the walk, pergolas, a gardener's hut
    for (const [q, l, w, domes] of [[[14016, 4173], 15, 7, [-4.5, 4.5]], [[14036, 4165], 11, 10, [-2]], [[14082, 4101], 8, 15, [0]]] as [P, number, number, number[]][]) { const u: P = [0.95, 0.3], z = block(rect(q, u, l, w), 3.6, WHITE, 0xd9d3c6, { wall: Wall.GLASS }); for (const e of domes) gold(q[0] + u[0] * e, q[1] + u[1] * e, z + 3.6, 2.2); }
    for (const [x, y, a] of [[14030.5, 4104.5, 0.3], [14020, 4094.5, 1.3], [14034, 4090.5, 0.2], [14045.5, 4097.5, 0.5], [14041.5, 4111, 0.6], [14048.5, 4114, 0.8], [14059.5, 4106.5, 0.9], [14058, 4098.5, 0.2], [14066, 4118, 1.2], [14070, 4129, 1.1], [14008, 4104, 0.6]]) cabin([x, y], [Math.cos(a), Math.sin(a)], 5.2, 0x7c6a5c);
    slats([[13960, 4076], [13973, 4084], [13982, 4073], [13969, 4066]], 3, 0x9a9490, 1.6); slats([[13969, 4097], [13983, 4107], [13989.5, 4100], [13975.5, 4089]], 3, 0x9a9490, 1.6);
    block(rect([13955.5, 4098], [0.8, 0.6], 8, 6), 3, 0xe9e2d4, 0xb4775a, { roof: Roof.HIP, slope: 0.45 }); block(rect([14070, 4150], [0.49, -0.87], 9, 6), 3.2, WHITE, TAUPE);
    // ---- the children's water park: the many-coloured castle of pipes in its pale pool, spray toys on the coloured strip
    { const z = heightAt(14132, 4362);
      for (const [x, y, sz, h, roof] of [[14131, 4364, 4.6, 6, BLUE], [14125, 4357, 3.4, 4.4, RED], [14139, 4357, 3.4, 4.6, GREEN], [14126, 4372, 3, 3.6, PURPLE], [14135, 4350, 2.8, 3.4, ORANGE]]) s.tower([x, y], U, sz, h, roof, 0x3f6fc0);
      slide([[14131, 4366, 8], ...coil([14124, 4367], 3.4, 0, 1.2, 6.4, 0.6)], BLUE, 1.2, true); slide([[14129, 4362, 7], ...coil([14120, 4355], 3.2, 40, -1.1, 5, 0.6)], WHITE, 1.2, true); slide([[14134, 4362, 7], ...coil([14142, 4362], 3, 180, 1.3, 5.4, 0.6)], GREEN, 1.3, true); slide([[14133, 4366, 7], [14139, 4367, 4], [14144, 4350, 0.4]], MAGENTA, 1.4); slide([[14127, 4357, 4.6], [14119, 4348, 0.4]], YELLOW, 1.3); slide([[14138, 4356, 4.6], [14134, 4347, 0.4]], RED, 1.3); slide([[14126, 4372, 3.6], [14122, 4378, 0.4]], PURPLE, 1.2);
      for (const [x, y, c] of [[14131, 4372, RED], [14136, 4367, YELLOW], [14122, 4362, PURPLE]]) { rod([x, y], z, [x, y], z + 7.6, 0.2, c); turn(x, y, [[z + 7.6, 1.7], [z + 8.3, 1.4], [z + 9.6, 0.1]], c); }
      for (let k = 0; k < 9; k++) { const x = 14155 + k * 3.7, y = 4347.5 + (k % 3) * 2.2, c = [RED, BLUE, YELLOW, GREEN, PURPLE][k % 5], zz = heightAt(x, y); rod([x, y], zz, [x, y], zz + 2.4, 0.18, c); if (k % 2) turn(x, y, [[zz + 2.4, 0.3], [zz + 2.8, 1.2], [zz + 3, 0.3]], c); else rod([x, y], zz + 2.4, [x + 1.8, y], zz + 1.6, 0.18, c); } }
    // ---- the aquapark: the stone tower under its gilt-domed pavilion, the racing lanes, bowls, coils and the great yellow sweep
    { const q: P = [14242, 4332.5], z = heightAt(...q), u: P = [0.93, 0.37];
      box(...q, u, 11, 10, z, z + 16, { wall: Wall.ARCHES, wc: 0xcfae7e, rc: 0xb9825c }); box(...q, u, 12.4, 11.4, z + 16, z + 16.6, plain(0xcfae7e, 0xb9825c));
      for (const [a, b] of [[-5, -4.5], [5, -4.5], [5, 4.5], [-5, 4.5], [0, -4.5], [0, 4.5]]) { const w: P = [q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b]; turn(...w, [[z + 16.6, 0.45], [z + 20.4, 0.45]], 0xdcbc8a); }
      box(...q, u, 12, 11, z + 20.4, z + 21.2, plain(0xdcbc8a, 0xb9825c)); gold(...q, z + 21.2, 4.6);
      box(14250.5, 4336, u, 6, 7, z, z + 12, { wall: Wall.BALCONY, wc: 0xcfae7e, rc: 0xb9825c, floor: 3 });
      const d = unit([14237, 4328], [14170, 4301]), n = left(d);
      for (const [k, c] of [PURPLE, WHITE, MAGENTA, WHITE, PURPLE].entries()) { const o = (k - 2) * 1.7, at = (t: number, h: number): [number, number, number] => [14237 + d[0] * t - n[0] * o, 4327.5 + d[1] * t - n[1] * o, h]; slide([at(0, 15.6), at(18, 11), at(34, 8.4), at(52, 3), at(64, 0.6), at(71, 0.4)], c, 1.5); }
      slide([[14238, 4329, 17], [14226, 4320, 13.5], [14212, 4318, 11], ...coil([14200, 4302], 9, 80, 0.85, 9, 2.6), [14205, 4292, 0.8]], YELLOW, 3.2);
      slide([[14240, 4327, 17], [14231, 4316, 13], [14222, 4309, 10], [14214, 4306, 8], [14208, 4296, 3], [14207, 4290, 0.6]], PURPLE, 2.6);
      for (const [w, r, h, c] of [[[14224, 4292], 6, 6.4, ORANGE], [[14199, 4301.5], 4.6, 3.4, PURPLE]] as [P, number, number, number][]) { const zz = heightAt(...w); for (const p of disc(w, r * 0.6, 4)) rod(p, zz, p, zz + h - 1.6, 0.3, YELLOW); add({ k: "lathe", x: w[0], y: w[1], prof: [[zz + h - 2, r * 0.35], [zz + h, r], [zz + h + 0.7, r * 1.04]], tex: Tex.PLAIN, c, seed: 7, gores: [c, WHITE, c, c, WHITE, c, c, WHITE] }); turn(...w, [[zz + h + 0.7, r * 0.3], [zz + h + 0.8, r * 0.28]], 0x3a4a5b); }
      slide([[14238, 4326, 16], [14236, 4310, 11], [14229, 4300, 7.4]], ORANGE, 2.4, true); slide([[14219, 4290, 5], [14213, 4288, 2.6], [14208, 4286, 0.5]], ORANGE, 2.2, true);
      slide([[14239, 4337, 17], [14230, 4343, 15], ...coil([14222, 4341], 4.4, 60, 1.5, 14, 6), ...coil([14208, 4332], 4, 40, -1.1, 5, 1), [14196, 4332, 0.5]], GREEN, 1.6, true);
      slide([[14238, 4334, 15], ...coil([14222, 4334], 4.6, 0, -1.6, 12, 4), [14210, 4326, 2], [14197, 4327, 0.5]], YELLOW, 1.5, true);
      slide([[14236, 4332, 12], [14226, 4329, 10], ...coil([14205, 4329], 4.6, 0, 1.4, 8.6, 1.4), [14194, 4322, 0.4]], TEAL, 1.5, true);
      slide([[14243, 4327, 14], ...coil([14247, 4322], 3.8, 90, -1.5, 12, 4), ...coil([14239, 4317], 4, 0, 1.3, 4, 1), [14244, 4308, 0.4]], TEAL, 1.5, true);
      slide([[14241, 4327, 12], ...coil([14233, 4320], 3.6, 40, 1.7, 10, 2), ...coil([14236, 4309], 4, 110, -1, 2, 0.8), [14244, 4303, 0.4]], MAGENTA, 1.4, true);
      for (const [x, y, h] of [[14214, 4318, 11], [14222, 4309, 10], [14231, 4316, 13], [14226, 4320, 13.5]]) rod([x, y], heightAt(x, y), [x, y], heightAt(x, y) + h, 0.4, YELLOW); }
    for (const [x, y] of [[14186, 4279], [14171, 4284], [14217, 4277]]) parasol([x, y], 0xf8f6f0, 1.6);
    footbridge([14172, 4268.5], [14174.5, 4255], 3.4, 0.8, 0xb98a5c); footbridge([14153.5, 4325.5], [14164.5, 4316], 3.4, 0.9); footbridge([14159, 4294], [14146, 4296], 3, 0.8, 0xb98a5c);
    for (let k = 0; k < 17; k++) { const i = (k * 8) % (RIVER.length - 1), t = hash(k, 81, 3), q: P = [RIVER[i][0] + (RIVER[i + 1][0] - RIVER[i][0]) * t, RIVER[i][1] + (RIVER[i + 1][1] - RIVER[i][1]) * t], z = heightAt(...q); turn(...q, [[z, 0.9], [z + 0.3, 0.8]], k % 2 ? YELLOW : ORANGE); turn(...q, [[z + 0.3, 0.3], [z + 0.9, 0.2]], 0xc98a66); }
    // the rock garden with its falls between the river and the pools
    for (let k = 0; k < 130; k++) { const x = 14139 + hash(k, 82) * 20, y = 4258 + hash(k, 83) * 62; if (classAt(x, y) !== C.WATER && classAt(x, y) !== C.RIM && clear(x, y, 0.6)) boulder(x, y, 1.2 + hash(k, 84) * 1.8, 3000 + k, [0xcfae82, 0xbd9a72, 0xdcc096]); }
    for (const [x, y] of [[14149, 4297], [14156, 4279]]) { const z = heightAt(x, y); for (let k = 0; k < 6; k++) boulder(x - 3 + hash(k, x) * 3, y - 2 + hash(k, y) * 4, 2.2, 3100 + k + x, [0xc2a078, 0xd3b48a]); rod([x, y], z + 3.4, [x + 2, y - 0.6], z + 0.2, 0.6, 0xd9f2f6); }
    // ---- the fun fair by the river: big wheel, swinging ship, merry-go-rounds, the dodgems' hall, dinosaurs
    { const q: P = [13832, 4404], z = heightAt(...q), R = 7.4; for (const e of [-2.4, 2.4]) rod([q[0] + e * 1.6, q[1]], z, q, z + R + 1.6, 0.26, BLUE);
      for (let k = 0; k < 16; k++) { const a = k * 0.3927, b = a + 0.3927, x = q[0] + Math.cos(a) * R, h = z + R + 1.6 + Math.sin(a) * R; rod([x, q[1]], h, [q[0] + Math.cos(b) * R, q[1]], z + R + 1.6 + Math.sin(b) * R, 0.2, WHITE); rod(q, z + R + 1.6, [x, q[1]], h, 0.1, MAGENTA); if (!(k % 2)) box(x, q[1] - 0.6, [1, 0], 1.5, 1.4, h - 1.6, h - 0.2, plain([RED, YELLOW, BLUE, GREEN][(k / 2) % 4])); } }
    { const q: P = [13876, 4405], z = heightAt(...q); for (const e of [-4, 4]) for (const f of [-2, 2]) rod([q[0] + e, q[1] + f], z, [q[0], q[1] + f], z + 8, 0.24, RED); rod(q, z + 8, q, z + 3, 0.2, YELLOW); box(...q, [0.97, 0.24], 7, 2.6, z + 1.8, z + 3.2, plain(YELLOW, BLUE)); for (const e of [-3.8, 3.8]) box(q[0] + e, q[1] + e * 0.25, [0.97, 0.24], 1.2, 2.6, z + 2.6, z + 4, plain(RED)); }
    for (const [q, r, a, b] of [[[13818, 4397], 3.6, RED, WHITE], [[13893, 4399], 3.2, BLUE, YELLOW], [[13861, 4411], 2.8, PURPLE, WHITE]] as [P, number, number, number][]) { const z = heightAt(...q); turn(...q, [[z, r], [z + 0.6, r]], 0xf1ead8); for (const w of disc(q, r * 0.75, 6)) { rod(w, z, w, z + 3, 0.1, WHITE); box(...w, [1, 0], 0.9, 0.5, z + 1, z + 1.8, plain(a)); } add({ k: "lathe", x: q[0], y: q[1], prof: [[z + 3, r * 1.1], [z + 3.4, r], [z + 5, 0.3]], tex: Tex.PLAIN, c: a, seed: 3, gores: [a, b, a, b, a, b, a, b] }); }
    block(rect([13856, 4394], [0.96, 0.28], 22, 11), 4.4, 0xe9ddc8, 0xa9686a, { roof: Roof.HIP, slope: 0.3 }); block(rect([13866, 4414], [1, 0], 6, 5), 3, 0xf1e3d0, 0xb4484a, { roof: Roof.HIP, slope: 0.6 });
    for (let k = 0; k < 14; k++) { const a = k * 0.4488, x = 13910 + Math.cos(a) * 7, y = 4400 + Math.sin(a) * 3, zz = heightAt(x, y); box(x, y, [-Math.sin(a), Math.cos(a) * 0.43], 2, 1.2, zz, zz + 1, plain([RED, YELLOW, GREEN, BLUE][k % 4])); }
    for (const [x, y, c, e] of [[13903, 4410, 0x8a9a52, 1], [13886, 4413, 0xa9855a, -1], [13845, 4413, 0x6f8a5a, 1]]) { const z = heightAt(x, y); for (const d of [-0.7, 0.7]) rod([x + d, y], z, [x + d, y], z + 1.8, 0.35, c); rod([x - 1.2, y], z + 2.2, [x + 1.2, y], z + 2.6, 1, c); rod([x + e * 1.2, y], z + 2.6, [x + e * 2.8, y], z + 5, 0.4, c); rod([x + e * 2.8, y], z + 5, [x + e * 3.8, y], z + 4.6, 0.35, c); rod([x - e * 1.2, y], z + 2.2, [x - e * 4, y], z + 0.6, 0.3, c); }
    // ---- the children's club: a painted castle with pointed blue and crimson turrets, zebras on its lawn, a striped fence
    { const u: P = [0.96, -0.28], z = block(rect([13974, 4427], u, 24, 16), 5, 0xd9879a, 0xc05a74, { wall: Wall.PALACE, roof: Roof.HIP, slope: 0.45, floor: 5 });
      block(rect([13958, 4424], u, 10, 9), 4, 0xe9b46a, 0x9a4a86, { roof: Roof.HIP, slope: 0.5 });
      for (const [x, y, h, c] of [[13962, 4416, 8, 0xc0407a], [13984, 4413, 9.5, 0x3f7ac0], [13988, 4432, 8, 0xc0407a], [13964, 4437, 10, 0x3f7ac0], [13976, 4429, 13, 0x8a3a6a]] as const) { turn(x, y, [[z, 2.6], [z + h, 2.4]], 0xe3c28a); turn(x, y, [[z + h, 3.1], [z + h + 0.4, 2.8], [z + h + 6, 0.1]], c); turn(x, y, [[z + h + 6, 0.12], [z + h + 7.4, 0.08]], GOLD); }
      for (const [x, y] of [[13952, 4412], [13956, 4414]]) { const zz = heightAt(x, y); for (const e of [-0.6, 0.6]) rod([x + e, y], zz, [x + e, y], zz + 1.2, 0.16, 0xf4f4f0); rod([x - 0.8, y], zz + 1.4, [x + 0.8, y], zz + 1.5, 0.45, 0x3a3a3e); rod([x + 0.8, y], zz + 1.6, [x + 1.5, y], zz + 2.6, 0.24, 0xf4f4f0); }
      walk([[13944, 4411], [13968, 4406], [13994, 4403], [14005, 4419]], 1.1, 0.5, (x, y, _dx, _dy, at) => { const zz = heightAt(x, y); rod([x, y], zz, [x, y], zz + 1.2, 0.12, [RED, YELLOW, BLUE, GREEN][Math.round(at / 1.1) % 4]); }); }
    playground([13997, 4420], 5, 61);
    // ---- sheds of the service yard and along the river
    block(rect([14086, 4338.5], [0.53, -0.85], 14, 11), 4, 0xd9d6ce, 0x7d828a, { roof: Roof.HIP, slope: 0.25 });
    for (const [x, y, l] of [[14268, 4286, 9], [14272, 4272, 7], [14264, 4301, 8], [14261, 4316, 6]]) block(rect([x, y], [0.25, -0.97], l, 4.4), 2.8, WHITE, 0xd9dcdb);
    for (const [x, y, u, l] of [[13955, 4385, [0.5, -0.87], 11], [13945, 4392, [0.5, -0.87], 8], [13967, 4398, [0.9, -0.43], 7]] as [number, number, P, number][]) s.coach(x, y, u, l, 0xf4f5f3);
    for (const q of [[13884, 4384], [13896, 4385]] as P[]) s.car(...q, [1, 0.2], Math.round(q[0]));
    // floodlight masts round the football lawn and the courts
    for (const [x, y] of [[14186, 4171], [14282, 4225], [14262, 4268], [14180, 4244], [14122, 4186], [14194, 4186], [14160, 4236]]) { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 14, 0.2, 0xb9bec1); box(x, y, [0.87, 0.5], 2.2, 0.5, z + 14, z + 14.8, plain(0xf4f4f0)); }
    // ---- the beach restaurant: a dark flat roof behind, white tents over the terrace in front, tables beside it
    { const back = ccw([[14110, 4094], [14151, 4122], [14157, 4113.5], [14116, 4085]]), z = block(back, 4.6, WHITE, 0x56585c, { wall: Wall.GLASS }), u: P = [0.826, 0.563]; plant(back, z + 4.6, 8, 63);
      prism(ccw([[14116, 4085], [14157, 4113.5], [14163, 4105], [14121, 4077]]), z - 1, z + 0.4, { wc: 0xd9d3c6, rc: 0xc6a075 });
      for (let k = 0; k < 7; k++) { const q: P = [14121.5 + u[0] * k * 6.4, 4083.5 + u[1] * k * 6.4]; if (k === 3) box(...q, u, 7, 7, z + 4.4, z + 5.4, { roof: Roof.HIP, slope: 0.4, wc: 0x56585c, rc: 0x56585c }); else canopy(rect(q, u, 6.3, 9.4), 3.2, 0xf8f4e8, { roof: Roof.TENT, slope: 0.4 }); }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) table([14159 + i * 3.4 + j * 2.6, 4109 + i * 2.2 - j * 3.6], 0xf8f6f0, 0.6); }
    // the long white awnings before the straw parasols, loungers peeping out to sea
    for (const [c, l] of AWNINGS) { for (const e of [-3, 3]) canopy(rect([c[0] + S[0] * e, c[1] + S[1] * e], U, l, 4.6), 2.7, 0xfaf8f1); for (let t = -l / 2 + 1; t < l / 2; t += 2.2) lounger([c[0] + U[0] * t + S[0] * 6.6, c[1] + U[1] * t + S[1] * 6.6], S); }
    // cabins behind the parasols, the water sports' sheds and boats at the western end, the little jetty with its boats
    for (const [a, b] of [[[14045, 4037], [14100, 4076]], [[14161, 4126], [14200, 4153]]] as [P, P][]) walk([a, b], 6.4, 2, (x, y) => cabin([x, y], S, 3.6, 0x6e5f54));
    for (const [x, y, l, w, h, rc] of [[14022, 4027, 13, 9, 3, 0xf4f1ea], [14014, 4018, 14, 4, 3.2, 0x55585e], [14031, 4033, 8, 5, 3, 0xe9e4da], [14029, 3990, 9, 7, 2.6, 0xd9d4ca], [14046, 4024, 10, 6, 2.8, 0x6e6a66]]) block(rect([x, y], U, l, w), h, WHITE, rc, { roof: Roof.PLAIN });
    canopy(rect([14028, 4006], [0.55, -0.835], 18, 6), 3, 0xf4f1ea); canopy(rect([14014, 4003], U, 7, 5), 3, YELLOW);
    const boat = (q: P, u: P, l: number, c: number, z: number) => { const n = left(u), at = (a: number, e: number): P => [q[0] + u[0] * a * l + n[0] * e * l, q[1] + u[1] * a * l + n[1] * e * l]; prism(ccw([at(-0.5, -0.16), at(0.2, -0.18), at(0.5, 0), at(0.2, 0.18), at(-0.5, 0.16)]), z, z + 0.9, { wc: WHITE, rc: 0xf4f1ea }); box(...at(-0.12, 0), u, l * 0.34, l * 0.22, z + 0.9, z + 1.7, plain(c, WHITE)); };
    for (const [x, y, u, l] of [[14066, 3971, [-0.5, 0.87], 10], [14079, 3969, [-0.5, 0.87], 12], [14084, 3977, [-0.5, 0.87], 6], [14062, 3981, [-0.5, 0.87], 5]] as [number, number, P, number][]) boat([x, y], u, l, RED, 0);
    for (const [x, y] of [[14046, 3993], [14052, 3997], [14041, 3986]]) boat([x, y], [-0.5, 0.87], 7, BLUE, heightAt(x, y));
    // ---- the pier's head: a bar under a dark pointed roof, white tents to the west, parasols and loungers to the east, a lamp at each corner
    { const u: P = [0.857, 0.515], at = (a: number, e: number): P => [14177.5 + u[0] * a - u[1] * e, 3983 + u[1] * a + u[0] * e], z = floor(at(0, 0));
      box(...at(0, 1), u, 8, 8, z, z + 3, { wall: Wall.GLASS, wc: 0xb98a5c, rc: 0x56585c }); box(...at(0, 1), u, 9.4, 9.4, z + 3, z + 3.4, { roof: Roof.HIP, slope: 0.45, wc: 0x4c5056, rc: 0x5a5e64 });
      for (const [a, e] of [[-10, 6], [-10, 0], [-10, -6], [-4.5, -8], [1, -9]]) canopy(rect(at(a, e), u, 4, 4), 2.6, 0xfaf8f1, { roof: Roof.TENT, slope: 0.6 });
      for (let i = 0; i < 3; i++) for (let j = -3; j <= 3; j++) shade(at(7 + i * 3.6, j * 3.7), S, "round", 0xf8f6f0, 900 + i * 9 + j);
      for (let k = -4; k <= 4; k++) table(at(k * 2.6, 12), 0xf8f6f0, 0.5);
      for (let k = 0; k < 5; k++) lounger(at(-13 + k * 2, -11), [u[1], -u[0]]);
      for (const [a, e] of [[-14, 13], [-14, -13], [14, 13], [14, -13]]) s.lamp(at(a, e), 4, true); }
    // ---- loungers round the pools, people about, the children's swings by the theatre lawn
    beds(MAIN, 3.2, 3.6); beds(ACTIVE, 3, 3.4); beds(ACTIVE, 7, 3.8); beds(BEACH_POOL, 3.2, 3.2, false); beds(BEACH_POOL, 7.4, 3.6); beds(SEMI, 3, 3.4); beds(SEMI, 6.6, 4); beds(KIDS, 9, 4.2);
    for (let k = 0; k < 40; k++) { const x = 14078 + hash(k, 91) * 34, y = 4278 + hash(k, 92) * 14; if (classAt(x, y) === C.KORDON && clear(x, y, 1.6)) parasol([x, y], 0xf8f6f0, 1.5); }
    playground([14112, 4152], 5, 62);
    for (const [x, y] of [[13953, 4246], [13958, 4240], [14041, 4222], [14036, 4298], [14060, 4295], [14146, 4262], [14146, 4284], [14089, 4232], [14006, 4139], [13966, 4128], [14012, 4183], [13936, 4166]]) if (clear(x, y, 1.5)) palm([x, y], 9);
    crowd(ccw([[13955, 4305], [13990, 4305], [13990, 4330], [13955, 4330]]), 14, 93); crowd(ccw([[14050, 4160], [14066, 4160], [14066, 4200], [14050, 4200]]), 8, 94); crowd(ccw([[14170, 4272], [14222, 4280], [14214, 4298], [14170, 4296]]), 22, 95);
    crowd(ccw([[14030, 3998], [14200, 4100], [14215, 4088], [14046, 3978]]), 26, 96); crowd(PLATFORM, 14, 97); crowd(ccw([[13815, 4392], [13905, 4395], [13905, 4412], [13815, 4408]]), 16, 98); crowd(ccw([[13794, 4340], [13884, 4350], [13884, 4362], [13794, 4356]]), 6, 99);
    seats([13958, 4100], 3, 9, 200, 340, 3, 0xdcd2bc, 0.35);
    for (const [x, y] of [[14005, 4156], [13985, 4133], [14024, 4146]]) shade([x, y], S, "bare", WHITE, Math.round(x));
  },
};
