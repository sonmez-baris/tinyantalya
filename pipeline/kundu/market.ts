// What lies between the river mouth and the Delphin hotels, south of Lara Caddesi: Grand Bazaar along the creek, Akkapark, Sultan Bazaar and a white
// curved block at the road, the wide scrub and bulldozed ground behind them, the Wind of Lara beach park, its huts, shade roofs and pier. Read off
// satellite images of 2026; looks from photographs of the malls (Akkapark, Sultan Bazaar, a drone view from the river).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const SEAWARD: P = [0.53, -0.848], ALONG: P = [0.848, 0.53], WHITE = 0xfaf9f6, CREAM = 0xe6d2ae, BRONZE = 0x6e4c42, STONE = 0xc7a477, BAND = 0xefe5d0;

/** The white block at the road: a wedge with a round nose, four floors. */
const WEDGE: P[] = ccw([[14132, 4704], [14133.5, 4707], [14159, 4712], [14166.7, 4712], [14171.7, 4710], [14176.5, 4704.5], [14177.5, 4699], [14176, 4694.5], [14171.7, 4690.5], [14147.5, 4665], [14143.5, 4662.8], [14141, 4665]]);
const ANNEX: P[] = ccw([[14161.7, 4678.7], [14166.7, 4673.7], [14183, 4691], [14188, 4695], [14188, 4699], [14184, 4702], [14177.5, 4702], [14176.5, 4694]]);
/** The pool club: its water, its paving, the parasols round it. */
const LAP: P[] = ccw([[14356, 4439], [14366.5, 4445], [14383, 4419], [14373, 4413.6]]), KIDS: P[] = ccw([[14340, 4424], [14352.5, 4430], [14365, 4410], [14352, 4401]]);
const POOLSIDE: P[] = ccw([[14327, 4433], [14350, 4448], [14367, 4456], [14372, 4453], [14392, 4420], [14386, 4406], [14355, 4390], [14336, 4418]]);
const PARASOLS: P[] = [[14331, 4431], [14335, 4434], [14339, 4437], [14343, 4440], [14347, 4443], [14351, 4446], [14355, 4448], [14334, 4427], [14338, 4429], [14350, 4438], [14354, 4441], [14336, 4421], [14340, 4416], [14344, 4410], [14348, 4404], [14353, 4396], [14358, 4394], [14362, 4397], [14355, 4400], [14366, 4400], [14370, 4403], [14369, 4440], [14372, 4436], [14375, 4431], [14378, 4427], [14381, 4423], [14385, 4417], [14386, 4411], [14381, 4409], [14376, 4408]];
/** Huts under brown pyramid roofs between the creek and the beach. */
const HUTS: P[] = [[14344.5, 4271], [14348, 4264], [14352, 4255], [14355, 4249], [14358, 4245], [14355, 4276], [14364, 4276], [14359, 4269], [14364, 4263], [14367, 4257], [14371, 4262], [14376, 4255], [14373, 4284], [14377, 4280], [14380, 4274], [14383, 4270], [14386, 4264], [14368, 4266]];
/** The scrub and groves: along the creek, behind the white block, the islands the lorries drive round, the middle of the empty land. */
const CREEKWOOD: P[] = ccw([[14096, 4516], [14113, 4537], [14147, 4561], [14159, 4540], [14207, 4497], [14242, 4446], [14246, 4427], [14238, 4417], [14184, 4423], [14157, 4434], [14114, 4475], [14098, 4500]]);
const THICKET: P[] = ccw([[14071, 4717], [14130, 4716], [14128, 4684], [14134, 4668], [14124, 4657], [14102, 4664], [14076, 4667]]);
const ISLETS: P[][] = [curve([[14085, 4648], [14098, 4653], [14110, 4646], [14108, 4631], [14095, 4627], [14085, 4635]], 4), curve([[14114, 4649], [14125, 4654], [14132, 4644], [14126, 4633], [14117, 4635]], 4), curve([[14098, 4619], [14112, 4621], [14123, 4610], [14120, 4598], [14104, 4595], [14097, 4607]], 4)];
const MIDDLE: P[] = ccw([[14165, 4621], [14343, 4660], [14352, 4628], [14368, 4578], [14389, 4537], [14402, 4508], [14398, 4478], [14382, 4461], [14357, 4470], [14322, 4437], [14300, 4424], [14272, 4426], [14250, 4452], [14224, 4491], [14199, 4527], [14168, 4576]]);
const DARK: P[][] = [curve([[14336, 4562], [14362, 4553], [14384, 4522], [14394, 4500], [14378, 4489], [14345, 4503], [14330, 4532]], 4), curve([[14304, 4481], [14328, 4477], [14340, 4460], [14318, 4453]], 4), curve([[14232, 4600], [14262, 4590], [14262, 4556], [14240, 4545], [14222, 4565]], 4)];
const REEDS_: P[][] = [curve([[14222, 4632], [14262, 4642], [14288, 4645], [14284, 4602], [14264, 4592], [14232, 4601]], 4), curve([[14262, 4532], [14290, 4522], [14300, 4496], [14276, 4486], [14258, 4506]], 4)];
/** Where the ground has been scraped bare. */
const BARE: P[][] = [curve([[14291, 4644], [14341, 4655], [14347, 4612], [14350, 4575], [14342, 4550], [14318, 4542], [14295, 4550], [14284, 4574], [14288, 4616]], 4), curve([[14258, 4548], [14284, 4572], [14296, 4546], [14278, 4527], [14262, 4532]], 4), curve([[14302, 4510], [14345, 4514], [14382, 4496], [14370, 4478], [14332, 4476], [14316, 4466], [14298, 4484]], 4), curve([[14250, 4454], [14272, 4426], [14298, 4426], [14314, 4440], [14322, 4470], [14306, 4490], [14282, 4500], [14262, 4492]], 4), curve([[14222, 4572], [14240, 4588], [14256, 4574], [14240, 4556]], 4)];
const TRACKS: P[][] = [[[14146, 4600], [14163, 4579], [14198, 4525], [14223, 4490], [14248, 4454], [14265, 4429], [14270, 4412], [14278, 4396]], [[14080, 4668], [14086, 4655], [14110, 4658], [14119, 4648], [14113, 4626], [14092, 4623], [14083, 4634], [14086, 4655]], [[14119, 4648], [14136, 4662], [14139, 4640], [14131, 4621], [14146, 4600]], [[14113, 4626], [14131, 4621], [14122, 4600], [14117, 4578], [14116, 4548], [14111, 4521], [14089, 4500]], [[14223, 4490], [14270, 4492], [14305, 4498], [14350, 4496], [14378, 4482]]];

