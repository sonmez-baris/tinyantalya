// Delphin Imperial Lara: nine floors in a long S under a green roof, white balcony bands running into stepped round terraces towards the
// sea, golden domes over its halls and four needle spires over the front door; the two tiled lake pools, the pool that runs round its foot,
// the slides, the Aqua Serenity water park of 2025 with its funfair, the white sails and the pier. Read off satellite images of 2026; looks
// from photographs of 2015 to 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xf0dfb2, TRIM = 0xfaf7ee, GREEN = 0x6e9a80, RIDGE = 0x93a594, GOLD = 0xdcb652, SPIRE = 0xd8dccb, SLATE = 0x77756f, SEAWARD: P = [0.53, -0.848], ALONG: P = [0.83, 0.558];
/** The building's outline, north side first from the round east end, then back along the south side. */
const WING: P[] = [[14608.3, 4676.5], [14580.3, 4715.8], [14571, 4721.4], [14559.9, 4724.7], [14547.6, 4724.9], [14548.8, 4711.4], [14542.2, 4710.2], [14535.3, 4706.6], [14524.5, 4698.4], [14519.8, 4695.6], [14514.4, 4694.8], [14509.2, 4696.2], [14504, 4700.4], [14492.6, 4716], [14486.2, 4720.8], [14478.3, 4723.3], [14469.7, 4722.9], [14461.1, 4719.5], [14443.6, 4707.7], [14438.3, 4705.7], [14433.3, 4706.3], [14426.9, 4711.5], [14413.3, 4704], [14417.4, 4699.1], [14421.8, 4696.3], [14430.1, 4693.4], [14437.4, 4693.2], [14444.4, 4694.8], [14465.9, 4709.3], [14472.9, 4710.7], [14478.8, 4709], [14482.7, 4705.5], [14493.7, 4690.7], [14500.4, 4685.7], [14508.6, 4682.4], [14517.8, 4682.3], [14526.7, 4685.9], [14541.9, 4697.9], [14548.1, 4700.3], [14554.2, 4699.6], [14559, 4696.6], [14586.5, 4660.2], [14590.3, 4656.8], [14595.1, 4655], [14601.5, 4655.5], [14606.9, 4658.9], [14610.3, 4664.3], [14610.9, 4669.4], [14610.1, 4673.1]];
/** The side towards the pools, west to east. */
const SOUTH: P[] = WING.slice(22, 45);
const SPINE: P[] = [[14420, 4701], [14436, 4700], [14450, 4705], [14466, 4716], [14480, 4716], [14490, 4708], [14501, 4694], [14514, 4689], [14526, 4692], [14542, 4705], [14558, 4710], [14574, 4700], [14590, 4679], [14600, 4665]];
/** The spires over the front, and the round halls under domes. */
const SPIRES: P[] = [[14471, 4724.5], [14504.5, 4720], [14549.5, 4715], [14582, 4709]];
const LEFT_LAKE: P[] = [[14557.5, 4591.9], [14566, 4592.5], [14573.7, 4588], [14575.6, 4583], [14578, 4579.4], [14580, 4583.8], [14587.5, 4585.6], [14591, 4580.6], [14598, 4575.6], [14600, 4572.5], [14596, 4567.5], [14592.5, 4562.5], [14591, 4556], [14592.5, 4551], [14589, 4547.5], [14582.5, 4546], [14578, 4548], [14575.6, 4555], [14575, 4561], [14571, 4565.6], [14566, 4567], [14556, 4569], [14551, 4572.5], [14550.6, 4579], [14553, 4586]];
const RIGHT_LAKE: P[] = [[14599.4, 4589.4], [14607.5, 4591], [14615, 4590], [14620, 4586], [14625, 4583.8], [14637.5, 4585.6], [14648.8, 4587.5], [14649, 4590.6], [14661, 4591], [14667, 4589], [14671, 4585], [14672.5, 4577.5], [14676, 4573.8], [14675.6, 4571], [14664, 4570], [14664, 4567], [14648.8, 4565.6], [14648.8, 4556], [14650.6, 4552.5], [14658, 4552.5], [14657.5, 4547.5], [14654, 4544], [14647.5, 4542.5], [14642.5, 4545.6], [14639, 4552.5], [14634, 4557.5], [14629, 4561], [14620, 4564], [14615, 4567.5], [14610, 4574], [14605, 4576], [14600, 4585]];
/** The long pool of the ground-floor rooms, round the foot of the east end; its middle line. */
const LAGOON: P[] = [[14567, 4661.5], [14580, 4644], [14593, 4625.5], [14601, 4616], [14612, 4609], [14628, 4607], [14646, 4610], [14661, 4615]];
const TRIANGLE: P[] = [[14507.3, 4628.6], [14489, 4653.6], [14491.9, 4656.2], [14501.6, 4651.1], [14515.2, 4647.1], [14524.5, 4646.1], [14526.6, 4644.6], [14525.9, 4642.2]];
const ROUND: P[] = arc([14595.9, 4526], 6.2, 0, 337, 14), PIRATE: P[] = [[14614.9, 4516.8], [14618.6, 4522.4], [14620.4, 4526.9], [14620.2, 4531.7], [14619.4, 4536.8], [14616.9, 4538.7], [14611.7, 4537.8], [14609.1, 4533.5], [14611.3, 4526.6], [14610.1, 4523.2], [14610.5, 4517.5]];
const SPLASHDOWN: P[] = [[14719.6, 4515], [14710.8, 4525.5], [14722.5, 4533.8], [14731, 4522.7]], SMALL: P[] = [[14625, 4468.5], [14629, 4472], [14638, 4460], [14633.6, 4457]];
/** Aqua Serenity: the lazy river in two arms, its pools. */
const RIVER: P[] = [[14728, 4592], [14736, 4600], [14746, 4610], [14754, 4620], [14757, 4628], [14763, 4633], [14771, 4632], [14781, 4630], [14790, 4626], [14794, 4614], [14800, 4605], [14808, 4600], [14809, 4590], [14803, 4582], [14794, 4578.5], [14787, 4579], [14780, 4574], [14775, 4565], [14769, 4558], [14760, 4550.5], [14752, 4548.5], [14746, 4550]];
const PLUNGE: P[] = [[14780, 4590], [14790.5, 4603], [14798.5, 4596], [14789, 4584]], SPLASH: P[] = curve([[14771, 4633], [14776, 4640], [14786, 4639], [14791, 4632], [14783, 4630]], 4);
const PIER_DECK: P[] = [[14738.9, 4365.4], [14755.8, 4342.2], [14785.8, 4363], [14769.1, 4386.5]], PIER_WALK: P[] = [[14752.2, 4374.7], [14755.7, 4377.1], [14719.3, 4426.1], [14715.4, 4423.4]];
/** The straight walk from the hotel to the sea, the service road on the far side, the drive to the front door. */
const WALK: P[] = [[14537, 4668], [14550, 4645], [14567, 4622], [14586, 4594], [14620, 4544], [14650, 4499], [14672, 4477], [14686, 4462], [14699, 4450], [14714, 4426]];
const ROAD: P[] = [[14547, 4806], [14566, 4770], [14590, 4737], [14620, 4694], [14652, 4644], [14678, 4606], [14702, 4573], [14728, 4538], [14746, 4514], [14757, 4503]];
const DRIVE: P[] = [[14540, 4833], [14538, 4806], [14535, 4790], [14531, 4779]];
/** The white sails on the beach: the first strip of a block, the last, how many, how long. */
const SAILS: [P, P, number, number][] = [[[14657.8, 4409.8], [14665, 4399.6], 3, 11], [[14671, 4416.4], [14677.6, 4407], 3, 17], [[14691, 4431.4], [14694.6, 4427], 2, 22], [[14718.8, 4452.2], [14722.9, 4447.4], 2, 34], [[14751, 4476.3], [14758, 4466.3], 3, 38]];

