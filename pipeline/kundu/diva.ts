// Delphin Diva Premiere: a cream palace under green mansards, two round towers in banded golden cones, the long wing running down to the sea
// beside the lake pool, the slide pool and two quiet pools, the red pergola walk, white sails on the beach and the square pier. Read off
// satellite images of 2026; looks from photographs of 2015 to 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xf2ead8, TRIM = 0xfaf7ef, ROOF = 0x608070, GOLD = 0xd2ac4e, BAND = 0xa98632, SEAWARD: P = [0.53, -0.848], ALONG: P = [0.83, 0.558], PIER_AXIS: P = [0.58, -0.815];
/** The two towers, the west one and the one where the long wing leaves the front. */
const TOWERS: P[] = [[14425.6, 4573], [14470, 4598.5]];
const FRONT: P[] = [[14420, 4594], [14437, 4573], [14470.5, 4592.7], [14458, 4618.6]], WING: P[] = [[14455, 4612], [14507, 4543], [14523, 4555], [14470, 4625]], CORNER: P[] = [[14402, 4585], [14412, 4555], [14437, 4565], [14426, 4594]];
const LAKE: P[] = [[14455.7, 4531.6], [14456.5, 4541.5], [14460.1, 4545.1], [14466.6, 4547.5], [14472.3, 4547.2], [14478, 4544.4], [14481.2, 4546], [14485.4, 4539.5], [14487.6, 4540.8], [14493, 4535.4], [14497.6, 4528.8], [14489.5, 4524.2], [14492.9, 4518.4], [14501.7, 4523.5], [14505.9, 4513.9], [14506.2, 4502.3], [14516, 4497], [14516.7, 4490.1], [14512, 4483.7], [14508, 4480.5], [14497.7, 4477], [14485.6, 4494.7], [14485.3, 4499.1], [14480, 4506], [14474, 4513], [14466, 4506], [14459.2, 4503.7], [14454.8, 4504], [14451.5, 4507.4], [14451.2, 4510.8], [14450.8, 4514.2], [14465.9, 4524.3], [14461.4, 4531.6], [14457.2, 4529.1]];
const SLIDE_POOL: P[] = [[14488.4, 4445.6], [14485.7, 4452.4], [14480.5, 4460.8], [14475.2, 4466.5], [14472.3, 4463.4], [14471.7, 4451.2], [14475.5, 4445], [14482, 4443.3]];
const QUIET: P[] = [[14482, 4420], [14490.6, 4426], [14504.8, 4407.5], [14496, 4401.5]], SECOND: P[] = [[14507, 4389.8], [14522, 4399], [14526, 4392.8], [14511, 4383.8]];
/** The pool the ground-floor rooms step into, along the west side. */
const LAGOON: P[] = [[14373.6, 4615.4], [14377.2, 4616.6], [14389.6, 4579.4], [14386.6, 4578]];
const KIDS: P[] = [[14567.1, 4496.9], [14565.4, 4500], [14560.4, 4505.1], [14560.3, 4508.5], [14565.3, 4512.9], [14572.2, 4507.5], [14569.1, 4500.8], [14570, 4496.9]], TODDLERS: P[] = [[14543.2, 4493.8], [14547.3, 4493.5], [14551.7, 4488.8], [14551, 4483.2], [14549.2, 4481.7], [14546.1, 4485.2], [14546.2, 4489.6]];
const PIER_DECK: P[] = [[14603.8, 4307.5], [14623.8, 4321.9], [14646, 4293], [14626, 4278.8]], PIER_WALK: P[] = [[14589.5, 4346], [14593.5, 4349], [14617.5, 4315], [14613.5, 4312]];
/** The strips of white sailcloth on the beach, a block of five between one boardwalk and the next: the first strip, the last, how long. */
const SAILS: [P, P, number][] = [[[14541.6, 4357.8], [14555, 4338.6], 16.5], [[14558.4, 4370.2], [14572, 4351.4], 18], [[14578, 4384], [14591.4, 4365], 16.5], [[14596.2, 4397.4], [14609.8, 4378], 19.5]];
const WALKS: P[][] = [[[14545.5, 4368], [14580, 4321]], [[14556, 4395], [14590, 4347]], [[14582.7, 4395.5], [14615.5, 4352]], [[14601.8, 4411], [14633.6, 4365.5]], [[14544.5, 4322], [14561, 4334], [14586, 4351]], [[14593, 4356], [14618, 4374], [14640, 4393]], [[14527, 4354], [14556, 4374], [14584, 4395]]];
const DRIVE: P[] = [[14363, 4668], [14376, 4655], [14396, 4647], [14407, 4638], [14412, 4624], [14421, 4616], [14432, 4612]], BACK_ROAD: P[] = [[14376, 4655], [14394, 4652], [14414, 4647], [14430, 4646], [14443, 4657], [14461, 4664], [14470, 4661]];
const PERGOLA: P[] = [[14499, 4473], [14559.5, 4388]];