export const market: Resort = {
  name: "Akkapark, Sultan Bazaar, Grand Bazaar", zone: ZONES.market,
  pools: [{ p: LAP }, { p: KIDS, c: C.AZURE }],
  courts: [{ kind: "tennis", at: [14317.6, 4400.2], u: [0.54, -0.842], l: 36, w: 20.6, round: C.HARD, inner: C.CLAY }, { kind: "tennis", at: [14389.5, 4441.2], u: [0.558, -0.83], l: 33, w: 18, round: C.CLAY, inner: C.ACRYLIC }],
  lots: [
    { l: [[14265, 4753], [14277, 4756]], full: 0.8 }, { l: [[14281, 4758], [14296, 4761.5]], full: 0.7 }, { l: [[14302, 4752], [14321, 4756.5]], full: 0.85 }, { l: [[14283, 4747], [14297, 4750.5]], full: 0.5 },
    { l: [[14284, 4660], [14297, 4663.5]], full: 0.8 }, { l: [[14301, 4668], [14321, 4673]], full: 0.6 }, { l: [[14323, 4658.5], [14340, 4663.5]], full: 0.6 }, { l: [[14289, 4648], [14312, 4655]], full: 0.7 },
    { l: [[14205, 4729], [14214, 4731]], full: 0.7 }, { l: [[14219, 4733], [14232, 4736]], full: 0.6 }, { l: [[14241, 4739.5], [14249, 4741.5]], full: 0.8 },
  ],
  edges: [
    { l: [[14322, 4437], [14340, 4455], [14356, 4468]], kind: "fence", h: 2 }, { l: [[14324, 4434], [14342, 4452], [14355, 4462]], kind: "hedge", h: 1.8, w: 2 }, { l: [[14372, 4452], [14396, 4416], [14396, 4404]], kind: "hedge", h: 1.6 },
    { l: [[14336, 4396], [14350, 4376], [14372, 4342], [14391, 4315], [14402, 4303]], kind: "hedge", h: 1.6 }, { l: [[14399, 4338], [14438, 4365]], kind: "hedge", h: 1.4 }, { l: [[14428, 4321], [14450, 4337], [14471, 4350]], kind: "hedge", h: 2.2, w: 2.6 }, { l: [[14401, 4323], [14414, 4304], [14434, 4272], [14441, 4264]], kind: "hedge", h: 1.3 },
    { l: [[14404, 4327], [14430, 4343], [14456, 4358]], kind: "fence", h: 1.6, c: 0x8a9095 }, { l: [[14441, 4448], [14455, 4420], [14482, 4376], [14494, 4364]], kind: "hedge", h: 1.8 }, { l: [[14378, 4258], [14393, 4298], [14421, 4284], [14405, 4254], [14378, 4258]], kind: "fence", h: 1, c: 0xd9d3c6 },
    { l: [[14060, 4535], [14065, 4522], [14076, 4509], [14089, 4506], [14101, 4520]], kind: "fence", h: 1.4 }, { l: [[14270, 4757], [14270, 4740]], kind: "hedge", h: 0.9 }, { l: [[14281, 4745], [14350, 4762]], kind: "hedge", h: 0.9 },
  ],
  fields: [
    { p: [[14423, 4283], [14431, 4272], [14471, 4297], [14496, 4283], [14509, 4289], [14492, 4310], [14466, 4309], [14440, 4294]], u: ALONG, dx: 4.4, dy: 3.9, full: 0.85 },
    { p: [[14417, 4227], [14441, 4242], [14452, 4229], [14430, 4212]], u: ALONG, dx: 3.2, dy: 3.3, kind: "square", c: WHITE },
  ],
  piers: [{ p: ccw([[14453, 4248], [14455.4, 4249.6], [14495, 4190], [14492.6, 4188.4]]) }, { p: ccw([[14487, 4185], [14495, 4172], [14511, 4182], [14504, 4195]]), rail: true }],
  palms: [[14278, 4752], [14299, 4756], [14305, 4749], [14318, 4761], [14325, 4764], [14339, 4766], [14346, 4755], [14352, 4768], [14264, 4744], [14227, 4742], [14206, 4722], [14240, 4719], [14186, 4727], [14196, 4733], [14182, 4736], [14349, 4659], [14298, 4667]],
  lamps: [[[14368, 4662], [14356, 4632], [14371, 4581], [14393, 4538], [14428, 4470]]],
  tree: (x, y, r, k) =>
    y < 4296 ? (x < 14390 && k < 0.45 ? "leaf" : null)
      : inside(POOLSIDE, x, y) ? null
      : y < 4478 && x > 14300 ? (k < 0.45 && r < 3.4 ? "palm" : k < 0.7 ? "pine" : "leaf")
      : y > 4664 && x > 14170 ? (k < 0.6 ? "palm" : "leaf")
      : inside(CREEKWOOD, x, y) || inside(THICKET, x, y) ? (k < 0.8 ? "leaf" : "pine")
      : BARE.some(p => inside(p, x, y)) ? null
      : DARK.some(p => inside(p, x, y)) ? (k < 0.6 ? "pine" : "leaf")
      : r < 1.8 || k < 0.45 ? (k < 0.85 ? "leaf" : null) : "pine",

  ground({ paint, way, ring, outline }) {
    // the empty land: dry ground, scrub, reeds, groves, the scraped patches and the lorries' tracks
    paint(ZONES.market, C.DUNE);
    for (const p of [CREEKWOOD, THICKET, MIDDLE, ...ISLETS]) paint(p, C.MAQUIS);
    for (const p of REEDS_) paint(p, C.WOODS);
    for (const p of DARK) paint(p, C.GROVE);
    for (const p of BARE) paint(p, C.EARTH);
    for (const t of TRACKS) way(t, 5.4, C.LOOSE);
    way([[14258, 4546], [14284, 4505], [14317, 4453]], 1.4, C.GROVE);
    // the gravel car park by the creek, the rough ground east of Grand Bazaar
    paint(ccw([[14250, 4412], [14270, 4386], [14292, 4360], [14307, 4356], [14318, 4372], [14303, 4384], [14298, 4408], [14290, 4421], [14266, 4424]]), C.LOOSE);
    paint(ccw([[14060, 4696], [14073, 4698], [14106, 4545], [14094, 4543]]), C.LOOSE);
    // Grand Bazaar: the paved front to the creek lane, the garden and patio south of the pavilion
    paint(ccw([[14018, 4712], [14060, 4713], [14062, 4690], [14090, 4552], [14070, 4546], [14056, 4544]]), C.KORDON);
    paint(ccw([[14058, 4535], [14066, 4545], [14084, 4540], [14100, 4520], [14092, 4509], [14076, 4507], [14065, 4517]]), C.LAWN); paint(ccw([[14056, 4540], [14064, 4547], [14074, 4533], [14066, 4528]]), C.PAVE);
    // the forecourts at the road
    paint(ccw([[14063, 4697], [14132, 4713], [14134, 4736], [14063, 4719]]), C.KORDON);
    paint(ccw([[14128, 4709], [14180, 4716], [14188, 4741], [14130, 4729]]), C.PLAZA);
    paint(ccw([[14190, 4700], [14262, 4722], [14262, 4764], [14186, 4747]]), C.KORDON);
    for (const x of [14213, 14235]) paint(ccw([[x, 4722], [x + 6, 4723.5], [x + 1, 4747], [x - 5, 4745.5]]), C.TERRACE);
    // Sultan Bazaar's front: car bays among brick walks, four gardens with winding paths, the café terrace on the corner
    paint(ccw([[14262, 4740], [14358, 4762], [14356, 4783], [14262, 4761]]), C.KORDON);
    for (const p of [[[14265, 4749], [14278, 4752], [14276, 4763], [14263, 4760]], [[14280, 4753], [14298, 4757], [14296, 4769], [14278, 4765]], [[14300, 4747], [14322, 4752], [14320, 4762], [14298, 4757]]] as P[][]) paint(ccw(p), C.PARKING);
    for (const [a, b] of [[[14267, 4741], [14276, 4727]], [[14322, 4745], [14318, 4775]], [[14352, 4754], [14350, 4779]]] as P[][]) way([a, b], 4, C.BRICKS);
    for (const p of [[[14270, 4729], [14281, 4731], [14278, 4745], [14268, 4742]], [[14283, 4732], [14303, 4737], [14300, 4746], [14281, 4742]], [[14305, 4738], [14325, 4743], [14323, 4753], [14303, 4747]], [[14327, 4744], [14350, 4750], [14348, 4764], [14326, 4758]], [[14360, 4746], [14368, 4748], [14366, 4761], [14358, 4759]]] as P[][]) paint(ccw(p), C.LAWN);
    way([[14270, 4734], [14277, 4738], [14284, 4737], [14292, 4741], [14301, 4738]], 1.6, C.KORDON); way([[14306, 4743], [14312, 4748], [14318, 4744], [14324, 4750]], 1.6, C.KORDON); way([[14328, 4750], [14336, 4753], [14338, 4759], [14346, 4757]], 1.6, C.KORDON);
    ring(arc([14293, 4738], 2.6, 0, 340, 16), 1, C.RIM); paint(arc([14293, 4738], 2.2, 0, 340, 16), C.POND); paint(curve([[14336, 4750], [14342, 4762], [14345, 4752], [14340, 4746]], 3), C.EARTH);
    paint(ccw([[14357, 4720], [14372, 4723], [14369, 4744], [14355, 4743]]), C.PLAZA);
    // behind the malls: the service road, their car parks and yards; the lane beside the white block
    paint(ccw([[14147, 4650], [14166, 4623], [14345, 4664], [14352, 4672], [14362, 4690], [14356, 4695], [14284, 4672], [14240, 4659], [14166, 4636]]), C.PARKING);
    way([[14147, 4652], [14166, 4627], [14290, 4664], [14372, 4688]], 7, C.TARMAC);
    way([[14180, 4742], [14190, 4712], [14197, 4697], [14147, 4652], [14140, 4650]], 6.6, C.TARMAC);
    paint(ccw([[14126, 4662], [14140, 4662], [14156, 4646], [14146, 4638]]), C.CONCRETE);
    paint(ccw([[14343, 4664], [14356, 4678], [14362, 4670], [14350, 4657]]), C.BRICKS);
    // the lane down to the hotels and the beach
    way([[14372, 4790], [14375, 4746], [14379, 4720], [14375, 4692], [14364, 4662], [14354, 4632], [14353, 4621], [14369, 4581], [14391, 4538], [14404, 4527], [14432, 4463], [14441, 4440]], 6.4, C.TARMAC);
    // the beach park: its car park and turning place, lawns, pool decks, garden paths
    paint(ccw([[14374, 4463], [14392, 4432], [14428, 4440], [14438, 4452], [14412, 4492], [14394, 4490]]), C.CONCRETE);
    paint(ccw([[14392, 4432], [14398, 4412], [14430, 4412], [14448, 4432], [14438, 4452]]), C.KORDON);
    ring(arc([14432.5, 4443], 4.4, 0, 340, 20), 1, C.KORDON); paint(arc([14432.5, 4443], 4, 0, 340, 20), C.LAWN);
    paint(ccw([[14322, 4437], [14340, 4454], [14355, 4466], [14372, 4456], [14398, 4414], [14430, 4414], [14452, 4386], [14468, 4360], [14430, 4330], [14408, 4314], [14390, 4316], [14336, 4396], [14318, 4422]]), C.LAWN);
    paint(POOLSIDE, C.PLAZA);
    paint(ccw([[14305, 4356], [14318, 4376], [14334, 4392], [14350, 4372], [14372, 4340], [14390, 4314], [14372, 4296], [14344, 4298], [14318, 4330]]), C.KORDON);
    paint(ccw([[14344, 4392], [14366, 4398], [14398, 4350], [14393, 4318], [14374, 4340]]), C.LAWN);
    paint(ccw([[14319, 4318], [14328, 4322], [14344, 4297], [14332, 4293]]), C.TERRACE);
    way([[14335, 4395], [14352, 4370], [14372, 4342], [14390, 4316], [14398, 4306]], 3, C.KORDON); way([[14352, 4388], [14372, 4376], [14392, 4374], [14398, 4360], [14390, 4346], [14372, 4342]], 1.8, C.KORDON);
    way([[14392, 4374], [14398, 4398], [14390, 4408]], 2, C.KORDON); way([[14398, 4360], [14406, 4362], [14412, 4372], [14430, 4372]], 1.8, C.KORDON); way([[14441, 4440], [14440, 4408], [14455, 4383], [14466, 4362], [14481, 4344], [14495, 4324]], 3.4, C.KORDON);
    paint(ccw([[14456, 4395], [14464, 4412], [14492, 4376], [14480, 4368], [14472, 4362]]), C.PLAZA);
    // lawn parties: a lawn set with rows of white chairs, the garden of the palms
    paint(ccw([[14400, 4340], [14411, 4320], [14455, 4343], [14441, 4367]]), C.LAWN);
    way([[14396, 4346], [14422, 4362], [14444, 4372], [14450, 4392]], 2, C.KORDON); way([[14412, 4318], [14440, 4336], [14466, 4352]], 2, C.KORDON);
    // towards the sea: sand pitches, dune grass round the huts, the gazebo lawn, the beach itself and its boards
    paint(ccw([[14331, 4148], [14440, 4106], [14602, 4190], [14520, 4345], [14480, 4350], [14452, 4330], [14400, 4296], [14372, 4296], [14344, 4298], [14334, 4270], [14340, 4210]]), C.SAND);
    paint(ccw([[14339, 4236], [14372, 4232], [14392, 4252], [14391, 4292], [14366, 4296], [14345, 4292], [14336, 4266]]), C.DUNE);
    paint(ccw([[14402, 4309], [14438, 4328], [14459, 4302], [14422, 4283]]), C.LAWN);
    way([[14391, 4315], [14404, 4298], [14418, 4276], [14433, 4257], [14450, 4228], [14455, 4222]], 3, C.BOARDS);
    way([[14358, 4292], [14370, 4272], [14380, 4256], [14392, 4240]], 2, C.BOARDS); way([[14438, 4262], [14453, 4248]], 2.6, C.BOARDS); way([[14357, 4217], [14372, 4202]], 1.6, C.BOARDS);
    way([[14455, 4330], [14478, 4297]], 1.6, C.KORDON); way([[14496, 4325], [14514, 4301], [14526, 4282]], 1.2, C.RIM);
    paint(outline(1326511261), C.LAWN);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, table, board, boulder, parasol, lounger, shade, cabin, slide, coil, tower, car, coach, palm, tree, clear, plant, plain, heightAt, on, outline, crowd, playground } = s;
    const flat = (p: P[]) => p.reduce((a, q) => a + heightAt(...q), 0) / p.length;
    /** A thin rim round a flat roof. */
    const parapet = (p: P[], z: number, c: number, h = 0.5, w = 0.5) => { for (const q of thick([...p, p[0]], w, false)) prism(q, z, z + h, plain(c)); };
    /** Strips of canvas side by side on posts: from corner `a`, `l` metres along `u`, `n` strips of width `w` going inland. */
    const awning = (a: P, u: P, l: number, n: number, w: number, h: number, c: number, parts = 1) => { for (let i = 0; i < n; i++) for (let j = 0; j < parts; j++) { const t = (j + 0.5) * (l / parts), o = (i + 0.5) * w, q: P = [a[0] + u[0] * t - u[1] * o, a[1] + u[1] * t + u[0] * o]; canopy(rect(q, u, l / parts - 0.6, w - 0.7), h + (i % 2) * 0.15, c, { roof: Roof.PLAIN }, 0x8d8880); } };

    // ---- Grand Bazaar: a long two-floor market along the creek, golden louvres over a white ground floor, strips of rooflight, two vaults
    {
      const p = outline(238591730), z = flat(p), u = unit([14080, 4548], [14046, 4690]);
      prism(p, z - 1.5, z + 4.2, { wall: Wall.GLASS, wc: 0xf1eee6, rc: 0xd9d4c8 });
      prism(p, z + 4.2, z + 9, { wall: Wall.PLAIN, wc: 0xc69a52, rc: 0xd6d0c2 });
      for (const h of [5.1, 5.9, 6.7, 7.5]) prism(offset(p, 0.12), z + h, z + h + 0.28, plain(0xa47a3a, 0xd6d0c2));
      prism(offset(p, 0.7), z + 4, z + 4.4, plain(0xece7da));
      for (const [a, b] of [[[14034.1, 4688.5], [14067.7, 4545.6]], [[14067.7, 4545.6], [14092.9, 4550.8]]] as P[][]) walk([a, b], 13, 3, (x, y, dx, dy) => box(x, y, [dx, dy], 1, 0.7, z + 4.2, z + 9.6, plain(0x6c4a35)));
      parapet(p, z + 9, 0x8a6a52);
      for (const [a, b] of [[[14050, 4679], [14056, 4660]], [[14055, 4655], [14059, 4645]], [[14059, 4640], [14063, 4627]], [[14067, 4607], [14072, 4589]], [[14072.5, 4583], [14076, 4573]], [[14077, 4565], [14080, 4555]]] as P[][]) prism(rect([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 3), z + 9, z + 9.5, { roof: Roof.VAULT, slope: 0.3, wc: 0xe3e6e6, rc: WHITE });
      for (const q of [[14057, 4614], [14073, 4618]] as P[]) prism(rect(q, [0.97, 0.233], 10, 9), z + 9, z + 10.6, { roof: Roof.VAULT, slope: 0.35, wc: 0xe9e4d8, rc: 0xf4f2ec });
      for (const q of [[14074, 4571], [14053, 4668]] as P[]) box(...q, u, 3, 3, z + 9, z + 10.2, plain(0xb9bec1, 0xd9dcdb));
      // the stalls and awnings along the creek side
      for (let k = 0; k < 10; k++) { const y = 4672 - k * 12.6, x = 14034.1 + (4688.5 - y) * 0.235 - 3, q: P = [x, y], g = heightAt(x, y); box(x, y, u, 9, 4.4, g - 0.4, g + 3, { wall: Wall.GLASS, wc: 0xe9e4da, rc: pick([0xf4f1ea, 0xb4584a, 0x5a7d9a, 0xd9d2c4, 0xf4f1ea], hash(k, 7301)) }); if (k % 3 === 1) parasol([x - 5, y + 4], 0xc8483a); canopy(rect([q[0] - 3.2, q[1] - 0.8], u, 7, 2.2), 2.6, pick([0xf4f1ea, 0xc8483a, 0x2f6f9f], hash(k, 7302))); }
      board(14080.5, 4546.4, z + 6.4, "GRAND BAZAAR", 2, 0xffffff, 0x7a3a30);
    }
    // the rounded pavilion at its south end, a shed beside it
    { const p = outline(543754284), z = block(p, 4.6, 0xf1ece0, 0xe9dec6, { wall: Wall.GLASS }); parapet(p, z + 4.6, 0x8a3c30, 0.45, 0.6); block(rect([14075, 4542], [0.97, 0.233], 14, 8), 4, 0xf1ece0, 0xe6dcc6); turn(14086, 4535, [[z + 4.6, 1.4], [z + 5.6, 1.4], [z + 6.2, 0.2]], 0x9aa0a4); block(rect([14099, 4555], [0.97, 0.233], 9, 6), 3, WHITE, 0xf4f1ea); for (const q of [[14068, 4522], [14076, 4516], [14084, 4513]] as P[]) if (clear(...q, 1.5)) palm(q, 7); }

    // ---- the white block: four floors of glass between white slabs that curve round its nose, a ringed white roof
    {
      const z = flat(WEDGE);
      for (let f = 0; f < 4; f++) { prism(offset(WEDGE, -1.1), z + (f ? f * 3.6 : -1.5), z + f * 3.6 + 3, { wall: Wall.GLASS, wc: 0x8ea6b4, rc: WHITE }); prism(WEDGE, z + f * 3.6 + 3, z + f * 3.6 + 3.7, plain(WHITE, 0xf1efea)); }
      parapet(WEDGE, z + 14.5, WHITE, 0.9, 0.7); parapet(offset(WEDGE, -2.4), z + 14.5, 0xc9cccd, 0.25, 1);
      prism(offset(WEDGE, -4.6), z + 14.4, z + 15.5, plain(WHITE, WHITE));
      for (let k = 0; k < 6; k++) box(14140 + k * 0.55, 4695 - k * 3, [0.19, -0.98], 2.2, 2.4, z + 15.5, z + 16.3, plain(0xb9bec1, k % 2 ? 0x9aa3a8 : 0xd9dcdb));
      const g = flat(ANNEX); prism(ANNEX, g - 1.5, g + 6.4, { wall: Wall.RIBBON, wc: WHITE, rc: 0xb9b6ae }); parapet(ANNEX, g + 6.4, WHITE, 0.8, 0.9);
      // its café terrace to the road, stalls, planters under glass
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) table([14137 + i * 5, 4716 + j * 4.4 + i * 0.6], 0xf4f1ea, 0.15, 0x3a3f46);
      for (const [x, y, l, w, c] of [[14137, 4727, 5, 4, 0x6d7278], [14147, 4729, 11, 6, 0x565c64], [14158, 4731, 5, 6, 0x8a8f94]]) block(rect([x, y], [0.97, 0.23], l, w), 2.8, 0x3a3f46, c);
      for (const [x, y, l, w] of [[14171, 4731, 8, 5], [14173, 4724, 9, 6], [14176, 4717, 7, 6]]) { const u: P = [0.97, 0.23]; prism(rect([x, y], u, l, w), heightAt(x, y) - 0.3, heightAt(x, y) + 0.9, { roof: Roof.PYRAMID, slope: 0.25, wc: 0x9aa0a4, rc: 0xa9c0ca }); }
    }

    // ---- Akkapark: a cream box with its name over a slate-blue tiled front to the road, glass pyramids and machines on the roof
    {
      const p = outline(168911832), z = flat(p), u = unit([14166.1, 4631.9], [14280.1, 4665.8]);
      prism(p, z - 1.5, z + 13, { wall: Wall.PLAIN, wc: CREAM, rc: 0xc9c1b2, bright: true });
      walk([[14166.1, 4631.9], [14280.1, 4665.8]], 16, 8, (x, y) => box(x + u[1] * 0.2, y - u[0] * 0.2, u, 1.6, 0.4, z - 0.5, z + 13, { wall: Wall.PLAIN, wc: 0xdcc69e, rc: 0xdcc69e, bright: true }));
      for (const [t, w] of [[0.18, 7], [0.55, 9], [0.82, 6]]) box(14166.1 + 114 * t + 0.15, 4631.9 + 33.9 * t - 0.5, u, w, 0.3, z, z + 3.4, plain(0x3a4550, 0xd9d4ca));
      parapet(p, z + 13, 0xefe4cc, 0.8, 0.6);
      // the dark front stands higher than the roof behind it, white fins along its top
      const front: P[] = ccw([[14207, 4695], [14240, 4704.8], [14237, 4715], [14208.5, 4706]]);
      prism(front, z - 1.5, z + 17.4, { wall: Wall.PLAIN, wc: 0x3b4964, rc: 0x2f3a50 });
      walk([[14207.5, 4694.7], [14239.5, 4704.3]], 2, 1, (x, y) => box(x, y, [0.958, 0.287], 0.5, 0.4, z + 13, z + 17.4, plain(0xe9ecee)));
      board(14224, 4697.5, z + 17.4, "AKKAPARK", 3.4, 0xffffff, 0x3b4964);
      board(14196, 4638.6, z + 13.4, "SHOPPING MALL", 2.6, 0xc0342c, 0xf4ecda);
      for (const q of [[14210, 4671], [14244, 4668]] as P[]) { prism(rect(q, u, 9.6, 9.6), z + 13, z + 14.4, plain(0x8d9296, 0x9aa0a4)); prism(rect(q, u, 8.6, 8.6), z + 14.4, z + 14.6, { roof: Roof.PYRAMID, slope: 0.6, wc: 0xbfd3dc, rc: 0xbfd3dc }); }
      for (const [x, y, l, w, h] of [[14185, 4648, 9, 6, 2.2], [14247, 4665, 7, 8, 2.8], [14262, 4694, 5, 5, 1.4], [14222, 4690, 6, 4, 1.2]]) { box(x, y, u, l, w, z + 13, z + 13 + h, plain(0x9aa0a4, 0xc6cacc)); box(x, y, u, l * 0.6, w * 0.5, z + 13 + h, z + 13.5 + h, plain(0x6d7278)); }
      for (let k = 0; k < 8; k++) box(14181 + k * 3.4, 4653 + k * 1.02, [-u[1], u[0]], 6, 0.3, z + 13, z + 13.08, plain(0xe9e6de, 0xe9e6de, { airy: true }));
      plant([[14230, 4676], [14270, 4688], [14264, 4706], [14226, 4694]], z + 13, 7, 7310);
      // the covered terrace at its west corner, the cream wing with shop fronts
      canopy(rect([14182, 4676], unit([14158, 4645.5], [14210.5, 4700]), 18, 5), 3.4, 0x6d5a78);
    }

    // ---- Sultan Bazaar: sandstone in stripes, brown roofs and two domes, its name under a flower of seven colours
    {
      const z = flat(outline(168911834)), H = 9;
      const striped = (p: P[], h: number, rc: number, wall: number = Wall.PALACE) => { const q = ccw(p); prism(q, z - 1.5, z + h, { wall, wc: STONE, rc, floor: 4.5 }); for (let k = 1.4; k < h; k += 1.7) prism(offset(q, 0.1), z + k, z + k + 0.32, plain(BAND, rc)); parapet(q, z + h, BAND, 0.5, 0.5); };
      const roof = (p: P[], h = H, slope = 0.38) => prism(ccw(p), z + h + 0.3, z + h + 0.8, { roof: Roof.HIP, slope, wc: BRONZE, rc: BRONZE });
      const west: P[] = [[14268.3, 4717], [14280.5, 4719.4], [14292, 4721], [14301, 4693], [14288, 4690], [14275, 4693]], bar: P[] = [[14295.5, 4708], [14329, 4716.5], [14339, 4701], [14300.5, 4693]], north: P[] = [[14292, 4721], [14325.5, 4730.5], [14329, 4717], [14296.7, 4707]], leg: P[] = [[14326, 4730], [14336.5, 4731.7], [14342, 4710], [14331, 4708]], east: P[] = [[14336, 4731.7], [14355.5, 4737], [14361, 4719], [14342, 4713]], wing: P[] = [[14340.5, 4714], [14357, 4717], [14359, 4709], [14342, 4704]];
      striped(west, H, 0x8a6a5c); striped(bar, H, 0x8a6a5c); striped(north, H + 0.6, 0xd9d2c2); striped(leg, H + 0.2, 0x8a6a5c); striped(east, H + 0.4, 0xd9d2c2); striped(wing, 6, 0x8a6a5c);
      roof([[14281, 4719], [14292, 4721], [14301, 4693.5], [14289.5, 4690.5]]); roof(bar); roof(leg, H + 0.2); roof(wing, 6, 0.3);
      for (const q of [[14275.8, 4711.6], [14279.8, 4699.8]] as P[]) turn(...q, [[z + H, 6.2], [z + H + 1.5, 6], [z + H + 3, 5], [z + H + 4.2, 3.2], [z + H + 4.8, 1], [z + H + 6, 0.2]], 0x85594a);
      plant(north, z + H + 0.6, 7, 7320); plant(east, z + H + 0.4, 3, 7321);
      for (let k = 0; k < 7; k++) box(14303 + k * 4.9, 4703 + k * 1.2, [0.97, 0.24], 2.4, 1.2, z + H + 1.6, z + H + 2.2, plain(0xd9d4ca, 0xe9e6de));
      // the lower fronts to the car park, under brown awnings, white pergolas on their roofs
      striped([[14281, 4683], [14336.7, 4693], [14339, 4701], [14300.5, 4693]], 4.4, 0x9a8478, Wall.PLAIN);
      striped([[14279, 4683], [14336.7, 4693], [14339, 4682], [14282, 4670]], 4.6, 0xd6cdbb, Wall.GLASS);
      for (let k = 0; k < 8; k++) { const q: P = [14286 + k * 7, 4668.9 + k * 1.5]; prism(rect(q, [0.978, 0.207], 5.6, 2.4), z + 3.2, z + 3.45, { roof: Roof.HIP, slope: 0.3, wc: BRONZE, rc: BRONZE, airy: true }); }
      for (const [a, l, w] of [[[14291, 4677], 16, 7], [[14346.5, 4691], 17, 11]] as [P, number, number][]) { const u: P = [0.985, 0.17], g = z + 4.6; for (let t = -l / 2; t <= l / 2; t += 1.6) box(a[0] + u[0] * t, a[1] + u[1] * t, [-u[1], u[0]], w, 0.3, g + 2.4, g + 2.6, plain(WHITE, WHITE, { airy: true })); for (const e of [-l / 2, 0, l / 2]) for (const f of [-w / 2, w / 2]) { const q: P = [a[0] + u[0] * e - u[1] * f, a[1] + u[1] * e + u[0] * f]; rod(q, g - 4.6, q, g + 2.5, 0.12, WHITE); } }
      block(rect([14347, 4699], [0.985, 0.17], 9, 6), 6, STONE, 0x8a6a5c, { wall: Wall.PALACE });
      board(14316, 4693.6, z + H + 0.9, "SULTAN BAZAAR", 2.6, 0x3a3280, 0xf4efe2);
      [0x5a3fb0, 0x8a3fa8, 0xd0362f, 0xf07a1e, 0xf2c41c].forEach((c, i) => { const a = Math.PI * (0.92 - i * 0.21), x = 14316 + Math.cos(a) * 4.4; box(x, 4693.6, [1, 0], 2.6, 0.5, z + H + 6.6 + Math.sin(a) * 2.8, z + H + 9 + Math.sin(a) * 2.8, plain(c)); });
      // the café on the corner, the mushroom house of the front garden, the sign on its pole by the road
      for (const [i, q] of ([[14361, 4724], [14367, 4726], [14362, 4731], [14368, 4734], [14361, 4738], [14366, 4741]] as P[]).entries()) { parasol(q, pick([WHITE, 0xc8483a, WHITE, 0x2f5f9e], hash(i, 7322)), 2); table([q[0] + 1.4, q[1] - 1.6], WHITE, i, 0x8a5a3c); }
      { const q: P = [14333, 4749], g = heightAt(...q); turn(...q, [[g, 2], [g + 2.2, 1.6]], 0xf0c838); turn(...q, [[g + 2.2, 2.9], [g + 3, 2.6], [g + 3.9, 1.4], [g + 4.2, 0.2]], 0xd8483a); for (let k = 0; k < 6; k++) box(q[0] + Math.cos(k * 1.047) * 1.8, q[1] + Math.sin(k * 1.047) * 1.8, [1, 0], 0.6, 0.6, g + 3.4, g + 3.55, plain(WHITE)); }
      { const q: P = [14355, 4764], g = heightAt(...q); rod(q, g, q, g + 8, 0.35, WHITE); board(14355, 4764, g + 8, "SULTAN", 1.6, 0x20242c, WHITE); }
    }
    // the little red-roofed kiosk behind it
    block(rect([14333.5, 4651.5], [0.97, 0.25], 7, 8), 3, 0xe9ded0, 0xa4523c, { roof: Roof.HIP, slope: 0.45 });
    // lorries, vans and taxis
    coach(14238, 4643, [0.958, 0.287], 9, 0xf4f4f0); coach(14201, 4639, [0.958, 0.287], 6.5, 0xf4f4f0); coach(14262, 4653, [-0.958, -0.287], 6.4, 0xd9dfe3);
    for (let k = 0; k < 4; k++) car(14375.6 + Math.sin(k) * 0.6, 4697 + k * 6.4, [0.1, 1], 7330 + k, 0xf0b81f);
    for (const [i, [x, y]] of ([[14184, 4640], [14222, 4648], [14247, 4655], [14088, 4650], [14084, 4664], [14085, 4560]] as P[]).entries()) car(x, y, [0.96, 0.28], 7340 + i);

    // ---- the empty land: scrub, heaps of spoil, stacks of paving stones, rubbish
    for (const [i, p] of [CREEKWOOD, THICKET, MIDDLE, ...ISLETS, ...REEDS_].entries()) {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
      for (let k = 0, n = Math.round((w * h) / 75); k < n; k++) { const q: P = [x0 + hash(i, k, 7350) * w, y0 + hash(i, k, 7351) * h]; if (inside(p, ...q) && !BARE.some(b => inside(b, ...q)) && on(q) && clear(...q, 1)) tree(q, 0.9 + hash(i, k, 7352) * 1.3, "bush", 7360 + i * 1000 + k); }
    }
    const heap = (q: P, r: number, c: number) => { const g = heightAt(...q); if (on(q)) turn(...q, [[g - 0.2, r], [g + r * 0.22, r * 0.6], [g + r * 0.38, 0.15]], c); };
    for (let k = 0; k < 22; k++) heap([14124 + hash(k, 7370) * 18, 4598 + hash(k, 7371) * 24], 1.4 + hash(k, 7372) * 2.2, 0xc3b08e);
    for (let k = 0; k < 16; k++) heap([14256 + hash(k, 7373) * 44, 4446 + hash(k, 7374) * 34], 1.4 + hash(k, 7375) * 2, 0xbca47e);
    for (let k = 0; k < 12; k++) heap([14292 + hash(k, 7376) * 48, 4556 + hash(k, 7377) * 78], 1 + hash(k, 7378) * 1.8, 0xcdbb98);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q: P = [14117 + i * 2.5 + j * 1.3, 4664 + i * 1.7 + j * 3], g = heightAt(...q); if ((i + j) % 5) box(...q, [0.83, 0.55], 1.8, 1.4, g, g + 0.8 + hash(i, j, 7380) * 0.5, plain(0xa9a59c, 0xc3bfb4)); }
    for (let k = 0; k < 60; k++) { const q: P = k < 30 ? [14124 + hash(k, 7381) * 14, 4638 + hash(k, 7382) * 26] : [14160 + hash(k, 7381) * 26, 4548 + hash(k, 7382) * 24], g = heightAt(...q); box(...q, [Math.cos(k), Math.sin(k)], 0.6 + hash(k, 7383), 0.6, g, g + 0.3 + hash(k, 7384) * 0.4, plain(pick([0xe9e6de, 0xc9c4ba, 0x9aa3a8, 0xb98a6a], hash(k, 7385)))); }
    for (let k = 0; k < 14; k++) boulder(14167 + k * 0.5 + hash(k, 7386) * 4, 4566 - k * 0.9 + hash(k, 7387) * 3, 0.6 + hash(k, 7388), 7390 + k, [0xd9d4ca, 0xc3bcae]);
    for (let k = 0; k < 18; k++) { const q: P = [14259 + k * 3.3, 4544 - k * 5.1], g = heightAt(...q); rod(q, g, q, g + 1.3, 0.08, 0x8a8478); }

    // ---- the gravel car park by the creek, its gate hut
    for (const [i, [x, y]] of ([[14272, 4390], [14275, 4386], [14278, 4381], [14281, 4377], [14291, 4385], [14294, 4380], [14297, 4375], [14300, 4371], [14288, 4398], [14292, 4395], [14296, 4393], [14262, 4418], [14276, 4414]] as P[]).entries()) car(x, y, [0.85, 0.53], 7400 + i);
    block(rect([14284.5, 4367], [0.5, -0.866], 8, 5), 3, 0xe9e4da, 0x565c64);
    // the parking shade: two dark barrels of net beside the lane
    for (const e of [0, 4.6]) { const u = unit([14391, 4512], [14403, 4490]); canopy(rect([14394.5 + e * 0.88, 4501 + e * 0.48], u, 25, 4.2), 2.6, 0x565a60, { roof: Roof.VAULT, slope: 0.45 }, 0x6d7278); }
    for (const [i, [x, y]] of ([[14405, 4472], [14409, 4466], [14413, 4460], [14390, 4462], [14420, 4447], [14440, 4432]] as P[]).entries()) car(x, y, [0.85, 0.53], 7420 + i);
    coach(14444, 4425, [0.45, -0.89], 6.4, 0xf4f4f0);

    // ---- the pool club: parasols round the water, white slides and a play castle in the children's pool
    for (const [i, q] of PARASOLS.entries()) shade(q, i < 16 ? [0.7, -0.71] : [-0.7, -0.71], "round", i % 6 ? WHITE : 0xe9e2d4, 7430 + i);
    { const g = heightAt(14353, 4418); tower([14350, 4420], [0.54, -0.84], 3.2, 3.6, 0, 0xe9e4da); slide([[14350, 4421, 3.6], [14355, 4427, 2], [14358, 4426, 0.3]], WHITE, 1.3); slide([[14349, 4421, 3.6], [14352, 4428, 2.2], [14355.5, 4429, 0.3]], 0x9fd0dc, 1.3); slide([[14349, 4419, 3.4], ...coil([14345, 4419], 3, 0, 0.8, 2.8, 0.3)], WHITE, 1.2, true);
      tower([14353.5, 4410], [0.54, -0.84], 3.6, 2.4, 0xe07a2e, 0xc9a25c); tower([14356.5, 4413.5], [0.54, -0.84], 2.2, 3, 0x3f9a4f, 0x2f8fc0); slide([[14354, 4409, 2.4], [14358, 4407, 0.3]], 0xf0c33c, 1.2); slide([[14353, 4409, 2.4], [14350.5, 4406, 0.3]], 0xd9482f, 1.2);
      for (let k = 0; k < 7; k++) turn(14356 + hash(k, 7440) * 5 - 6 * (k % 2), 4412 + hash(k, 7441) * 8, [[g, 0.3], [g + 1.2 + hash(k, 7442), 0.14], [g + 2.2, 0.5]], pick([0x4a8a2c, 0xe07a2e, 0x2f8fc0], hash(k, 7443))); }
    // the pool bar, the changing rooms, the shop-roofed house beside the courts
    block(ccw([[14357, 4459], [14371.5, 4468], [14378, 4460.5], [14364, 4451]]), 3.4, 0xefe9dc, 0xf1ede2, { wall: Wall.GLASS }); block(rect([14378.5, 4469], [0.56, -0.83], 14, 6), 3.2, 0xe9ded0, 0x8a4a40, { roof: Roof.HIP, slope: 0.35 });
    block(rect([14417, 4421], [0.85, 0.53], 19, 10), 4, 0xe9e4da, 0x5b6167, { roof: Roof.HIP, slope: 0.3 }); block(rect([14404, 4413], [0.85, 0.53], 10, 7), 3.6, 0xefe6d6, 0xa4523c, { roof: Roof.HIP, slope: 0.45 }); block(rect([14411, 4406], [0.85, 0.53], 8, 7), 3.2, 0xefe6d6, 0xb4604a, { roof: Roof.HIP, slope: 0.45 });
    // the white-roofed restaurant with a wave of blue on top, ribbed canvas before it
    { const p = outline(965348032), z = block(p, 4.6, WHITE, 0xf4f2ec, { wall: Wall.GLASS }); prism(ccw(arc([14409.5, 4386], 8, 29, 209, 14)), z + 4.6, z + 4.8, plain(0x5a9aa8, 0x5a9aa8)); for (let k = 0; k < 9; k++) { const q: P = [14399 + k * 2.9, 4376.4 + k * 1.6]; canopy(rect(q, [0.5, -0.866], 17, 2.9), 3.6 + (k % 2) * 0.25, k % 2 ? 0xe9e5da : WHITE, { roof: Roof.VAULT, slope: 0.25 }); } }
    // the gazebo of three colours, peaked white tents, the houses of the garden
    for (let k = 0; k < 8; k++) { const q: P = [14360, 4382], a = arc(q, 9, k * 45, k * 45 + 45, 1), g = heightAt(...q); prism(ccw([q, ...a]), g + 3.2, g + 3.5, plain([0xd9d4ca, 0x9a5a52, 0x6d7278, 0xf4f1ea][k % 4], [0xd9d4ca, 0x9a5a52, 0x6d7278, 0xf4f1ea][k % 4], { airy: true })); rod(a[0], g, a[0], g + 3.2, 0.1, 0xd9d3c6); }
    turn(14360, 4382, [[heightAt(14360, 4382) + 3.5, 3.4], [heightAt(14360, 4382) + 5.4, 0.2]], 0xf4f1ea);
    for (const [x, y] of [[14372, 4366], [14377, 4369], [14382, 4364], [14375, 4360], [14384, 4357], [14379, 4355]]) canopy(rect([x, y], [0.85, 0.53], 4.2, 4.2), 2.6, WHITE, { roof: Roof.TENT, slope: 0.55 });
    block(rect([14385.5, 4340], [0.56, -0.83], 16, 9), 3.6, 0xefe6d6, 0x7f868d, { roof: Roof.HIP, slope: 0.4 }); block(rect([14397.5, 4325], [0.85, 0.53], 9, 9), 3.2, WHITE, 0xf4f4f0); block(rect([14343, 4399], [0.56, -0.83], 6, 6), 2.8, 0xefe9dc, 0x565c64, { roof: Roof.HIP, slope: 0.4 });
    block(rect([14361.5, 4296.5], [0.85, 0.53], 9, 8), 3, 0xd9cdb8, 0x8a7a70, { roof: Roof.HIP, slope: 0.35 });
    // ---- the halls by the creek: a peaked canvas roof, long sheds, checked awnings, a timber pergola
    block(outline(1326511263), 4, 0xe9e4da, WHITE, { wall: Wall.GLASS }); block(outline(1326511262), 4.6, 0xe9e4da, 0xb9b6ae);
    { const p = outline(965348033), z = block(p, 3.8, WHITE, 0xe9e2d4, { wall: Wall.GLASS }); prism(rect([14339, 4367], [0.53, -0.848], 11, 15), z + 3.8, z + 4.2, { roof: Roof.TENT, slope: 0.55, wc: WHITE, rc: 0xf4f1ea }); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q: P = [14353 + i * 2.3 + j * 3.7, 4343 - i * 3.6 + j * 2.3]; canopy(rect(q, [0.53, -0.848], 4.2, 4.3), 3, (i + j) % 2 ? 0xc9cdd2 : WHITE, {}, 0x9aa0a4); }
    s.slats(rect([14339.5, 4318], [0.53, -0.848], 24, 12), 3, 0xd9cdb8, 1.4); s.slats(rect([14330, 4336], [0.53, -0.848], 14, 11), 2.8, 0xb99a74, 1.6);
    // ---- the lawn parties: white chairs in rows before a little arch, palms between
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const q: P = [14408 + i * 2.7 + j * 2.1, 4332 + i * 1.7 - j * 3.3], g = heightAt(...q); if (j !== 3) box(...q, [0.85, 0.53], 0.9, 0.8, g, g + 0.8, plain(WHITE)); }
    for (const q of [[14424, 4356], [14433, 4350], [14443, 4362], [14449, 4352], [14455, 4357], [14416, 4330], [14428, 4336], [14447, 4343]] as P[]) if (clear(...q, 1)) palm(q, 8.5);
    playground([14395, 4353], 5, 7450);
    // ---- the flat stage by the lane with its grey cabins, the sand courts and their huts
    block(rect([14455, 4406], [0.56, -0.83], 17, 11), 4, 0xc9ced2, 0x6d7782, { roof: Roof.METAL }); block(rect([14447, 4410], [0.56, -0.83], 10, 6), 3, 0xd9dcdb, 0x565c64, { roof: Roof.METAL }); block(rect([14476, 4368], [0.56, -0.83], 9, 7), 3, 0xc9ced2, 0x7f868d, { roof: Roof.METAL });
    for (const [x, y, c] of [[14481.5, 4343, WHITE], [14485, 4337, 0x8a4a40], [14488.5, 4332, 0x6d7782], [14492, 4325, 0x5a7a6a], [14496, 4318, 0x5a7a6a]] as [number, number, number][]) block(rect([x, y], [0.56, -0.83], 6, 4.4), 2.6, 0xe9e4da, c, { roof: Roof.HIP, slope: 0.3 });
    for (const [x, y] of [[14492, 4362], [14512, 4331]]) { const g = heightAt(x, y), a: P = [x - 1.6, y - 1], b: P = [x + 1.6, y + 1]; rod(a, g, a, g + 2, 0.08, WHITE); rod(b, g, b, g + 2, 0.08, WHITE); rod(a, g + 2, b, g + 2, 0.08, WHITE); }
    for (const [a, b] of [[[14462, 4343], [14475, 4320]], [[14456, 4330], [14470, 4339]]] as P[][]) { const g = heightAt(...a); for (const q of [a, b]) rod(q, g, q, g + 2.5, 0.1, 0x6d5a48); rod(a, g + 2.2, b, g + 2.2, 0.05, WHITE); rod(a, g + 1.6, b, g + 1.6, 0.05, WHITE); }
    crowd(ccw([[14458, 4318], [14478, 4332], [14490, 4316], [14470, 4300]]), 9, 7460);

    // ---- the huts between creek and beach, cabanas on their square of sand, dark tents on the lawn
    for (const [i, q] of HUTS.entries()) cabin(q, [0.53, -0.848], i < 5 ? 2.8 : 3.8, i % 4 ? 0x8a6a58 : 0x9a7a62);
    for (const q of [[14394, 4276], [14402, 4281], [14398, 4265], [14406, 4270], [14411, 4262], [14415, 4273]] as P[]) cabin(q, SEAWARD, 3.6, 0x857470);
    for (const q of [[14420, 4300], [14419, 4292], [14429, 4306], [14427, 4297], [14437, 4311], [14436, 4302]] as P[]) { canopy(rect(q, ALONG, 3.8, 3.8), 2.5, 0x4c4a52, { roof: Roof.TENT, slope: 0.25 }); lounger([q[0] + 3.2, q[1] - 1], SEAWARD); }
    // ---- the beach: ribbed canvas roofs over the loungers, the chequered pavilion, the long shade near the water
    awning([14441, 4245.6], [0.845, 0.535], 61, 5, 4.05, 3, 0xece8dc, 6);
    awning([14417, 4227], [0.87, 0.5], 30, 4, 5.6, 2.9, WHITE, 3);
    for (const [u, o] of [[[0.845, 0.535], [14441, 4245.6]], [[0.87, 0.5], [14417, 4227]]] as P[][]) for (let k = 0; k < 9; k++) lounger([o[0] + u[0] * (3 + k * 3.2) + 0.8, o[1] + u[1] * (3 + k * 3.2) - 1.4], SEAWARD);
    { const q: P = [14360, 4223], g = heightAt(...q); canopy(rect(q, [1, 0.08], 12, 13), 3.4, 0xe9e6d8, {}, 0x6d5a48); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) box(14355.6 + i * 2.2, 4218.4 + j * 2.3 + i * 0.18, [1, 0.08], 1.1, 1.1, g + 3.75, g + 3.95, plain((i + j) % 2 ? 0x9aa86a : 0xd9b866, (i + j) % 2 ? 0x9aa86a : 0xd9b866, { airy: true })); block(rect([14359.6, 4232], [1, 0.08], 12, 4), 3.2, 0x4b5058, 0x3a3f46); }
    // (the drawn shore lies some way inland of today's sand spit, so the long shade and the loose beds stand a little back)
    { const p: P[] = ccw([[14358, 4192], [14366.7, 4180], [14396, 4200], [14388, 4211.7]]); canopy(p, 4.2, 0xe6dfce, { roof: Roof.METAL }, 0x8d8880); walk([[14362, 4186], [14392, 4206]], 7, 3, (x, y) => rod([x, y], heightAt(x, y), [x, y], flat(p) + 4.2, 0.12, 0x8d8880)); }
    for (const [i, q] of ([[14372, 4176], [14377, 4178], [14381, 4183], [14387, 4184], [14392, 4188], [14398, 4192], [14403, 4194], [14402, 4199], [14409, 4200], [14412, 4204], [14416, 4206], [14407, 4206], [14352, 4180], [14356, 4172], [14399, 4207], [14363, 4170]] as P[]).entries()) if (s.classAt(...q) === C.SAND) lounger(q, SEAWARD, i % 5 ? 0xf8f6f0 : 0x8fc0dc);
    for (const q of [[14497, 4184], [14499, 4176], [14505, 4181], [14501, 4190], [14492, 4183]] as P[]) if (on(q)) { const g = 0.9; turn(...q, [[g, 0.09], [g + 2.1, 0.09]], 0xe9e2d4); turn(...q, [[g + 2.1, 1.4], [g + 2.8, 0.1]], WHITE); }
    { const q: P = [14497, 4186]; box(...q, [0.8, 0.6], 5, 4, 0.9, 3.4, { wall: Wall.PLAIN, wc: 0x6d5a48, rc: 0x4b4a50 }); }
    // the watch chair, the Diva side's green barrel hall and round thatch bar that stand on this side of the line
    { const q: P = [14462, 4243], g = heightAt(...q); for (const e of [-0.8, 0.8]) rod([q[0] + e, q[1]], g, q, g + 2.4, 0.08, 0xf4f1ea); box(...q, ALONG, 1.2, 1.2, g + 2.2, g + 2.6, plain(0xc8483a)); }
    prism(rect([14531.5, 4296], [0.55, -0.835], 16, 7), heightAt(14531, 4296) - 0.3, heightAt(14531, 4296) + 3.2, { roof: Roof.VAULT, slope: 0.55, wc: 0x2f4a44, rc: 0x34534c });
    { const q: P = [14541, 4286.5], g = heightAt(...q); turn(...q, [[g, 2.6], [g + 2.4, 2.6]], 0xb99a74); turn(...q, [[g + 2.4, 4.2], [g + 4.6, 0.3]], 0x9a8466); }
    // the stones of the river mouth
    for (let k = 0; k < 60; k++) { const t = hash(k, 7470), y = 4155 + t * 80, x = 14333.5 + t * 8 + hash(k, 7471) * 4; boulder(x, y, 0.8 + hash(k, 7472) * 1.1, 7480 + k, [0x9a948a, 0x857f76, 0xaba599]); }
    crowd(ccw([[14362, 4176], [14420, 4206], [14446, 4222], [14430, 4226], [14380, 4200]]), 16, 7490); crowd(ccw([[14455, 4225], [14480, 4240], [14520, 4275], [14505, 4282], [14462, 4248]]), 14, 7491); crowd(POOLSIDE, 12, 7492);
  },
};