export const imperial: Resort = {
  name: "Imperial", zone: ZONES.imperial,
  decks: [
    { p: ccw([[14410, 4670], [14470, 4655], [14560, 4655], [14620, 4640], [14600, 4725], [14530, 4770], [14430, 4745]]) },
    { p: ccw([[14545, 4600], [14555, 4540], [14650, 4535], [14680, 4580], [14650, 4596]]) }, { p: ccw([[14712, 4580], [14745, 4542], [14815, 4590], [14770, 4645]]) },
  ],
  pools: [
    { p: LEFT_LAKE }, { p: RIGHT_LAKE }, { p: TRIANGLE }, { p: ROUND, c: C.AZURE }, { p: PIRATE, c: C.AZURE }, { p: SPLASHDOWN }, { p: SMALL }, { p: arc([14471, 4674], 3.2, 0, 330, 11), c: C.AZURE },
    { p: PLUNGE }, { p: SPLASH, c: C.AZURE },
  ],
  courts: [{ kind: "tennis", at: [14605.2, 4492.8], u: [0.58, -0.815], l: 34, w: 16, round: C.PITCH, inner: C.CLAY }],
  lots: [
    { l: [[14387, 4752], [14414, 4757]], full: 0.6 }, { l: [[14384, 4766], [14440, 4776]], full: 0.55 }, { l: [[14392, 4781], [14438, 4790]], full: 0.5 }, { l: [[14397, 4690], [14397.5, 4728]], full: 0.75 },
    { l: [[14448, 4796], [14500, 4806]], full: 0.4 },
  ],
  edges: [
    { l: [[14378, 4789], [14420, 4797], [14470, 4808], [14526, 4822]], kind: "wall", h: 1.7, c: 0xe9e2d0 }, { l: [[14550, 4827], [14575, 4816], [14610, 4808]], kind: "wall", h: 1.7, c: 0xe9e2d0 }, { l: [[14384, 4793], [14440, 4804], [14522, 4824]], kind: "hedge", h: 1.6 },
    { l: [[14553, 4806], [14572, 4773], [14596, 4740], [14626, 4697], [14658, 4647], [14684, 4610], [14708, 4577], [14734, 4542], [14752, 4518]], kind: "hedge", h: 2.6, w: 2.2 },
    { l: [[14539, 4804], [14560, 4766], [14584, 4732], [14614, 4689], [14646, 4640], [14672, 4602], [14696, 4569], [14722, 4534], [14741, 4509]], kind: "hedge", h: 1.9 },
    { l: [[14683, 4678], [14706, 4694], [14731, 4708], [14752, 4694], [14769, 4677], [14800, 4628], [14825, 4574]], kind: "fence", h: 2 },
    { l: [[14692, 4517], [14717, 4503], [14737, 4520]], kind: "hedge", h: 2 }, { l: [[14640, 4462], [14672, 4485], [14706, 4510]], kind: "hedge", h: 2, w: 2.4 },
  ],
  rows: [
    { l: [[14556, 4592.5], [14574, 4589]], step: 2.6, rows: 2 }, { l: [[14580, 4584.5], [14590, 4583], [14599, 4576]], step: 2.6 }, { l: [[14599, 4568], [14593, 4558], [14593, 4548]], step: 2.6 }, { l: [[14574, 4556], [14573, 4563], [14556, 4567.5], [14550, 4572]], step: 2.6 },
    { l: [[14603, 4592], [14622, 4586], [14647, 4590]], step: 2.6, rows: 2 }, { l: [[14661, 4592.5], [14672, 4586], [14678, 4574]], step: 2.6, rows: 2 }, { l: [[14645, 4556], [14640, 4553], [14628, 4560], [14612, 4568], [14606, 4574]], side: -1, step: 2.6 }, { l: [[14661, 4565], [14661, 4550]], side: -1, step: 2.6 },
    { l: [[14505, 4627], [14490, 4651]], side: -1, step: 2.8 }, { l: [[14496, 4657], [14514, 4650], [14528, 4648]], step: 2.8 }, { l: [[14586.5, 4534], [14591, 4535], [14601, 4534]], step: 2.6, c: 0xf8f6f0 }, { l: [[14622, 4519], [14623.5, 4538]], side: -1, step: 2.6 },
    { l: [[14704, 4513], [14714, 4501]], side: 1, step: 2.6 },
  ],
  fields: [
    { p: [[14643, 4418], [14650, 4429], [14664, 4419], [14656, 4409]], u: ALONG, dx: 3.4, dy: 3.6, kind: "thatch", c: 0x97785a },
    { p: [[14660, 4431], [14669, 4444], [14682, 4434], [14673, 4423]], u: ALONG, dx: 3.4, dy: 3.6, kind: "thatch", c: 0x97785a },
    { p: [[14678, 4443], [14686, 4455], [14697, 4446], [14689, 4436]], u: ALONG, dx: 3.4, dy: 3.6, kind: "thatch", c: 0x97785a },
    { p: [[14736, 4491], [14745, 4501], [14762, 4490], [14752, 4480]], u: ALONG, dx: 3.6, dy: 3.8, kind: "thatch", c: 0x8a6c54 },
    { p: [[14721, 4478], [14730, 4488], [14741, 4480], [14733, 4470]], u: ALONG, dx: 4.4, dy: 4.4, c: 0x4f8a78 },
  ],
  piers: [{ p: PIER_WALK }, { p: PIER_DECK, rail: true }, { p: rect([14766, 4352.5], ALONG, 12, 5) }],
  lamps: [WALK, ROAD.slice(0, 8), DRIVE, [[14556, 4600], [14575, 4604], [14600, 4598], [14640, 4598], [14676, 4592]], [[14697, 4650], [14706, 4668], [14721, 4664], [14740, 4650], [14760, 4636]]],
  palmRows: [
    WALK.slice(1, 7).map(([x, y]): P => [x - 4.5, y - 3]), WALK.slice(1, 7).map(([x, y]): P => [x + 4.5, y + 3]),
    [[14551, 4594], [14570, 4596]], [[14606, 4596], [14645, 4594]], [[14680, 4586], [14682, 4566]], [[14547, 4570], [14562, 4562], [14570, 4545]], [[14604, 4562], [14625, 4553], [14640, 4540]],
    [[14483, 4655], [14500, 4628]], [[14516, 4655], [14532, 4646]], [[14520, 4772], [14514, 4757]], [[14548, 4770], [14546, 4752]], [[14384, 4800], [14450, 4813], [14520, 4830]],
  ],
  tree: (x, y, r, k) => (x > 14686 && y > 4644 && y < 4700 ? (k < 0.4 ? "palm" : null) : y < 4500 ? (k < 0.7 ? "palm" : "leaf") : y > 4740 ? (k < 0.3 ? "palm" : k < 0.65 ? "pine" : "leaf") : k < 0.4 && r < 3.4 ? "palm" : k < 0.62 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    // the front: drive up to the door, the turning circle round its glass fountain, forecourt and car parks
    paint(ccw([[14380, 4746], [14440, 4752], [14500, 4790], [14520, 4815], [14470, 4806], [14380, 4787]]), C.KORDON); paint(ccw([[14390, 4683], [14405, 4683], [14404, 4746], [14382, 4744]]), C.KORDON);
    way(DRIVE, 9, C.TARMAC); paint(arc([14531.5, 4761.5], 20, 0, 350, 32), C.KORDON); ring(arc([14531.5, 4761.5], 15, 0, 350, 32), 6, C.TARMAC); ring(arc([14531.5, 4761.5], 10.4, 0, 350, 30), 1.4, C.BEDS);
    way([[14520, 4772], [14470, 4772], [14440, 4768], [14392, 4762]], 6, C.TARMAC); way([[14526, 4780], [14505, 4796], [14450, 4790], [14394, 4783]], 5, C.TARMAC);
    way(ROAD, 7.5, C.KORDON);
    // paving round the pools and the walk down to the sea
    paint(ccw([[14546, 4598], [14546, 4562], [14570, 4538], [14600, 4542], [14612, 4558], [14640, 4535], [14662, 4538], [14682, 4556], [14682, 4590], [14666, 4600], [14600, 4599], [14568, 4598]]), C.KORDON);
    paint(ccw([[14486, 4622], [14512, 4622], [14534, 4644], [14528, 4658], [14494, 4664], [14482, 4652]]), C.KORDON);
    paint(ccw([[14578, 4516], [14590, 4540], [14622, 4544], [14628, 4515], [14610, 4508], [14590, 4513]]), C.KORDON); ring(ROUND, 3, C.OCHRE);
    way(WALK, 6.5, C.KORDON); way([[14544, 4668], [14533, 4655], [14530, 4640], [14540, 4628], [14556, 4618]], 3.4, C.KORDON); way([[14556, 4600], [14580, 4605], [14600, 4599], [14660, 4600], [14678, 4592]], 4, C.KORDON);
    way([[14606, 4560], [14592, 4540], [14586, 4516], [14600, 4506]], 3, C.KORDON);
    paint(ccw([[14614, 4474], [14624, 4482], [14643, 4458], [14633, 4449]]), C.KORDON); way([[14625, 4482], [14640, 4496], [14651, 4501]], 2.6, C.KORDON);
    // red paving round the slides, the deck beside their pool
    paint(ccw([[14668, 4556], [14690, 4567], [14697, 4562], [14736, 4522], [14721, 4509], [14704, 4524], [14690, 4520], [14672, 4540]]), C.TERRACE); paint(ccw([[14695, 4518], [14703, 4524], [14715, 4510], [14707, 4503]]), C.PLAZA);
    // the little lawns under the terraces and along the north-east side
    paint(ccw([[14566, 4658], [14556, 4650], [14584, 4610], [14598, 4603], [14596, 4612], [14586, 4622]]), C.LAWN); paint(ccw([[14584, 4748], [14606, 4722], [14596, 4712], [14582, 4724]]), C.LAWN);
    // the water park: pale paving, the river among rocks and green
    paint(ccw([[14696, 4588], [14718, 4550], [14748, 4542], [14776, 4553], [14816, 4584], [14816, 4606], [14794, 4640], [14756, 4668], [14740, 4666], [14722, 4640], [14690, 4628]]), C.KORDON);
    ring(RIVER.slice(2, 20), 9, C.LAWN); way(RIVER, 6.4, C.RIM); way(RIVER, 4.6, C.WATER);
    way([[14745, 4647], [14766, 4640], [14790, 4644]], 3.4, C.KORDON); way([[14797, 4570], [14806, 4572], [14816, 4578]], 4, C.KORDON);
    // the funfair's lawn, its round walk
    paint(ccw([[14684, 4674], [14696, 4642], [14720, 4658], [14748, 4664], [14750, 4690], [14731, 4705], [14706, 4691]]), C.LAWN);
    ring(arc([14720.5, 4678], 13, 0, 350, 28), 3.6, C.KORDON); way([[14707, 4674], [14698, 4660], [14686, 4650], [14682, 4638], [14686, 4628]], 3.4, C.KORDON); way([[14733, 4682], [14746, 4682], [14756, 4690]], 3, C.KORDON);
    // the beach: grey boardwalks, the sandy court of the umbrellas
    for (const l of [[[14641, 4416], [14668, 4453]], [[14659, 4408], [14671, 4423], [14687, 4448]], [[14676, 4427], [14690, 4410]], [[14684, 4463], [14698, 4452], [14713, 4427]], [[14731, 4467], [14743, 4450]], [[14645, 4418], [14697, 4453], [14728, 4472], [14764, 4492]], [[14752, 4508], [14766, 4490]], [[14766, 4494], [14777, 4502], [14845, 4550]], [[14809, 4561], [14826, 4574], [14845, 4551]]] as P[][]) way(l, 2.8, C.SLATE);
  },

  shapes(s) {
    const { add, prism, turn, box, rod, block, canopy, slats, board, heightAt, classAt, on, clear, tower, slide, coil, bend, plain, lounger, cabin, shade, parasol, palm, flags, crowd, plant, playground, boulder, fountain, person, coach, outline, dome } = s;
    const g = heightAt(14515, 4690), top = g + 28.8;
    /** A trough whose colour changes every few steps, through points [x, y, height]. */
    const striped = (p: [number, number, number][], colours: number[], w: number) => {
      const l = bend(p, 8), z0 = heightAt(l.at(-1)![0], l.at(-1)![1]);
      for (let i = 0; i + 1 < l.length; i++) {
        const [x0, y0, h0] = l[i], [x1, y1, h1] = l[i + 1], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.05 || !on([x0, y0])) continue;
        const u: P = [(x1 - x0) / d, (y1 - y0) / d], z = z0 + (h0 + h1) / 2, c = colours[Math.floor(i / 3) % colours.length];
        box((x0 + x1) / 2, (y0 + y1) / 2, u, d + 0.4, w, z, z + 0.4, plain(c)); for (const e of [-w / 2, w / 2]) box((x0 + x1) / 2 - u[1] * e, (y0 + y1) / 2 + u[0] * e, u, d + 0.4, 0.25, z + 0.3, z + 0.9, plain(c));
        if (i % 9 === 4 && h0 > 2) turn(x0, y0, [[heightAt(x0, y0), 0.22], [z0 + h0, 0.22]], 0xe6c23a);
      }
    };
    /** Dark tiled squares on a pool floor, on a grid, wherever it lies well inside the water. */
    const tiles = (p: P[], step: number) => {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      for (let x = Math.min(...xs) + 2; x < Math.max(...xs); x += step) for (let y = Math.min(...ys) + 2; y < Math.max(...ys); y += step)
        if (classAt(x, y) === C.WATER && [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].every(([a, b]) => inside(p, x + a, y + b))) { const z = heightAt(x, y); box(x, y, [1, 0], 1.8, 1.8, z - 0.2, z + 0.04, plain(0x2e6f9e)); box(x, y, [1, 0], 0.7, 0.7, z - 0.2, z + 0.07, plain(0x8fd0e6)); }
    };
    // ---- the building: arcades at the foot, nine floors of pale yellow, a white balcony slab round every floor, gold uprights
    const body = offset(ccw(WING), 0.8), brim = offset(ccw(WING), 1.9);
    prism(body, g - 2, g + 6.4, { wall: Wall.ARCHES, wc: CREAM, rc: CREAM, floor: 6.4, bright: true }); prism(body, g + 6.4, top, { wall: Wall.PALACE, wc: CREAM, rc: CREAM, floor: 3.2, bright: true });
    for (let f = 2; f <= 8; f++) prism(brim, g + f * 3.2 - 0.25, g + f * 3.2 + 0.25, plain(TRIM, TRIM, { bright: true }));
    walk(SOUTH, 7.2, 4, (x, y, dx, dy) => { const q: P = [x + dy * 1.7, y - dx * 1.7]; box(...q, [dx, dy], 1, 0.7, g + 6.4, top, plain(GOLD, GOLD, { bright: true })); box(...q, [dx, dy], 1.6, 1, top - 2.6, top, plain(TRIM, TRIM, { bright: true })); });
    // the green roof: a white cornice, the mansard with its little windows, a paler ridge along the middle
    prism(offset(ccw(WING), 2.2), top, top + 0.6, plain(TRIM)); prism(offset(ccw(WING), 1.2), top + 0.6, top + 3.2, plain(GREEN, GREEN));
    for (const q of thick(SPINE, 8, false)) prism(ccw(q), top + 3.2, top + 4.4, plain(RIDGE, RIDGE));
    walk(SOUTH, 5, 2.5, (x, y, dx, dy) => { const q: P = [x + dy * 0.6, y - dx * 0.6]; box(...q, [dx, dy], 1.6, 1.4, top + 0.6, top + 2.6, { roof: Roof.HIP, slope: 0.7, wc: TRIM, rc: GREEN }); box(q[0] + dy * 0.72, q[1] - dx * 0.72, [dx, dy], 0.9, 0.1, top + 1, top + 2, plain(0x45606e)); });
    // ---- the east end: every floor lower runs further out towards the sea in a round terrace
    { const d: P = [0.6, -0.8], n: P = [0.8, 0.6], at = (a: number, b: number): P => [14599 + d[0] * a + n[0] * b, 4667 + d[1] * a + n[1] * b];
      for (let f = 0; f < 9; f++) { const out = (8 - f) * 3.7, r = 14 + (8 - f) * 0.2, p = ccw([at(-7, -r), ...arc(at(out, 0), r, -143, 37, 18), at(-7, r)]), z = g + f * 3.2;
        prism(p, f ? z + 0.2 : g - 2, z + 2.7, { wall: f ? Wall.GLASS : Wall.ARCHES, wc: f ? 0xe9e4d4 : CREAM, rc: 0xe6dfcc, floor: 3.2 }); prism(offset(p, 0.9), z + 2.7, z + 3.4, plain(TRIM, TRIM, { bright: true }));
        if (f < 8) for (let a = -110; a <= 10; a += 30) { const r2 = (a * Math.PI) / 180, c = at(out, 0), q: P = [c[0] + Math.cos(r2) * (r - 1.6), c[1] + Math.sin(r2) * (r - 1.6)]; box(...q, [-Math.sin(r2), Math.cos(r2)], 1.4, 1.4, z + 3.4, z + 4, plain(0xb99a74, 0xf8f6f0)); } }
      prism(ccw(arc(at(0, 0), 14.4, -143, 37, 18).concat([at(-7, 14.4), at(-7, -14.4)])), top + 0.6, top + 3, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.3, wc: GREEN, rc: GREEN }); }
    // the dark green base under the east end, with the rooms that open on the long pool under green arched awnings
    block(ccw([[14599, 4629], [14609, 4637], [14640, 4646], [14657, 4624], [14646, 4617], [14632, 4613.5], [14616, 4616]]), 4.6, CREAM, 0x57806c, { wall: Wall.ARCHES, floor: 4.6 });
    walk([[14572, 4664], [14585, 4647], [14598, 4628], [14606, 4620], [14614, 4615.5], [14628, 4613.5], [14644, 4616], [14656, 4620]], 4.6, 2, (x, y, dx, dy) => { if (!on([x, y])) return; const q: P = [x - dy * 1.2, y + dx * 1.2], z = heightAt(...q); box(...q, [-dy, dx], 3, 3.4, z + 2.4, z + 2.8, { roof: Roof.VAULT, slope: 0.6, wc: 0x2f6650, rc: 0x2f6650 }); lounger([x + dy * 0.4, y - dx * 0.4], [dy, -dx]); });
    // ---- the four spires of the front: a shaft with a tall dark arch, a needle of pale scales
    for (const [x, y] of SPIRES) {
      turn(x, y, [[g - 1, 5.4], [top + 8, 5.4]], CREAM, Tex.STONE); box(x, y - 5.3, [1, 0], 3, 0.6, g + 8, top + 4, plain(0x33454f)); turn(x, y - 5.3, [[top + 4, 1.5], [top + 6.4, 0.2]], 0x33454f);
      for (const e of [-1.8, 1.8]) box(x + e, y - 5.4, [1, 0], 0.45, 0.45, g + 8, top + 5.5, plain(GOLD));
      turn(x, y, [[top + 8, 6.4], [top + 9, 6.4]], TRIM); for (const [a, b] of [[-4.4, -4.4], [4.4, -4.4], [-4.4, 4.4], [4.4, 4.4]]) turn(x + a, y + b, [[top + 6, 1.1], [top + 11, 1.1], [top + 15, 0.1]], SPIRE);
      turn(x, y, [[top + 9, 5], [top + 13, 4.3], [top + 19, 3], [top + 25, 1.7], [top + 30, 0.7], [top + 32, 0.3]], SPIRE);
      for (let k = 0; k < 7; k++) turn(x, y, [[top + 10.6 + k * 2.9, 4.95 - k * 0.66], [top + 11.3 + k * 2.9, 4.55 - k * 0.66]], 0x8ea496);
      turn(x, y, [[top + 32, 0.7], [top + 33, 0.6], [top + 35.5, 0.08]], GOLD);
    }
    // ---- the glass front between them, the great golden dome with its black arch over the lobby
    { const x = 14526.5, y = 4702;
      prism(rect([x, 4715], [1, 0], 17, 8), g - 1, top + 8, { wall: Wall.CURTAIN, wc: 0x2f5866, rc: GOLD }); box(x, 4715, [1, 0], 14, 8, top + 8, top + 11, { roof: Roof.VAULT, slope: 0.7, wc: 0x2b3f48, rc: 0x2b3f48 });
      turn(x, y, [[top, 13.4], [top + 4.6, 13.4]], CREAM, Tex.STONE); turn(x, y, [[top + 4.6, 14], [top + 5.4, 14]], TRIM);
      dome(x, y, top + 5.4, 12, GOLD); for (const [z, r] of [[9.2, 12.3], [11.8, 11], [14.2, 9]]) turn(x, y, [[top + z, r], [top + z + 0.5, r - 0.3]], 0xb8913a);
      for (let t = -12; t <= 12; t += 1.5) { const z = top + 9.8 + Math.sqrt(Math.max(0, 1 - (t / 12.4) ** 2)) * 11.4; box(x, y + t, [0, 1], 1.7, 4.4, z - 2.4, z, plain(0x27343c, 0x27343c)); box(x, y + t, [0, 1], 1.1, 1.8, z, z + 0.3, plain(0x6f98a8)); }
      // the small golden half dome over the door
      turn(x, 4729, [[g, 7.4], [g + 9, 7.4]], CREAM, Tex.STONE); dome(x, 4729, g + 9, 7, GOLD); box(x, 4729, [0, 1], 14, 2.2, g + 13, g + 15.6, { roof: Roof.VAULT, slope: 0.7, wc: 0x27343c, rc: 0x27343c }); }
    // ---- the glass dome on the west bend, its terrace of tables
    { const p = ccw([[14470, 4679], [14495, 4677], [14499, 4688], [14492, 4696], [14482.7, 4705.5], [14473, 4706], [14468, 4695]]); block(p, 6.6, CREAM, 0xe9e2d0, { wall: Wall.ARCHES, floor: 6.6 });
      const z = heightAt(14482, 4692) + 6.6; turn(14482, 4692, [[z, 8], [z + 1.2, 8]], TRIM); dome(14482, 4692, z + 1.2, 7.2, 0xe2c36a); for (const [h, r] of [[3.4, 7.4], [5.4, 6.2]]) turn(14482, 4692, [[z + h, r], [z + h + 0.35, r - 0.2]], 0xb8913a);
      for (let a = 190; a <= 350; a += 16) { const q: P = [14482 + Math.cos((a * Math.PI) / 180) * 11.6, 4692 + Math.sin((a * Math.PI) / 180) * 11.6]; turn(...q, [[z, 0.7], [z + 0.9, 0.7]], 0x6d5a48); box(q[0] + 1.3, q[1], [1, 0], 0.6, 0.6, z, z + 0.6, plain(0x7a4a34)); } }
    // the low halls at its foot under green roofs, the white awnings of the terrace restaurant
    for (const p of [[[14420, 4681], [14425.5, 4688], [14468, 4688], [14470, 4680], [14450, 4673.6], [14435, 4676]], [[14404, 4715], [14411, 4711], [14419, 4694], [14414, 4688], [14405.5, 4699]], [[14543.6, 4675.5], [14560, 4689], [14566, 4687], [14577, 4671], [14567, 4666], [14557, 4666]]] as P[][]) { const z = block(ccw(p), 5, CREAM, 0x5f8a7c, { wall: Wall.GLASS }); prism(offset(ccw(p), 0.6), z + 5, z + 5.5, plain(TRIM, 0x6fa08e)); prism(offset(ccw(p), -1), z + 5.5, z + 5.7, plain(0x5f8a7c, 0x5f8a7c)); plant(offset(ccw(p), -1), z + 5.7, 3, 3290); }
    { let k = 0; walk([[14493, 4678], [14501, 4670.5], [14510, 4666.5], [14521, 4665.5], [14532, 4667.5], [14542, 4672], [14548, 4677]], 2.7, 1.2, (x, y, dx, dy) => { const z = heightAt(x, y), c = k++ % 2 ? TRIM : 0xeadfc4; box(x, y, [-dy, dx], 7, 2.7, z + 4.2, z + 4.7, { roof: Roof.VAULT, slope: 0.2, wc: c, rc: c }); for (const e of [-3.2, 3.2]) rod([x - dy * e, y + dx * e], z, [x - dy * e, y + dx * e], z + 4.3, 0.12, 0xd9d3c6); }); }
    // ---- north of the wing: the round ballroom with its dark roof and ring of glass, the roof terraces, the porch of the front door
    { const c: P = [14444, 4721], p = ccw([...arc(c, 30, 65, 245, 24), [14440, 4700], [14466, 4715], [14466, 4744]]), z = block(p, 9, CREAM, 0x747b80, { wall: Wall.PALACE, floor: 4.5 });
      prism(offset(p, 0.6), z + 9, z + 9.7, plain(TRIM)); prism(offset(p, -1.4), z + 9.7, z + 10, plain(0x747b80, 0x747b80)); turn(14443.6, 4724, [[z + 10, 5.4], [z + 10.8, 5.4]], 0x4a5258); turn(14443.6, 4724, [[z + 10.8, 3.8], [z + 11.6, 3], [z + 12, 0.4]], 0x9fc0cc);
      for (const l of [[[14418, 4712], [14424, 4724], [14420, 4736], [14432, 4742]], [[14432, 4736], [14446, 4742], [14456, 4734], [14466, 4738]], [[14426, 4708], [14438, 4712], [14452, 4708], [14462, 4722]]] as P[][]) walk(l, 1.6, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 1.7, 1.2, z + 10, z + 10.2, plain(0x3f454b))); }
    for (const [p, h] of [[[[14466, 4716], [14466, 4744], [14480, 4757], [14489, 4757], [14486, 4750], [14503, 4757], [14513, 4741], [14503, 4735], [14516, 4727], [14514, 4712], [14490, 4712]], 7], [[[14536, 4728], [14537, 4737], [14556, 4755], [14567, 4752], [14583, 4735], [14586, 4718], [14570, 4712], [14540, 4712]], 9]] as [P[], number][]) {
      const q = ccw(p), z = block(q, h, CREAM, 0xe4dbc6, { wall: Wall.PALACE, floor: 3.4 }); prism(offset(q, 0.5), z + h, z + h + 0.6, plain(TRIM)); prism(offset(q, -1.2), z + h + 0.6, z + h + 0.8, plain(0xe4dbc6, 0xd9cfb8)); }
    prism(ccw(curve([[14492, 4747], [14500, 4752], [14502, 4745], [14496, 4740], [14500, 4734], [14492, 4736]], 4)), g + 7.8, g + 8.2, plain(0x6f9a5c, 0x7fae64));
    block(ccw([[14540, 4730], [14556, 4747], [14574, 4730], [14567, 4718], [14548, 4718]]), 11.6, CREAM, 0x8d9296, { wall: Wall.PALACE }, -8);
    { const p = rect([14530, 4749.5], [1, 0], 14, 13), z = heightAt(14530, 4749.5); for (const q of p) rod(q, z, q, z + 6, 0.5, TRIM); prism(p, z + 6, z + 7, plain(TRIM, 0xf4efe0));
      // the glass roof over the fountain in the middle of the turning circle
      const c: P = [14531.5, 4761.5], zc = heightAt(...c); turn(...c, [[zc, 9.4], [zc + 1, 9.4]], 0xd9cfb8); turn(...c, [[zc + 1, 8.6], [zc + 1.4, 8.6]], 0x8fb4bc);
      for (let e = -6; e <= 6; e += 3) { const w = Math.sqrt(73 - e * e); box(c[0] + e, c[1], [0, 1], w * 2, 0.35, zc + 1.4, zc + 1.7, plain(TRIM)); box(c[0], c[1] + e, [1, 0], w * 2, 0.35, zc + 1.4, zc + 1.7, plain(TRIM)); }
      fountain([14531.5, 4773.5], 2.6); }
    // the gate on the road with the hotel's name, flags, the coaches and shuttles, long white car shelters, plant boxes
    { const z = heightAt(14535, 4788); for (const x of [14526, 14544]) box(x, 4788, [1, 0], 2, 2.6, z - 0.5, z + 5.6, { wall: Wall.PLAIN, wc: CREAM, rc: TRIM }); box(14535, 4788, [1, 0], 22, 5, z + 5.6, z + 6.6, { roof: Roof.VAULT, slope: 0.35, wc: TRIM, rc: TRIM }); board(14535, 4785.4, z + 3.8, "DELPHIN IMPERIAL", 2, 0x8a6a2a, TRIM); }
    flags([[14515, 4774], [14515, 4787]], 6);
    for (const [a, b, w] of [[[14446, 4791], [14520, 4809], 5], [[14476, 4780], [14497, 4787], 5.4]] as [P, P, number][]) { const u = unit(a, b); canopy(rect([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u, Math.hypot(b[0] - a[0], b[1] - a[1]), w), 3.2, a[0] < 14450 ? 0xf4f1ea : 0x6f9a80); }
    canopy(rect([14510, 4780], [0.97, 0.24], 28, 5), 3.2, 0x5f8a7c); for (const [x, y] of [[14500, 4799], [14505, 4800.4], [14510, 4801.8]]) coach(x, y, [0.24, -0.97], 6.4, 0xf4f5f3); coach(14557, 4792, [0.47, -0.88], 12, 0xf4f5f3);
    for (const [x, y] of [[14461, 4756], [14466, 4757], [14471, 4756]]) box(x, y, [1, 0], 3.6, 3, heightAt(x, y), heightAt(x, y) + 2.4, plain(0xb9bec1, 0xe9ebea)); plant(ccw([[14468, 4725], [14470, 4745], [14495, 4745], [14495, 4722]]), g + 7.8, 8, 3201);
    // ---- the lake pools and the long pool: tiled squares, the lap lanes, the straight walk between them
    for (const p of [LEFT_LAKE, RIGHT_LAKE]) tiles(p, 5.6); tiles(TRIANGLE, 5.2);
    for (let k = 0; k < 6; k++) { const x = 14650.5 + k * 2.4, z = heightAt(x, 4578); box(x + 1.2, 4578.5, unit([x, 4589], [x + 2.6, 4568]), 20, 0.55, z - 0.2, z + 0.05, plain(0x23537a)); }
    for (const q of thick(LAGOON, 9.6, false)) if (on(q[0])) { const z = heightAt(...q[0]); prism(ccw(q), z - 0.4, z + 0.08, plain(0xd8d0bc, 0xe9e2cc)); }
    for (const q of thick(LAGOON, 7.6, false)) if (on(q[0])) { const z = heightAt(...q[0]); prism(ccw(q), z - 0.4, z + 0.16, plain(0x48b8d8, 0x56c4e2)); }
    walk(LAGOON, 5.2, 2.6, (x, y, dx, dy) => { if (!on([x, y])) return; const z = heightAt(x, y); box(x, y, [dx, dy], 1.7, 1.7, z - 0.2, z + 0.2, plain(0x2e6f9e)); box(x, y, [dx, dy], 0.7, 0.7, z - 0.2, z + 0.23, plain(0x8fd0e6)); });
    walk(LAGOON, 9, 4, (x, y, dx, dy) => { const q: P = [x + dy * 7.4, y - dx * 7.4]; if (!on(q) || !clear(...q, 0.6)) return; const z = heightAt(...q); box(...q, [dx, dy], 0.8, 0.8, z, z + 1, plain(TRIM)); turn(...q, [[z + 1, 0.35], [z + 1.7, 0.45], [z + 2.3, 0.1]], GOLD);
      turn(q[0] + dx * 3, q[1] + dy * 3, [[z + 0.5, 0.3], [z + 1.2, 1], [z + 2.1, 0.8], [z + 2.4, 0.1]], 0x8a5a38, Tex.STONE); });
    // the round aqua bar under its flat green roof, the square one beside it
    { const p = ccw([[14508.8, 4614], [14532, 4629.4], [14550.6, 4600.6], [14538, 4588], [14528, 4588]]), z = block(p, 4.8, CREAM, 0x66877a, { wall: Wall.GLASS }); prism(offset(p, 1), z + 4.8, z + 5.2, plain(0x6d8d80, 0x66877a)); prism(offset(p, -5), z + 5.2, z + 5.9, plain(0x819a8e, 0x74908a));
      block(ccw([[14544, 4589], [14550, 4596.5], [14559.5, 4589], [14553, 4580.6]]), 4, 0xd9cdb8, 0x66877a, { wall: Wall.PIERS, roof: Roof.HIP, slope: 0.25 }); box(14522, 4607, [0.6, -0.8], 8, 3, z + 5.2, z + 6, plain(0x8a4a34, 0xa9613f)); plant(offset(p, -5), z + 5.9, 5, 3291); }
    for (const q of [[14556, 4594.5], [14602.5, 4596], [14612, 4595], [14660, 4596.5], [14596, 4548], [14570, 4548]] as P[]) cabin(q, SEAWARD, 3.6, 0x9a7a56, false);
    for (let k = 0; k < 9; k++) shade([14607 + k * 7, 4598.5 - (k % 2)], SEAWARD, "cabana", 0xf8f6f0, 3210 + k);
    // ---- the children's pools: white flumes into the round one, a pirate ship aground in the other
    { tower([14580, 4513.5], [0.87, 0.5], 3.6, 4, 0xf4f1ea, 0xe9e4da); slide([[14582, 4515, 4], [14586, 4519, 2.4], [14592, 4524, 0.3]], 0xf4f1ea, 2.4); slide([[14581, 4516, 4], [14583, 4522, 2.6], [14590, 4528, 0.3]], 0xf4f1ea, 1.3); slide([[14579, 4515, 4], ...coil([14574, 4517], 3, 0, 1.2, 3.4, 1), [14581, 4522, 0.5], [14590, 4527, 0.3]], 0xf4f1ea, 1.1, true);
      turn(14596.5, 4512, [[heightAt(14596.5, 4512), 2], [heightAt(14596.5, 4512) + 3.4, 1.8], [heightAt(14596.5, 4512) + 4, 2.3]], CREAM, Tex.STONE);
      const q: P = [14614.6, 4527], u: P = [0.16, -0.99], z = heightAt(...q), brown = 0x8a5a36; box(...q, u, 9, 3.4, z, z + 1.4, plain(brown, 0xb98a5c)); turn(q[0] + u[0] * 4.6, q[1] + u[1] * 4.6, [[z, 1.7], [z + 1.4, 1.5], [z + 1.5, 0.1]], brown); box(q[0] - u[0] * 3.4, q[1] - u[1] * 3.4, u, 2.4, 3, z + 1.4, z + 2.8, plain(brown, 0xb98a5c));
      for (const [t, h] of [[1.6, 7], [-1.6, 6]]) { const m: P = [q[0] + u[0] * t, q[1] + u[1] * t]; rod(m, z + 1.4, m, z + h, 0.18, 0x5a3c2a); box(...m, [1, 0], 3, 0.15, z + h - 3, z + h - 0.6, plain(0xf4f1ea, 0xe9e2d4)); box(m[0] + 0.5, m[1], [1, 0], 1, 0.1, z + h - 0.4, z + h + 0.2, plain(0xd23b2e)); } }
    // ---- the Lyra bar: dark roofs, a white pergola along the pools, a hall under a pale vault
    { const p = ccw([[14651.2, 4523], [14671.3, 4538.6], [14668.9, 4542.2], [14677.8, 4549.1], [14711.6, 4504.8], [14682.4, 4481.9]]), z = block(p, 4.6, CREAM, SLATE, { wall: Wall.GLASS, floor: 4.6 }); prism(offset(p, 0.5), z + 4.6, z + 5, plain(SLATE, 0x6d6b66));
      slats(ccw([[14653, 4523], [14662, 4530], [14688, 4496], [14679, 4489]]), 6.4, 0xf4f1ea, 1.2);
      box(14690, 4505, [0.61, -0.79], 20, 13, z + 5, z + 6, { wall: Wall.GLASS, wc: TRIM }); box(14690, 4505, [0.61, -0.79], 20.6, 13.6, z + 6, z + 6.5, { roof: Roof.VAULT, slope: 0.45, wc: 0xf4f1ea, rc: 0x8d9296 });
      for (const [x, y, l, w] of [[14675, 4537, 11, 6], [14699.5, 4505, 14, 5]]) box(x, y, [0.61, -0.79], l, w, z + 5, z + 5.6, plain(0xd9d0ba, 0xe9e2cc));
      box(14674, 4512, [0.61, -0.79], 10, 8, z + 5, z + 7.4, { wall: Wall.PIERS, wc: CREAM, roof: Roof.HIP, slope: 0.3, rc: 0x66655f }); plant(ccw([[14672, 4520], [14682, 4534], [14690, 4522], [14680, 4512]]), z + 5, 5, 3202); }
    for (let k = 0; k < 6; k++) { lounger([14699 + k * 2.2, 4518 - k * 2.8], [0.79, 0.61]); if (k % 2) parasol([14697.6 + k * 2.2, 4518.6 - k * 2.8], 0xf8f6f0); }
    // ---- the slide hill beside it: a white tower, racing lanes, coils in yellow and in orange and blue stripes
    { const q: P = [14694, 4560.5], z = heightAt(...q), legs = rect(q, [0.6, -0.8], 6, 7); for (const l of legs) rod(l, z, l, z + 10.6, 0.35, 0xe9ebea);
      for (const h of [5.5, 9.6]) prism(ccw(legs), z + h, z + h + 0.45, plain(0xb9c1c5, 0xd9dcdb)); canopy(rect([14692.5, 4563], [0.6, -0.8], 4.4, 6), 13, TRIM, { roof: Roof.TENT, slope: 0.5 });
      for (const [e, c] of [[0, 0xf4f1ea], [1.3, 0x3f9fd0], [2.6, 0xf4f1ea], [3.9, 0x4fb08a]]) slide([[14693.5 + e * 0.8, 4559 + e * 0.6, 10], [14700 + e * 0.8, 4550 + e * 0.6, 6], [14704 + e * 0.8, 4545 + e * 0.6, 5], [14714 + e * 0.8, 4531 + e * 0.6, 0.4]], c, 1.3);
      slide([[14691, 4559, 10], [14689.5, 4555, 8.6], ...coil([14697.5, 4542.5], 3.2, 140, 1.3, 7.6, 3.6), ...coil([14704, 4530.5], 3.2, 110, 1.2, 3, 0.8), [14710, 4526, 0.4]], 0xf2d23a, 1.6, true);
      striped([[14691, 4562, 10], ...coil([14684, 4558], 3.4, 30, 1.2, 9, 6), ...coil([14688, 4549], 3.3, 90, -1.1, 5.4, 3), ...coil([14690.5, 4538.5], 3.2, 100, 1.1, 2.6, 1), [14699, 4534, 0.7], [14710, 4523, 0.4]], [0xf4f1ea, 0xe9782f], 1.6);
      striped([[14695, 4564, 10], ...coil([14693, 4570], 3.4, -90, 1.2, 9, 6), ...coil([14702, 4562], 3.4, 130, -1.2, 5.6, 3.4), ...coil([14706.5, 4550], 3.2, 100, -1.1, 3, 1.2), [14715, 4537, 0.6], [14719, 4527, 0.4]], [0xf4f1ea, 0x2f7fc0], 1.6); }
    // ---- Aqua Serenity: the tall tower under its green dome, six racing lanes, great coils in orange, purple and pink, the loop, the bowl
    { const q: P = [14732, 4567], z = heightAt(...q), u: P = [0.73, 0.68], legs = rect(q, u, 9, 9), YELLOW = 0xe6c23a;
      for (const l of [...legs, ...rect(q, u, 3, 3)]) rod(l, z, l, z + 17, 0.45, YELLOW); for (const h of [8, 13.5, 17]) prism(ccw(rect(q, u, 10, 10)), z + h, z + h + 0.5, plain(0xc99a4a, 0xd9b45a));
      for (const l of legs) rod(l, z + 17, l, z + 20.4, 0.2, YELLOW); prism(ccw(rect(q, u, 9.6, 9.6)), z + 20.4, z + 20.8, plain(YELLOW)); turn(...q, [[z + 20.8, 4], [z + 22.6, 3.4], [z + 24, 1.6], [z + 24.6, 0.2]], 0x86c4a4, Tex.LEAD);
      const lane: P = [0.74, 0.67], side: P = [-lane[1], lane[0]];
      for (const [i, c] of [0xf4f1ea, 0xe9782f, 0x3fae5a, 0xf4f1ea, 0xe0568c, 0x3f9fd0].entries()) { const at = (a: number, h: number): [number, number, number] => [14736 + lane[0] * a + side[0] * (i * 1.5 - 2), 4576 + lane[1] * a + side[1] * (i * 1.5 - 2), h]; slide([at(0, 13.5), at(12, 9), at(22, 8), at(34, 4), at(44, 3), at(56, 0.4)], c, 1.35); }
      striped([[14730, 4564, 17], ...coil([14724, 4574], 6, 70, 2.3, 16, 5), [14728, 4584, 3], [14736, 4592, 0.6]], [0xe9782f, 0xe9782f, 0x8a4fc0], 2.2);
      striped([[14736, 4563, 17], ...coil([14746, 4560], 5.4, 160, -2, 15, 4), [14760, 4566, 2.4], [14778, 4586, 1], [14786, 4592, 0.4]], [0x8a4fc0, 0xe0568c], 2);
      striped([[14736, 4570, 13.5], [14746, 4572, 11.5], ...coil([14764, 4586], 5.6, 190, 1.4, 9.6, 4), [14776, 4594, 2], [14785, 4594, 0.4]], [0xe0568c, 0xc8372d], 2.2);
      striped([[14731, 4570, 13.5], [14740, 4582, 11], [14752, 4584, 9], [14758, 4594, 8], [14766, 4596, 6], ...coil([14779, 4588], 5, 140, -1.4, 5.4, 1.6), [14789, 4596, 0.4]], [0xf2a23a, 0x8a4fc0], 2);
      slide([[14729, 4563, 13.5], ...coil([14720, 4590], 6.4, 95, 1.6, 12, 2), [14730, 4596, 0.4]], 0x2e3a44, 2.4, true);
      for (let k = 0; k < 4; k++) { const r = 6.4 - k * 1.3, c = k % 2 ? 0xf4f1ea : 0xc9564a; striped([...coil([14727, 4578], r, 200 + k * 40, 0.8, 9 - k * 1.6, 8 - k * 1.6)], [c], 1.4); }
      slide([[14735, 4572, 8], [14744, 4586, 5], [14756, 4600, 3], [14766, 4611, 0.5]], 0x3fae5a, 2); slide([[14737, 4569, 8], [14747, 4580, 6], [14760, 4590, 3], [14772, 4606, 0.5]], 0xf2d23a, 1.8);
      for (const [x, y, h] of [[14744, 4594, 9], [14754, 4580, 12], [14770, 4594, 8], [14722, 4566, 14], [14750, 4568, 13], [14762, 4604, 6]]) turn(x, y, [[heightAt(x, y), 0.4], [heightAt(x, y) + h, 0.4]], YELLOW);
      // the loop: a great wheel of trough stood on edge, green and pink
      { const c: P = [14749, 4617], h = heightAt(...c) + 8.6; for (let k = 0; k < 26; k++) { const a = -1.57 + k * 0.23, b = a + 0.24, at = (t: number): [number, number, number] => [c[0] + 0.71 * Math.cos(t) * 7.6, c[1] - 0.71 * Math.cos(t) * 7.6, h + Math.sin(t) * 7.6]; add({ k: "limb", from: at(a), to: at(b), r0: 1.3, r1: 1.3, c: k % 4 < 2 ? 0x3fae5a : 0xe0568c, dark: true }); }
        for (const e of [-4.5, 4.5]) rod([c[0] + e * 0.71, c[1] - e * 0.71], heightAt(...c), c, h, 0.28, 0xcfd6da); }
      const b: P = [14741, 4601], zb = heightAt(...b); turn(...b, [[zb, 0.6], [zb + 4, 0.6]], YELLOW); turn(...b, [[zb + 4, 1], [zb + 5.6, 4.6], [zb + 6.4, 5]], 0xe9782f); turn(...b, [[zb + 6.4, 5.2], [zb + 6.8, 5.2]], 0xf4f1ea); turn(...b, [[zb + 6.8, 3.6], [zb + 6.5, 0.5]], 0xf2a23a);
      for (const q2 of [[14766, 4631], [14796, 4584], [14764, 4553]] as P[]) { const za = heightAt(...q2); box(...q2, [0.7, -0.7], 7, 3, za + 0.2, za + 0.8, plain(0xc99a6a, 0xd9b48a)); }
      for (let k = 0; k < 46; k++) { const a = RIVER[k % RIVER.length], r = hash(k, 3220); boulder(a[0] + (r - 0.5) * 2 + (k % 2 ? 4.4 : -4.4), a[1] + (hash(k, 3221) - 0.5) * 5, 0.8 + hash(k, 3222) * 0.9, 3230 + k, [0xc9a783, 0xb8926c, 0xd9bc98]); }
      for (let k = 0; k < 9; k++) { shade([14776 + k * 2.9, 4616 - k * 3.2 + 9], [-0.74, -0.67], "round", 0xf8f6f0, 3280 + k); lounger([14766 + k * 2.4, 4560 + k * 2.2], [-0.7, 0.71]); } }
    // ---- its halls: restaurant, stage hall, cafe roofs, the terrace of round tables
    { const z = block(outline(1360411492), 5.4, CREAM, 0x7d7f7c, { wall: Wall.GLASS }); slats(ccw([[14718, 4647], [14737, 4621], [14747, 4628], [14727, 4655]]), z + 6.6 - heightAt(14732, 4638), 0xb0a08c, 1);
      block(outline(1360411493), 4.8, CREAM, 0x8d9092, { wall: Wall.GLASS }); plant(outline(1360411493), heightAt(14764, 4656) + 4.8, 4, 3203);
      for (const id of [1360411495, 1360412793]) block(outline(id), 5.6, 0xe9e2d4, 0x85888c, { wall: Wall.PIERS, roof: Roof.VAULT, slope: 0.3 });
      block(outline(1360411496), 4, TRIM, 0x8d9092, { wall: Wall.GLASS }); }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const q: P = [14710 + i * 3.1 - j * 2.1, 4625 - i * 2.2 - j * 3]; if (q[0] > 14697 && q[1] > 4599) parasol(q, (i + j) % 6 ? 0x74706a : 0xf4f1ea, 1.15); }
    for (const [x, y] of [[14788, 4640], [14794, 4628], [14798, 4618]]) cabin([x, y], [-0.74, -0.67], 3.4, 0xc9704a, false);
    // ---- the funfair moved over from the hotel: carousels, a chair swing, bumper cars, the little train, the pirate swing
    { const carousel = (q: P, r: number, c: number) => { const z = heightAt(...q); turn(...q, [[z, r], [z + 0.6, r]], 0xd9cfb8); for (let a = 0; a < 6.2; a += 0.8) { const w: P = [q[0] + Math.cos(a) * r * 0.75, q[1] + Math.sin(a) * r * 0.75]; rod(w, z, w, z + 3.6, 0.1, GOLD); box(...w, [-Math.sin(a), Math.cos(a)], 1.3, 0.5, z + 1.1, z + 2, plain(a % 1.6 < 0.7 ? 0xf0c33c : 0x2f8fc0)); }
        turn(...q, [[z + 3.6, r * 1.1], [z + 4.2, r * 1.1]], TRIM); turn(...q, [[z + 4.2, r * 1.05], [z + 6, r * 0.45], [z + 7.2, 0.2], [z + 8, 0.1]], c); };
      carousel([14718, 4679.5], 4.2, 0xd9482f); carousel([14730.5, 4677], 3.2, 0x8a4fa8);
      { const q: P = [14727.5, 4696.5], z = heightAt(...q); turn(...q, [[z, 0.5], [z + 7, 0.4]], 0xf0c33c); turn(...q, [[z + 7, 3.6], [z + 7.6, 3.8], [z + 9, 0.3]], 0x8a4fa8); for (let a = 0; a < 6.2; a += 0.63) { const w: P = [q[0] + Math.cos(a) * 3.4, q[1] + Math.sin(a) * 3.4]; rod(w, z + 2.4, w, z + 7, 0.05, 0xd9dcdb); box(...w, [1, 0], 0.7, 0.7, z + 2, z + 2.6, plain(0xd9482f)); } }
      { const p = rect([14694.5, 4667.5], [0.6, 0.8], 15, 10), z = heightAt(14694.5, 4667.5); prism(ccw(p), z, z + 0.3, plain(0x5b6167, 0x8d9296)); for (let k = 0; k < 8; k++) box(14691.5 + (k % 3) * 2.4 + Math.floor(k / 3), 4663 + Math.floor(k / 3) * 3.4, [0.8, -0.6], 1.6, 1.1, z + 0.3, z + 1.1, plain([0xd9482f, 0x2f6fae, 0xf0c33c, 0x4f9a4f][k % 4])); canopy(ccw(p), 3.6, 0xc9d0d4, { roof: Roof.VAULT, slope: 0.25 }); }
      walk([...arc([14741.5, 4680], 2.6, 0, 180, 6), ...arc([14741.5, 4669], 2.6, 180, 360, 6), [14744.1, 4680]], 1.4, 0, (x, y, dx, dy, at) => { const z = heightAt(x, y); box(x, y, [dx, dy], 1.5, 0.5, z, z + 0.2, plain(0x5b6167)); if (at < 9) box(x, y, [dx, dy], 1.2, 1.1, z + 0.2, z + 1.4, plain([0xd9482f, 0xf0c33c, 0x2f8f9a][Math.floor(at / 1.4) % 3])); });
      { const q: P = [14700, 4650], z = heightAt(...q), u: P = [0.6, 0.8]; for (const e of [-3, 3]) for (const f of [-2, 2]) rod([q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], z, q, z + 6, 0.2, 0x2f6fae); box(...q, u, 6, 2, z + 1.2, z + 2.2, plain(0x8a5a36, 0xb98a5c)); for (const e of [-3.2, 3.2]) box(q[0] + u[0] * e, q[1] + u[1] * e, u, 1.2, 1.8, z + 1.6, z + 3, plain(0xd9482f)); for (const e of [-2, 2]) rod([q[0] + u[0] * e, q[1] + u[1] * e], z + 2.2, q, z + 6, 0.08, 0xd9dcdb); }
      for (const [k, q] of ([[14699, 4678], [14702.5, 4681], [14703, 4676], [14701, 4683]] as P[]).entries()) turn(...q, [[heightAt(...q), 0.3], [heightAt(...q) + 1.2, 1], [heightAt(...q) + 2, 0.3]], [0xd9482f, 0xf0c33c, 0x2f8fc0, 0x4f9a4f][k]);
      playground([14709, 4655], 6, 3204); canopy(rect([14740, 4691], [0.87, 0.5], 6, 5), 3.4, 0xf0c33c, { roof: Roof.TENT, slope: 0.45 }); }
    // ---- the low houses in the garden beside the tennis court, the little round kiosk, the sun deck of the small pool
    block(ccw([[14642, 4476], [14653, 4486.5], [14668.5, 4474], [14668, 4466], [14654, 4461], [14645, 4470]]), 4.6, CREAM, 0x6f6e69, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.18 }); block(ccw([[14642, 4477], [14650, 4485], [14657, 4478], [14649, 4470]]), 5.6, CREAM, 0x7a5a50, { wall: Wall.PIERS, roof: Roof.HIP, slope: 0.3 });
    block(rect([14648, 4492], [0.77, 0.64], 11, 8), 3.8, CREAM, 0x66686a, { wall: Wall.PIERS }); block(ccw([[14614, 4497], [14621, 4503], [14629, 4492], [14622, 4486]]), 3.6, CREAM, 0x6b6d6c, { wall: Wall.GLASS });
    { const z = heightAt(14625, 4483); turn(14625, 4483, [[z, 2.2], [z + 3.4, 2.2]], TRIM, Tex.STONE); turn(14625, 4483, [[z + 3.4, 2.6], [z + 3.8, 2.6], [z + 5.6, 0.2]], 0x6f9a80); }
    canopy(rect([14636.5, 4456], [0.6, -0.8], 4, 4), 3, TRIM, { roof: Roof.TENT, slope: 0.55 }); for (let k = 0; k < 6; k++) { lounger([14618.5 + k * 2.6, 4470 - k * 3.2], [0.79, 0.61]); if (k % 2) parasol([14617.5 + k * 2.6, 4471.5 - k * 3.2], 0xf8f6f0); }
    // ---- the garden between the pools and the beach: thatched pavilions under the trees
    for (const q of [[14646, 4434.5], [14652, 4442], [14661, 4450], [14668, 4456], [14676, 4463], [14722, 4496], [14731, 4502], [14740, 4506], [14646, 4502]] as P[]) cabin(q, SEAWARD, 3.8, 0x9a7a62);
    for (let k = 0; k < 5; k++) shade([14629 + k * 2.6, 4449 + k * 1.4 + (k % 2) * 3], SEAWARD, "round", 0xf8f6f0, 3240 + k); canopy(rect([14639.5, 4461], [0.6, -0.8], 4.4, 4.4), 3, TRIM, { roof: Roof.TENT, slope: 0.5 });
    // ---- the beach restaurant: a dark roof, slats, a row of cream awnings towards the sand
    { block(ccw([[14687, 4468], [14707, 4487.5], [14722.5, 4478], [14716, 4468], [14699, 4456]]), 4.2, CREAM, SLATE, { wall: Wall.GLASS }); slats(ccw([[14695, 4459], [14713, 4471], [14718, 4464], [14700, 4452]]), 4.8, 0xa9927c, 0.9);
      for (let k = 0; k < 6; k++) canopy(rect([14703.5 + k * 4.4, 4453 + k * 3.1], ALONG, 4.4, 5), 3.4, 0xf4ead2, { roof: Roof.VAULT, slope: 0.2 }, 0xb9a890); }
    // ---- the sails: long white cloths on posts, loungers under them and a row in the sun in front of every block
    for (const [a, b, n, l] of SAILS) for (let k = 0; k < n; k++) {
      const q: P = [a[0] + ((b[0] - a[0]) * k) / (n - 1), a[1] + ((b[1] - a[1]) * k) / (n - 1)]; canopy(rect(q, ALONG, l, 4.3), 2.6, 0xf7f4ec, { roof: Roof.VAULT, slope: 0.12 }, 0xb9a890);
      for (let t = -l / 2 + 1.2; t < l / 2; t += 2.3) { lounger([q[0] + ALONG[0] * t - SEAWARD[0] * 0.3, q[1] + ALONG[1] * t - SEAWARD[1] * 0.3], SEAWARD); if (k === n - 1) lounger([q[0] + ALONG[0] * t + SEAWARD[0] * 4.6, q[1] + ALONG[1] * t + SEAWARD[1] * 4.6], SEAWARD); }
    }
    // huts, pedal boats, catamarans, goals, the lifeguards' chairs
    for (const [x, y, l, w] of [[14769, 4488, 9, 8], [14777, 4496.5, 8, 7]]) block(rect([x, y], ALONG, l, w), 3, 0xc9a783, 0xa98c70, { wall: Wall.PIERS, roof: Roof.HIP, slope: 0.25 });
    for (const [x, y] of [[14778, 4490], [14781, 4491.5], [14784, 4493], [14780, 4475]]) box(x, y, SEAWARD, 2.6, 1.6, heightAt(x, y), heightAt(x, y) + 0.7, plain(0xf0c33c, 0xf4d24a));
    for (const [x, y] of [[14796, 4473], [14800, 4477], [14803, 4481], [14793, 4468]]) { const z = heightAt(x, y); for (const e of [-0.9, 0.9]) box(x + e * ALONG[0], y + e * ALONG[1], SEAWARD, 4.6, 0.5, z, z + 0.5, plain(0xf4f1ea, 0xd9dcdb)); box(x, y, SEAWARD, 1.8, 1.8, z + 0.5, z + 0.7, plain(0x2f6f9f, 0x4a5a68)); rod([x, y], z + 0.6, [x, y], z + 5.4, 0.08, 0xd9dcdb); }
    for (const q of [[14794, 4497], [14805, 4506], [14789, 4512]] as P[]) { const z = heightAt(...q); for (const e of [-3, 3]) { const w: P = [q[0] + ALONG[0] * e, q[1] + ALONG[1] * e]; rod(w, z, w, z + 2.4, 0.09, TRIM); } rod([q[0] - ALONG[0] * 3, q[1] - ALONG[1] * 3], z + 2.4, [q[0] + ALONG[0] * 3, q[1] + ALONG[1] * 3], z + 2.4, 0.08, TRIM); }
    for (const q of [[14666, 4392], [14745, 4447], [14832, 4545]] as P[]) { const z = heightAt(...q); for (const e of [-0.8, 0.8]) for (const f of [-0.8, 0.8]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.6, q[1] + f * 0.6], z + 2.6, 0.1, TRIM); box(...q, ALONG, 1.7, 1.7, z + 2.6, z + 2.9, plain(TRIM)); box(...q, ALONG, 2.2, 2.2, z + 4.3, z + 4.6, plain(0xd23b2e)); }
    // the long wooden hall behind the sand east of the funfair, the loungers stacked beside it
    { block(ccw([[14750, 4534.5], [14773.6, 4553.6], [14785, 4540], [14761.5, 4520.5]]), 4.4, 0xe9e2d4, 0x66676a, { wall: Wall.GLASS }); slats(ccw([[14761.5, 4520.5], [14785, 4540], [14790.5, 4533], [14767.5, 4514]]), 3.4, 0xc9b9a0, 1);
      for (let k = 0; k < 12; k++) box(14782 + k * 2.4, 4545 + k * 1.6 + (k % 2) * 2.2, [-0.56, 0.83], 4, 1.8, heightAt(14790, 4550), heightAt(14790, 4550) + 0.9 + (k % 3) * 0.4, plain(0xa98c70, 0xb99a7c)); block(rect([14808, 4566], ALONG, 7, 6), 3, TRIM, 0xf4f4f0); }
    // ---- the pier: walk and deck, the bar under its dark roof, white tents, ranks of loungers, lanterns and flags
    { const z = 0.9, deck = (out: number, along: number): P => [14738.9 + 0.59 * out + 0.82 * along, 4365.4 - 0.81 * out + 0.57 * along];
      const bar = deck(8, 19); box(...bar, ALONG, 9, 8, z, z + 3, { wall: Wall.GLASS, wc: TRIM, rc: 0x4f5a5e }); box(...bar, ALONG, 11, 10, z + 3, z + 3.3, { roof: Roof.HIP, slope: 0.4, wc: 0x4f5a5e, rc: 0x4f5a5e });
      for (const [a, b] of [[10, 6], [15, 9.5], [19, 13], [15, 24], [12, 28]]) { const q = deck(a, b), p = rect(q, ALONG, 4, 4); for (const w of p) rod(w, z, w, z + 2.6, 0.1, TRIM); prism(ccw(p), z + 2.6, z + 2.9, { roof: Roof.TENT, slope: 0.55, wc: 0xfaf9f6, rc: 0xfaf9f6 }); }
      for (let i = 0; i < 4; i++) { for (let j = 0; j < 5; j++) shade(deck(3 + i * 4.6, 31 + j * 1.6 - (j % 2) * 0.8), SEAWARD, j % 2 ? "bare" : "round", 0xf8f6f0, 3250 + i * 5 + j); for (let j = 0; j < 3; j++) shade(deck(22 + i * 1.8, 4 + j * 8 + i), SEAWARD, "round", 0xf8f6f0, 3270 + i * 3 + j); }
      for (let k = 0; k < 4; k++) lounger(deck(5 + k * 4.5, 3), SEAWARD);
      for (const [a, b] of [[0.5, 0.5], [28, 0.5], [28, 36], [0.5, 36]]) { const q = deck(a, b); rod(q, z, q, z + 8, 0.1, 0xd9dcdb); box(q[0] + 1.1, q[1], [1, 0], 2, 0.1, z + 6.4, z + 8, plain(0xd23b2e, 0xd23b2e, { airy: true })); }
      walk([[14718, 4423.5], [14752, 4378]], 8, 3, (x, y, dx, dy) => { for (const e of [-1.8, 1.8]) { rod([x - dy * e, y + dx * e], z, [x - dy * e, y + dx * e], z + 2.6, 0.08, 0x7a5a3c); turn(x - dy * e, y + dx * e, [[z + 2.6, 0.3], [z + 3.1, 0.2]], 0xf8e8b0); } });
      for (let k = 0; k < 16; k++) person(14746 + (k % 8) * 4, 4356 + Math.floor(k / 8) * 9 + (k % 8) * 2, 3260 + k); }
    for (const q of [[14690, 4551], [14748, 4636], [14797, 4570]] as P[]) if (clear(...q, 1)) palm(q, 9);
    crowd(ccw([[14546, 4598], [14680, 4600], [14680, 4588], [14560, 4590]]), 30, 3205); crowd(ccw([[14570, 4560], [14640, 4530], [14610, 4510]]), 18, 3206); crowd(ccw([[14700, 4600], [14760, 4650], [14790, 4610], [14730, 4560]]), 36, 3207); crowd(ccw([[14650, 4385], [14780, 4470], [14780, 4490], [14640, 4400]]), 34, 3208); crowd(ccw(WALK.slice(3, 7).concat(WALK.slice(3, 7).map(([x, y]): P => [x + 3, y + 2]).reverse())), 12, 3209);
  },
};