export const diva: Resort = {
  name: "Diva", zone: ZONES.diva,
  decks: [{ p: ccw([[14440, 4540], [14500, 4560], [14520, 4490], [14480, 4440], [14445, 4470]]) }, { p: ccw([[14404, 4590], [14420, 4540], [14480, 4570], [14530, 4520], [14560, 4535], [14495, 4625], [14465, 4625]]) }],
  pools: [{ p: LAKE }, { p: SLIDE_POOL }, { p: QUIET }, { p: SECOND }, { p: LAGOON, rim: 0.4 }, { p: KIDS, c: C.AZURE }, { p: TODDLERS, c: C.AZURE }],
  courts: [{ kind: "tennis", at: [14396.5, 4620], u: [0.43, -0.9], l: 29, w: 17, round: C.PITCH, inner: C.CLAY }],
  edges: [
    { l: [[14369, 4643], [14373, 4627], [14384, 4596], [14392, 4572], [14420, 4501], [14451, 4442], [14521, 4348]], kind: "wall", h: 1.7, c: 0xeae3d4 }, { l: [[14372, 4627], [14383, 4595], [14391, 4571]], kind: "hedge", h: 1.3 }, { l: [[14423, 4502], [14453, 4444], [14502, 4376]], kind: "hedge", h: 2 },
    { l: [[14470, 4662], [14495, 4640], [14522, 4603], [14548, 4568]], kind: "hedge", h: 1.8 }, { l: [[14377, 4666], [14396, 4662], [14418, 4662], [14432, 4668]], kind: "hedge", h: 1.6 },
  ],
  rows: [
    { l: [[14457, 4546], [14470, 4549.5], [14480, 4547.5]], step: 2.8 }, { l: [[14488, 4542.5], [14499, 4530.5]], step: 2.8 }, { l: [[14505, 4522], [14508, 4508], [14511, 4501]], step: 2.8 }, { l: [[14518.5, 4495], [14518.5, 4486], [14509, 4477.5]], step: 2.8 }, { l: [[14449.5, 4527], [14454.5, 4546]], side: 1, step: 2.8 },
    { l: [[14490.6, 4426], [14504.8, 4407.5]], step: 2.6 }, { l: [[14482, 4420], [14496, 4401.5]], side: -1, step: 2.6 }, { l: [[14507, 4390], [14522, 4399]], step: 2.6 }, { l: [[14511, 4383.6], [14526, 4392.6]], side: -1, step: 2.6 },
  ],
  fields: [
    { p: [[14468, 4506], [14484, 4492], [14484, 4479], [14470, 4479], [14459, 4493], [14461, 4503]], u: [0.5, -0.866], dx: 3, dy: 3.2 },
    { p: [[14603, 4411], [14622, 4429], [14639, 4433], [14650, 4419], [14632, 4387], [14619, 4390]], u: ALONG, dx: 3.5, dy: 4.1, kind: "thatch", c: 0x8a6c4c },
  ],
  piers: [{ p: PIER_WALK }, { p: PIER_DECK, rail: true }, { p: rect([14601.5, 4302.5], [0.81, 0.586], 9, 4) }, { p: rect([14563, 4266.5], PIER_AXIS, 12, 2.6) }],
  lamps: [DRIVE, BACK_ROAD.slice(1), [[14523, 4496], [14540, 4466], [14556, 4448], [14574, 4440]], [[14470, 4436], [14504, 4396], [14525, 4408]]],
  palmRows: [
    [[14447, 4532], [14448, 4548]], [[14483, 4549], [14496, 4540]], [[14510, 4520], [14519, 4500]], [[14450, 4500], [14462, 4481]], [[14508, 4474], [14521, 4489]],
    [[14528, 4356], [14546, 4370]], [[14566, 4383], [14581, 4394]], [[14588, 4401], [14602, 4411]], [[14399, 4642], [14404, 4630]], [[14416, 4642], [14432, 4641]],
  ],
  tree: (_x, y, r, k) => (y < 4400 ? (k < 0.7 ? "palm" : "leaf") : k < 0.42 && r < 3.4 ? "palm" : k < 0.68 ? "pine" : k < 0.76 ? "cypress" : "leaf"),

  ground({ paint, way, ring }) {
    // the drive under the gate to the front door, the road behind, the forecourt
    way(BACK_ROAD, 6.5, C.TARMAC); way(DRIVE, 7.5, C.TARMAC); paint(arc([14434.5, 4611], 12, 0, 350, 24), C.KORDON); ring(arc([14434.5, 4611], 13, 0, 350, 24), 4, C.TARMAC);
    paint(ccw([[14378, 4636], [14386, 4628], [14402, 4634], [14396, 4642], [14384, 4644]]), C.LAWN); paint(ccw([[14372, 4627], [14381, 4627], [14391, 4596], [14405, 4575], [14396, 4570]]), C.KORDON);
    // paving round the lake pool, the sun terrace that reaches into it
    ring(LAKE, 9, C.KORDON); paint(ccw([[14455, 4503], [14466, 4506], [14474, 4513], [14486, 4496], [14490, 4478], [14468, 4474], [14448, 4496]]), C.PAVERS);
    paint(ccw([[14444, 4548], [14458, 4552], [14486, 4550], [14505, 4532], [14522, 4500], [14521, 4478], [14510, 4474], [14500, 4476], [14511, 4480], [14520, 4498], [14505, 4514], [14497, 4529], [14485, 4541], [14466, 4549], [14450, 4540]]), C.KORDON);
    // the slide pool in its blue rubber surround, the red walk round the back of the slides
    ring(SLIDE_POOL, 6, C.KORDON); ring(SLIDE_POOL, 2.6, C.AZURE); way([[14470, 4475], [14460, 4464], [14450, 4447], [14454, 4434], [14466, 4431], [14477, 4438]], 3, C.BRICKS);
    // the two quiet pools and the paths between the gardens
    for (const p of [QUIET, SECOND]) ring(p, 9, C.KORDON);
    way([[14478, 4440], [14500, 4418], [14509, 4402], [14530, 4420], [14545, 4440], [14560, 4446]], 3.6, C.KORDON); way([[14515, 4480], [14526, 4466], [14540, 4452], [14574, 4441]], 3.4, C.KORDON); way([[14496, 4400], [14508, 4388]], 4, C.KORDON);
    way([[14580, 4456], [14586, 4450], [14581, 4444], [14589, 4440], [14598, 4438]], 2.6, C.KORDON); paint(arc([14601, 4437], 6, 0, 350, 20), C.KORDON); paint(arc([14616.5, 4444], 7.5, 0, 350, 24), C.TERRACE);
    // the children's water gardens
    paint(ccw([[14538, 4478], [14556, 4478], [14578, 4488], [14580, 4508], [14566, 4516], [14552, 4514], [14538, 4496]]), C.KORDON); ring(KIDS, 3, C.OCHRE);
    // the beach's boardwalks
    way(PERGOLA, 3.6, C.KORDON); for (const l of WALKS) way(l, 2.8, C.TERRACE); way([[14561, 4386], [14592, 4346]], 4.4, C.TERRACE);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, board, heightAt, classAt, on, tower, slide, coil, plain, lounger, cabin, shade, parasol, seats, flags, crowd, plant, playground, person, palm } = s;
    const g = heightAt(14460, 4590), wall = { wall: Wall.PALACE, wc: CREAM, rc: 0xe4ddcb, floor: 3.3 }, top = g + 21.5;
    /** A green mansard on a wing, with its little dormers along the faces one sees. */
    const mansard = (p: P[], z: number, faces: P[][]) => {
      prism(offset(ccw(p), 0.6), z, z + 0.7, plain(TRIM)); prism(ccw(p), z + 0.7, z + 3.2, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.42, wc: ROOF, rc: ROOF });
      for (const [a, b] of faces) { const u = unit(a, b); walk([a, b], 3.4, 1.8, (x, y) => { box(x - u[1] * 1.1, y + u[0] * 1.1, u, 1.3, 1.2, z + 0.9, z + 2.6, { roof: Roof.HIP, slope: 0.6, wc: TRIM, rc: ROOF }); box(x - u[1] * 0.45, y + u[0] * 0.45, u, 0.7, 0.2, z + 1.2, z + 2.1, plain(0x56697a)); }); }
    };
    /** Balconies along a face, floor after floor: a pale slab with a dark rail. */
    const balconies = (a: P, b: P, floors: number) => { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2 + u[1] * 0.55, y = (a[1] + b[1]) / 2 - u[0] * 0.55; for (let f = 1; f <= floors; f++) { const z = g + f * 3.3; box(x, y, u, l, 1.1, z - 0.2, z + 0.12, plain(TRIM)); box(x + u[1] * 0.5, y - u[0] * 0.5, u, l, 0.12, z + 0.12, z + 1, plain(0x8b8478, 0xb5ad9e, { airy: true })); } };
    // ---- the palace: the front with its tall gate, the long wing, the corner pavilion
    for (const p of [FRONT, WING, CORNER]) prism(ccw(p), g - 2, top, wall);
    mansard(FRONT, top, [[[14437, 4573], [14470.5, 4592.7]]]); mansard(WING, top, [[[14463, 4601], [14507, 4543]], [[14509, 4544], [14521, 4553]]]); mansard(CORNER, top, [[[14412, 4555], [14437, 4565]], [[14402, 4585], [14412, 4555]]]);
    balconies([14440, 4574.8], [14450, 4580.7], 5); balconies([14461, 4587], [14470, 4592.4], 5); balconies([14478, 4582], [14505, 4546.5], 5); balconies([14509, 4544.3], [14521.5, 4553.5], 5); balconies([14404, 4579], [14411, 4558], 5);
    { // the gate through the front, columns in it, a half round window in the roof over it
      const u = unit([14437, 4573], [14470.5, 4592.7]), n: P = [u[1], -u[0]], at = (a: number, o: number): P => [14455.3 + u[0] * a + n[0] * o, 4583.8 + u[1] * a + n[1] * o];
      box(...at(0, 0.2), u, 8.6, 0.5, g + 3.4, g + 18.6, plain(0x6b7c88, 0x8a9aa4));
      for (const a of [-4.6, -1.5, 1.5, 4.6]) box(...at(a, 0.8), u, Math.abs(a) > 3 ? 1.4 : 0.6, 0.8, g, g + (Math.abs(a) > 3 ? 20 : 17), plain(TRIM));
      box(...at(0, 0.8), u, 10.6, 0.9, g + 18.6, g + 20.4, plain(TRIM)); box(...at(0, 0.9), u, 10, 1, g + 9.6, g + 10.2, plain(TRIM));
      box(...at(0, -0.6), u, 7.4, 2.2, top + 0.6, top + 3.6, { roof: Roof.VAULT, slope: 0.7, wc: TRIM, rc: ROOF }); box(...at(0, 0.6), u, 4.6, 0.2, top + 1, top + 3.2, plain(0x56697a));
    }
    // the rounded end of the long wing towards the sea
    turn(14514.5, 4550, [[g, 9.2], [top, 9.2]], CREAM, Tex.STONE); turn(14514.5, 4550, [[top, 9.8], [top + 0.7, 9.8], [top + 2.6, 8.4], [top + 4.2, 5], [top + 4.8, 0.3]], ROOF);
    for (let a = 190; a <= 350; a += 20) for (let f = 0; f < 6; f++) { const r = (a * Math.PI) / 180; box(14514.5 + Math.cos(r) * 9.2, 4550 + Math.sin(r) * 9.2, [-Math.sin(r), Math.cos(r)], 1.6, 0.3, g + 1 + f * 3.3, g + 2.8 + f * 3.3, plain(0x56697a)); }
    // ---- the two towers: a round shaft, a gallery of arches, a tall golden cone in rings
    for (const [x, y] of TOWERS) {
      turn(x, y, [[g - 1, 6.6], [g + 31, 6.6]], CREAM, Tex.STONE); turn(x, y, [[g + 31, 7.4], [g + 31.8, 7.4]], TRIM); turn(x, y, [[g + 31.8, 5.6], [g + 37, 5.6]], CREAM); turn(x, y, [[g + 37, 6.8], [g + 37.9, 6.8]], TRIM);
      for (let a = 180; a < 360; a += 30) { const r = (a * Math.PI) / 180, u: P = [-Math.sin(r), Math.cos(r)]; box(x + Math.cos(r) * 5.6, y + Math.sin(r) * 5.6, u, 1.6, 0.25, g + 32.8, g + 36, plain(0x4d5d6e)); if (a % 60 === 0) for (let f = 0; f < 2; f++) box(x + Math.cos(r) * 6.6, y + Math.sin(r) * 6.6, u, 1.2, 0.25, g + 25.4 + f * 2.8, g + 27 + f * 2.8, plain(0x56697a)); }
      turn(x, y, [[g + 37.9, 5.4], [g + 39.6, 4.9], [g + 43.6, 3.7], [g + 47.6, 2.6], [g + 51.6, 1.4], [g + 53, 0.7]], GOLD, Tex.LEAD);
      for (const [z, r] of [[39.2, 5.35], [42.2, 4.4], [45.2, 3.55], [48.2, 2.7], [51, 1.9]]) turn(x, y, [[g + z, r], [g + z + 0.45, r - 0.1]], BAND);
      turn(x, y, [[g + 53, 1.1], [g + 54, 1], [g + 54.6, 0.35], [g + 57.2, 0.1]], GOLD);
    }
    // ---- in front of the palace: the terraces stepping down at the west corner, the round bar with its green hat, the low wing with its garden roof
    { const p = ccw([[14412, 4556], [14419, 4538], [14446, 4549], [14437, 4566]]); block(p, 11, CREAM, 0xded6c4, { wall: Wall.PALACE, floor: 3.6 }); block(offset(p, -3), 14.5, TRIM, 0xe8e2d4, { wall: Wall.PALACE }, -11); for (const q of [[14421, 4546], [14430, 4551], [14437, 4554]] as P[]) canopy(rect(q, [0.92, 0.39], 5, 4), heightAt(...q) > g + 3 ? 17 : 14.6, TRIM, { roof: Roof.HIP, slope: 0.3 }); }
    { const p = ccw([[14418.2, 4535.8], [14422.3, 4530.3], [14429.3, 4527.8], [14436.7, 4529.4], [14443, 4535.8], [14444.4, 4543.3], [14443.6, 4547.1]]); block(p, 6.6, CREAM, ROOF, { wall: Wall.PALACE, roof: Roof.HIP, slope: 0.3 }); }
    { const p = ccw([[14440, 4563], [14449, 4556], [14477, 4582], [14470, 4592]]), z = block(p, 4.8, CREAM, 0xe9e4d8, { wall: Wall.ARCHES, floor: 4.6 }); plant(p, z + 4.8, 7, 3101); for (const q of [[14452, 4566], [14462, 4575]] as P[]) canopy(rect(q, [0.87, 0.5], 8, 5), 7.4, TRIM); }
    // the west wing over the ground-floor rooms, their terraces on the lagoon pool
    block(ccw([[14376.5, 4624], [14381.6, 4626], [14402, 4576], [14396, 4571]]), 4, CREAM, 0xe3d8c2, { wall: Wall.ARCHES, floor: 4 });
    walk([[14389, 4578], [14378, 4610]], 3.4, 1, (x, y, dx, dy) => { canopy(rect([x + dy * 2, y - dx * 2], [dx, dy], 2.4, 2), 2.6, 0xf4f1ea); lounger([x, y], [-dy, dx]); });
    for (const q of [[14388, 4569], [14396, 4556]] as P[]) cabin(q, [0.9, -0.43], 5, 0xa98c68, false);
    { const z = block(ccw([[14396, 4571], [14402, 4576], [14418, 4539], [14411, 4536]]), 4, CREAM, 0xe3d8c2, { wall: Wall.ARCHES, floor: 4 }) + 4; for (const [x, y] of [[14403, 4567], [14409.5, 4553]]) turn(x, y, [[z, 2.4], [z + 0.6, 2.4], [z + 2.4, 1.6], [z + 3.2, 0.15]], 0xa87a50, Tex.LEAD); }
    // ---- the front door: a white porch under a pyramid of green glass, palms, the drive's flags
    { const p = rect([14434.5, 4610.5], [0.87, 0.5], 12, 12), z = heightAt(14434.5, 4610.5); for (const q of p) rod(q, z, q, z + 6, 0.4, TRIM); prism(p, z + 6, z + 6.8, plain(TRIM)); prism(rect([14434.5, 4610.5], [0.87, 0.5], 8, 8), z + 6.8, z + 7.2, { roof: Roof.PYRAMID, slope: 0.6, wc: TRIM, rc: 0x9dbcae }); flags([[14414, 4622], [14424, 4630]], 6, [0xf4f4f0, 0x2f5f9e, 0xd23b2e]); }
    // the gate on the road: cream piers, a long brown beam, the guard's hut
    { const a: P = [14365, 4649], b: P = [14378, 4669], u = unit(a, b), z = heightAt(14371, 4659); for (const t of [0, 0.5, 1]) { const q: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; box(...q, u, 1.6, 1.8, z - 0.5, z + 6.4, { wall: Wall.PLAIN, wc: CREAM, rc: TRIM }); box(...q, u, 2.2, 2.4, z + 6.4, z + 7, plain(TRIM)); }
      box(14371.5, 4659, u, 27, 1.2, z + 5.4, z + 6.3, plain(0x8a5a3c, 0xa9704a)); block(rect([14380.5, 4666], u, 4, 3), 3, CREAM, ROOF, { roof: Roof.HIP, slope: 0.45 }); board(14368, 4652, z + 7.2, "DELPHIN DIVA", 2, 0x8a6a2a, TRIM); }
    // ---- the restaurant halls east of the long wing: dark flat roofs, white tent roofs on them, striped awnings towards the gardens
    { const p = ccw([[14480, 4567.5], [14518.8, 4517.5], [14532.5, 4507.5], [14560, 4532.5], [14530, 4580], [14521, 4555], [14508, 4545]]), z = block(p, 7.2, CREAM, 0x77756f, { wall: Wall.GLASS, floor: 3.6 }); prism(offset(p, -0.8), z + 7.2, z + 7.6, plain(0x77756f, 0x6d6b66));
      for (const [x, y, l, w] of [[14537, 4541, 22, 6.4], [14542.5, 4545.5, 20, 6], [14517, 4527, 10, 6], [14522.5, 4531.5, 10, 6], [14517, 4553, 9, 5]]) box(x, y, [0.6, -0.8], l, w, z + 7.6, z + 9, { roof: Roof.VAULT, slope: 0.35, wc: 0xe9e6de, rc: 0xf6f4ee });
      plant(ccw([[14490, 4560], [14510, 4540], [14520, 4550], [14505, 4568]]), z + 7.6, 6, 3102); }
    for (let k = 0; k < 8; k++) canopy(rect([14534.5 + k * 3.55, 4506 + k * 2.85], [0.6, -0.8], 9.4, 3.1), 4.4, k % 2 ? 0xf6f0e0 : 0xece4d0, { roof: Roof.VAULT, slope: 0.2 });
    // the low wing behind: a dark roof and a cream roof terrace
    block(ccw([[14481, 4640], [14492.5, 4640], [14520, 4580], [14511, 4575]]), 6.4, CREAM, 0x7d7b74, { wall: Wall.PALACE }); block(ccw([[14470, 4634], [14480, 4641], [14510, 4586], [14503, 4582]]), 5.4, CREAM, 0xe6dbc2, { wall: Wall.PALACE });
    // plant and tanks behind the hotel
    for (const [x, y] of [[14453, 4644], [14457, 4647], [14455, 4640], [14460, 4644]]) box(x, y, [0.87, 0.5], 3.2, 2.4, heightAt(x, y), heightAt(x, y) + 2, plain(0xb9bec1, 0xe9ebea));
    // ---- the lake pool: its tiled squares and waves, the timber pavilion on stilts with blue curtains, the little island of sunbeds
    { const n: P = [-ALONG[1], ALONG[0]], wet = (x: number, y: number) => classAt(x, y) === C.WATER;
      for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const x = 14482 + ALONG[0] * i * 4.6 + n[0] * j * 4.6, y = 4512 + ALONG[1] * i * 4.6 + n[1] * j * 4.6; if (wet(x - 1.4, y) && wet(x + 1.4, y) && wet(x, y - 1.4) && wet(x, y + 1.4) && Math.hypot(x - 14468, y - 4537) > 9) box(x, y, ALONG, 1.7, 1.7, heightAt(x, y) - 0.2, heightAt(x, y) + 0.04, plain(0x2e6f9e)); }
      for (let k = 0; k < 4; k++) for (let t = -10; t <= 10; t += 1.2) { const x = 14468 + t * 0.95, y = 4532 + k * 3.4 + Math.sin(t * 0.7) * 1.1 + t * 0.2; if (wet(x, y)) box(x, y, unit([0, 0], [1, Math.cos(t * 0.7) * 0.6 + 0.2]), 1.5, 0.8, heightAt(x, y) - 0.2, heightAt(x, y) + 0.04, plain(0x2e6f9e)); } }
    { const p = rect([14456.5, 4525.5], [0.83, -0.55], 11, 6), z = heightAt(14456.5, 4525.5); prism(p, z, z + 0.9, plain(0x6d4a34, 0xa9784e)); for (const q of p) rod(q, z, q, z + 4, 0.2, 0x5a3c2a); slats(p, 4, 0x6d4a34, 1); for (let k = -4; k <= 4; k += 2) box(14456.5 + k * 0.83 + 1.6, 4525.5 - k * 0.55 - 2.5, [0.83, -0.55], 0.8, 0.2, z + 1.2, z + 3.6, plain(0x3aa6c4)); for (const e of [-2.6, 2.6]) lounger([14456.5 + e, 4525.5 - e * 0.66], SEAWARD, 0xf8f6f0); }
    { const p = rect([14492.5, 4513.5], [0.83, -0.55], 9, 6), z = heightAt(14492.5, 4513.5); prism(p, z, z + 0.5, plain(0xc9bda8, 0xe0d4be)); for (const e of [-2.4, 2.4]) { const q: P = [14492.5 + e, 4513.5 - e * 0.66]; parasol(q, 0xf8f6f0, 1.8); lounger([q[0] - 1.2, q[1] - 1.8], SEAWARD); } }
    // the red carpet across the terrace, palms in square tubs at the water
    for (let k = 0; k < 12; k++) box(14461 + k * 1.9, 4497 - k * 1.1, [0.87, -0.5], 2, 1.5, heightAt(14470, 4492), heightAt(14470, 4492) + 0.06, plain(0xb5382c));
    for (const q of [[14483.5, 4490], [14477, 4509]] as P[]) { box(...q, [0.87, -0.5], 2.4, 2.4, heightAt(...q), heightAt(...q) + 0.8, plain(0x8a4a34, 0x6f8a4a)); palm(q, 9); }
    // ---- the bar by the pool under its dark roof, the pergola where the walk to the sea begins
    block(ccw([[14430, 4489], [14443, 4501], [14465, 4474], [14453, 4464]]), 4.6, 0xd9cdb8, 0x6f6e69, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.2 }); slats(ccw([[14452, 4464], [14465, 4475], [14470, 4470], [14458, 4459]]), 3.4, 0x9a4a32, 1.2);
    { const [a, b] = PERGOLA, u = unit(a, b), n: P = [-u[1], u[0]]; walk(PERGOLA, 3, 0, (x, y) => { if (!on([x, y])) return; const z = heightAt(x, y), L: P = [x + n[0] * 1.8, y + n[1] * 1.8], R: P = [x - n[0] * 1.8, y - n[1] * 1.8], lm: P = [x + n[0] * 1.1, y + n[1] * 1.1], rm: P = [x - n[0] * 1.1, y - n[1] * 1.1];
        for (const q of [L, R]) rod(q, z, q, z + 2.8, 0.16, 0x9a4630); rod(L, z + 2.8, lm, z + 3.7, 0.15, 0x9a4630); rod(lm, z + 3.7, rm, z + 3.7, 0.15, 0x9a4630); rod(rm, z + 3.7, R, z + 2.8, 0.15, 0x9a4630);
        for (const q of [lm, [x, y] as P, rm]) box(q[0] + u[0] * 1.5, q[1] + u[1] * 1.5, u, 3, 0.22, z + 3.7, z + 3.85, plain(0xa9573a, 0xb96846, { airy: true })); }); }
    // ---- the slides: a steel tower with a pointed hat, green, cream and orange flumes coiling into their pool
    { const q: P = [14463, 4444.5], z = heightAt(...q), steel = 0xcfd6da, legs = rect(q, [0.87, -0.5], 4.4, 4.4);
      for (const [i, l] of legs.entries()) { rod(l, z, l, z + 11, 0.22, steel); for (let h = 0; h < 10; h += 2.5) rod(l, z + h, legs[(i + 1) % 4], z + h + 2.5, 0.09, steel); }
      for (const h of [6, 9.6]) prism(legs, z + h, z + h + 0.4, plain(0xb9c1c5, 0xd9dcdb)); turn(...q, [[z + 11, 3.8], [z + 11.4, 3.8], [z + 12.6, 1]], 0xf4f4f0); turn(...q, [[z + 11.4, 0.9], [z + 14, 0.8], [z + 14.2, 1.7], [z + 15, 1.6], [z + 17, 0.15]], steel);
      slide([[14462, 4446, 9.6], ...coil([14457.5, 4456], 3.3, -20, 1.6, 9, 4), [14463, 4461, 3], [14468, 4461, 1.4], [14473, 4459, 0.4]], 0x8cc63f, 1.5, true);
      slide([[14465, 4446, 9.6], ...coil([14464.6, 4454.8], 3.4, -90, -1.5, 8, 3), [14469, 4453, 1.6], [14474, 4453, 0.4]], 0xf4e3a8, 1.5, true);
      slide([[14461, 4443, 9.6], [14457, 4446, 8], ...coil([14460, 4449], 2.6, 180, 1.4, 7, 3.4), [14466, 4448, 2], [14475, 4447.5, 0.4]], 0xe9883a, 1.4, true);
      slide([[14463, 4442, 6], ...coil([14472.5, 4437.5], 3.5, 180, 1.2, 5.6, 1.8), [14478, 4441, 0.9], [14479, 4446, 0.4]], 0xf6efd8, 1.5);
      slide([[14466, 4443, 6], [14468, 4441, 4.5], ...coil([14468, 4447], 2.6, -80, 1, 3.4, 1), [14473, 4449, 0.4]], 0x5bb46a, 1.3); }
    // white sails along the far side of the slide pool, loungers under them
    { const a: P = [14489, 4446], u = unit(a, [14476, 4466.5]), n: P = [u[1], -u[0]], at = (d: number, o: number): P => [a[0] + u[0] * d + n[0] * o, a[1] + u[1] * d + n[1] * o];
      for (let k = 0; k < 4; k++) canopy(rect(at(3.5 + k * 5.8, 5.4), u, 5.2, 4.4), 3.2, 0xf6f4ee, { roof: Roof.HIP, slope: 0.25 });
      for (let k = 0; k < 10; k++) lounger(at(1.5 + k * 2.2, 3.4), [-n[0], -n[1]]); }
    // ---- the children's water gardens: white and yellow flumes, a little platform, a mushroom fountain
    { tower([14576.5, 4497.5], [0.87, 0.5], 3.4, 3.6, 0xf4f1ea, 0xe9e4da); slide([[14575, 4498.5, 3.6], [14571, 4501, 2], [14566, 4503.5, 0.3]], 0xf4f1ea, 2.2); slide([[14575, 4496, 3.6], [14571, 4497, 2.2], [14567, 4500, 0.3]], 0xf4e3a8, 1.2); slide([[14576, 4495, 3.6], ...coil([14573, 4491.5], 2.6, 60, -1.3, 3, 0.8), [14569, 4496, 0.3]], 0xf4f1ea, 1.2, true);
      for (const [x, y, c] of [[14563, 4508, 0xd9482f], [14547, 4488, 0xf0c33c]]) { const z = heightAt(x, y); turn(x, y, [[z, 0.3], [z + 2, 0.3]], TRIM); turn(x, y, [[z + 2, 1.7], [z + 2.4, 1.4], [z + 3, 0.2]], c); }
      canopy(rect([14545.5, 4498], [0.87, 0.5], 7, 6), 3.4, 0xf4f1ea, { roof: Roof.TENT, slope: 0.4 }); playground([14553, 4479], 5, 3103); }
    // ---- the bars and halls of the gardens: flat dark roofs, slatted roofs, the green-roofed house, the theatre under its striped cloth
    block(ccw([[14533, 4448.5], [14552, 4462.5], [14561, 4450], [14542, 4436]]), 4.4, 0xe9e2d4, 0x66655f, { wall: Wall.GLASS });
    { const p = ccw([[14542, 4440], [14553.5, 4432], [14574, 4447], [14563, 4458]]); block(p, 3.6, 0x8a6a4c, 0x9a8a78, { wall: Wall.PIERS }); slats(ccw([[14546, 4436], [14560, 4446], [14568, 4436.5], [14554, 4427]]), 3.6, 0xb0998a, 0.9); }
    block(ccw([[14548, 4471], [14566, 4484], [14574, 4473], [14556, 4461]]), 4.2, CREAM, 0x6f6e69, { wall: Wall.PIERS }); for (let k = 0; k < 4; k++) box(14555 + k * 4, 4477.5 - k * 2.8, [0.6, -0.8], 3, 2.4, g + 4, g + 5.6, { roof: Roof.HIP, slope: 0.7, wc: CREAM, rc: 0xe9e4da });
    slats(ccw([[14566, 4466], [14577, 4474], [14585, 4462], [14574, 4455]]), 3.2, 0xd9cdb8, 1.1);
    for (const [p, h] of [[[[14561, 4420], [14577, 4431], [14582, 4423], [14566, 4413]], 5.6], [[[14561, 4417], [14582, 4429], [14590, 4413], [14567, 4403]], 4.2]] as [P[], number][]) block(ccw(p), h, 0xe9e2d4, 0x55786a, { wall: Wall.PIERS, roof: Roof.HIP, slope: 0.22 });
    { const stage: P = [14605, 4459], u: P = [0.65, -0.76], z = heightAt(...stage); seats(stage, 7, 19, 105, 175, 6, 0xd9c9ae, 0.4); box(...stage, u, 5, 11, z - 0.4, z + 1, plain(0x8a6a4c, 0xa9845e)); box(14608, 4456, u, 1, 12, z, z + 5.6, plain(0x6d5a48));
      slats(ccw([[14586, 4469], [14597, 4478.5], [14610, 4462.5], [14599, 4453]]), 6.4, 0xf4f1ea, 1.5); }
    block(ccw([[14603, 4448], [14612, 4457], [14619, 4449], [14610, 4441]]), 3.4, CREAM, 0x5f665f, { roof: Roof.HIP, slope: 0.45 });
    // the little funfair: a striped carousel, horses on poles, a kiosk
    { const q: P = [14616.5, 4444], z = heightAt(...q); turn(...q, [[z, 4.4], [z + 0.5, 4.4]], 0xc6a075); for (let a = 0; a < 6.2; a += 0.785) { const w: P = [q[0] + Math.cos(a) * 3.2, q[1] + Math.sin(a) * 3.2]; rod(w, z, w, z + 3.6, 0.1, GOLD); box(...w, [-Math.sin(a), Math.cos(a)], 1.3, 0.5, z + 1.2, z + 2, plain(a % 1.57 < 0.5 ? 0xf4f4f0 : 0xd96a8c)); }
      turn(...q, [[z + 3.6, 5], [z + 4.1, 5]], 0xd96a8c); turn(...q, [[z + 4.1, 4.8], [z + 6.2, 1.6], [z + 7, 0.3], [z + 8, 0.1]], 0xf2d3d6); canopy(rect([14599, 4436], [0.87, 0.5], 4, 4), 3, 0xf0c33c, { roof: Roof.TENT, slope: 0.5 }); }
    // ---- the gardens towards the beach: thatched pavilions under the palms
    for (const q of [[14525.5, 4364.5], [14532.5, 4369.5], [14539, 4374], [14545.5, 4378.5]] as P[]) cabin(q, SEAWARD, 4, 0x9a7a56); for (const q of [[14546, 4368], [14549, 4370.5]] as P[]) parasol(q, 0xf8f6f0);
    for (const q of [[14511, 4439], [14518, 4430], [14528, 4411], [14598, 4421], [14606, 4428]] as P[]) cabin(q, SEAWARD, 3.8, 0xa98c68);
    // ---- the beach: white sails on posts over the loungers, a row of them out in the sun, then the sand
    for (const [a, b, l] of SAILS) for (let k = 0; k < 5; k++) { const q: P = [a[0] + ((b[0] - a[0]) * k) / 4, a[1] + ((b[1] - a[1]) * k) / 4], p = rect(q, ALONG, l, 4.3); canopy(p, 2.6, 0xf7f4ec, { roof: Roof.VAULT, slope: 0.12 }, 0xb9a890); for (let t = -l / 2 + 1.2; t < l / 2; t += 2.3) lounger([q[0] + ALONG[0] * t - SEAWARD[0] * 0.3, q[1] + ALONG[1] * t - SEAWARD[1] * 0.3], SEAWARD); }
    for (const [a, b] of SAILS.map(([, q, l]) => [[q[0] - ALONG[0] * (l / 2) + SEAWARD[0] * 4.2, q[1] - ALONG[1] * (l / 2) + SEAWARD[1] * 4.2], [q[0] + ALONG[0] * (l / 2) + SEAWARD[0] * 4.2, q[1] + ALONG[1] * (l / 2) + SEAWARD[1] * 4.2]] as P[])) walk([a, b], 1.5, 0.7, (x, y) => lounger([x, y], SEAWARD));
    for (let k = 0; k < 6; k++) { const q: P = [14533 + k * 2.2, 4350 - k * 3.4]; canopy(rect(q, ALONG, 6, 3), 2.4, 0xf4f1ea, { roof: Roof.VAULT, slope: 0.15 }, 0xb9a890); lounger([q[0] - 1.4, q[1] - 1], SEAWARD); lounger([q[0] + 1.4, q[1] + 1], SEAWARD); }
    // the lifeguard's chair, the hotel's name on the sand, goals and nets
    { const q: P = [14607, 4355], z = heightAt(...q); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e, q[1] + f], z, [q[0] + e * 0.6, q[1] + f * 0.6], z + 2.6, 0.12, TRIM); box(...q, ALONG, 1.8, 1.8, z + 2.6, z + 2.9, plain(TRIM)); box(...q, ALONG, 2.2, 2.2, z + 4.4, z + 4.7, plain(0xd23b2e)); shade([14611, 4350], SEAWARD, "round", 0xf8f6f0, 3104); }
    board(14643, 4389, heightAt(14643, 4389), "DELPHIN", 2, 0xc8372d, TRIM);
    for (const q of [[14582, 4329], [14622, 4357]] as P[]) { const z = heightAt(...q); for (const e of [-2, 2]) { const w: P = [q[0] + ALONG[0] * e, q[1] + ALONG[1] * e]; rod(w, z, w, z + 2.2, 0.09, TRIM); } rod([q[0] - ALONG[0] * 2, q[1] - ALONG[1] * 2], z + 2.2, [q[0] + ALONG[0] * 2, q[1] + ALONG[1] * 2], z + 2.2, 0.08, TRIM); }
    // ---- the pier: its square deck with a green-roofed bar, white tents, loungers in ranks, flags
    { const bar: P = [14623.5, 4306.5], z = 0.9; box(...bar, [0.81, 0.586], 8, 7.4, z, z + 3, { wall: Wall.GLASS, wc: TRIM, rc: 0x66857a }); box(...bar, [0.81, 0.586], 9.4, 8.8, z + 3, z + 3.3, { roof: Roof.HIP, slope: 0.4, wc: 0x66857a, rc: 0x66857a });
      for (let k = 0; k < 4; k++) { const q: P = [14614.6 + k * 3.3, 4303.4 - k * 4.2], p = rect(q, [0.81, 0.586], 4, 4); for (const w of p) rod(w, z, w, z + 2.6, 0.1, TRIM); prism(p, z + 2.6, z + 2.9, { roof: Roof.TENT, slope: 0.55, wc: 0xfaf9f6, rc: 0xfaf9f6 }); }
      // loungers in ranks across the seaward half, a row down the eastern side, flags at the corners; `deck` counts metres out from the landward edge and along it
      const deck = (out: number, along: number): P => [14603.8 + 0.61 * out + 0.81 * along, 4307.5 - 0.79 * out + 0.586 * along];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) shade(deck(20 + i * 4.3, 3 + j * 3.7), SEAWARD, (i + j) % 3 ? "bare" : "round", 0xf8f6f0, 3120 + i * 6 + j);
      for (let i = 0; i < 4; i++) shade(deck(3.5 + i * 4, 22.4), SEAWARD, "round", 0xf8f6f0, 3150 + i);
      for (const q of [[14605, 4307.4], [14623.8, 4320.4], [14644.4, 4293.4], [14626.4, 4280.4]] as P[]) { rod(q, z, q, z + 7, 0.1, 0xd9dcdb); box(q[0] + 1, q[1], [1, 0], 1.9, 0.1, z + 5.6, z + 7, plain(0xd23b2e, 0xd23b2e, { airy: true })); }
      for (let k = 0; k < 14; k++) person(14610 + (k % 7) * 4.4, 4292 + Math.floor(k / 7) * 9 + (k % 3), 3110 + k); }
    // the watersports jetty's boats
    for (const [x, y] of [[14560.5, 4261], [14567, 4265]]) { box(x, y, PIER_AXIS, 5, 2, -0.2, 0.7, plain(TRIM, 0xe9ebea)); box(x, y, PIER_AXIS, 2, 1.4, 0.7, 1.3, plain(0x2f6f9f, TRIM)); }
    crowd(ccw([[14455, 4480], [14480, 4478], [14484, 4492], [14466, 4506], [14455, 4503]]), 16, 3111); crowd(ccw([[14486, 4548], [14502, 4532], [14508, 4540], [14492, 4555]]), 6, 3112); crowd(ccw([[14540, 4320], [14640, 4392], [14640, 4372], [14560, 4306]]), 30, 3113);
    for (const q of [[14470, 4520], [14488, 4488], [14465, 4540], [14496, 4500]] as P[]) if (classAt(...q) === C.WATER) turn(...q, [[heightAt(...q), 0.8], [heightAt(...q) + 0.3, 0.75]], 0xf0c33c);
    shade([14520.5, 4471], SEAWARD, "cabana", 0xf4f1ea, 3114); shade([14524.5, 4466], SEAWARD, "cabana", 0xf4f1ea, 3115);
  },
};
