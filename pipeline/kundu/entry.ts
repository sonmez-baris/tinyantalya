// The frontage in front of Barut, Nirvana, Miracle and Titanic, between their walls, the main road and the creek: Nirvana's full car park,
// the gatehouse and the MIRACLE letters by the roundabout, the lane with its taxis, the car parks along the creek and a red-roofed café.
// Read off satellite images of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f2ec, TAXI = 0xf0b81f, ALONG: P = [0.9, 0.43];

/** The lane from the roundabout down to the creek's car parks, and on past Titanic's front. */
const LANE: P[] = [[13341, 4443.5], [13357, 4435], [13376, 4426.5], [13412, 4413.5], [13440, 4403.5], [13475, 4391.5], [13500, 4383], [13524, 4372], [13544, 4361]];
const FRONT: P[] = [[13540, 4362], [13562, 4355.5], [13600, 4354], [13660, 4354.5], [13720, 4355], [13748, 4358], [13768, 4355]];
/** The dry verge between the lane and the creek, and the dirt car park below the footbridge. */
const VERGE: P[] = ccw([[13392, 4428], [13400, 4446], [13420, 4439], [13440, 4433], [13470, 4422], [13500, 4408], [13506, 4398], [13500, 4390], [13470, 4398], [13430, 4412]]);
const DIRT: P[] = ccw([[13504, 4398], [13510, 4404], [13540, 4400], [13558, 4392], [13557, 4368], [13540, 4367], [13524, 4376], [13506, 4384]]);

export const entry: Resort = {
  name: "entry", zone: ZONES.entry,
  lots: [
    // Nirvana's: a row under the hedge, a double one in the middle, one in the shade of the hotel
    { l: [[13219.5, 4376.5], [13272, 4401.5]], full: 0.75 }, { l: [[13241, 4374.5], [13275, 4390.5]], full: 0.9 }, { l: [[13242, 4369.5], [13277, 4386]], full: 0.85 }, { l: [[13221, 4364.5], [13228, 4368]], full: 1 },
    { l: [[13237, 4349.5], [13268, 4365]], full: 0.7 },
    // along the creek
    { l: [[13585, 4362.5], [13595.5, 4362.5]], full: 0.9 }, { l: [[13604, 4362.5], [13617, 4362.5]] }, { l: [[13681, 4362], [13727, 4362.5]] }, { l: [[13668, 4373], [13731, 4373]], full: 0.85 },
  ],
  edges: [
    { l: [[13201, 4378], [13271, 4406.5]], kind: "hedge", h: 1.6, w: 1.8 },
    { l: [[13303, 4403.5], [13318, 4411], [13333.5, 4418]], kind: "hedge", h: 2.2, w: 2.4 },
    { l: [[13304, 4429], [13311.5, 4435], [13336, 4439]], kind: "wall", h: 1.1, c: 0xe9e4da }, { l: [[13313, 4426], [13334, 4431]], kind: "fence", h: 1.4 },
    // the hedges between the front lane and the car parks
    { l: [[13578, 4358.5], [13594, 4358.5]], kind: "hedge", h: 1, w: 1.4 }, { l: [[13605, 4358.5], [13640, 4358.5]], kind: "hedge", h: 1, w: 1.4 }, { l: [[13649, 4358.5], [13742, 4358.8]], kind: "hedge", h: 1, w: 1.4 },
  ],
  palmRows: [[[13206, 4381], [13262, 4404]], [[13280, 4405], [13286, 4418]], [[13346, 4449], [13374, 4459]]],
  lamps: [[[13202, 4372], [13268, 4400]], [[13345, 4448], [13440, 4409], [13524, 4377]], [[13580, 4350], [13660, 4350], [13745, 4352]]],
  tree: (x, y, r, k) => (inside(DIRT, x, y) || (x < 13336 && y < 4426) || (x > 13585 && x < 13732 && y > 4358 && y < 4376) ? null : x < 13345 ? (k < 0.6 ? "palm" : "leaf") : y > 4376 ? (k < 0.7 ? "leaf" : "pine") : k < 0.35 && r < 3 ? "palm" : "leaf"),

  ground({ paint, way }) {
    // the west end: the parking strip beside the road, the walk north of the hedge
    paint(ccw([[13132, 4352.5], [13200, 4383.5], [13203, 4372], [13170, 4356], [13140, 4350.5]]), C.TARMAC);
    way([[13200, 4381], [13262, 4408]], 4.4, C.TARMAC);
    // Nirvana's car park and its way in from the road
    paint(ccw([[13198, 4343], [13215, 4334], [13280, 4371], [13286, 4386], [13274, 4405], [13260, 4401], [13201, 4375]]), C.TARMAC);
    paint(ccw([[13270, 4411], [13292, 4421], [13297, 4402], [13305, 4385], [13290, 4376], [13280, 4390], [13272, 4405]]), C.TARMAC);
    // the gatehouse's lawn, the works yard behind the hedge, the garden of the letters
    paint(ccw([[13287, 4399], [13296, 4422], [13303, 4428], [13313, 4427], [13318, 4408], [13300, 4395]]), C.LAWN);
    paint(ccw([[13303, 4381.5], [13332.5, 4377], [13335.5, 4416], [13319, 4409], [13304, 4401]]), C.CONCRETE);
    paint(ccw([[13311, 4420], [13318, 4411], [13336, 4420], [13336.5, 4438], [13312, 4434.5], [13305, 4428]]), C.LAWN);
    // the lane and its pavements, the taxi corner with the house
    way(LANE, 9, C.TARMAC); way(FRONT, 7, C.TARMAC);
    paint(ccw([[13362, 4438], [13366, 4452], [13377, 4461], [13396, 4460], [13398, 4446], [13392, 4429], [13378, 4432]]), C.PLAZA);
    way([[13392, 4430], [13398, 4448], [13404, 4453]], 4, C.PLAZA);
    // the dry verge along the creek
    paint(VERGE, C.DUNE); paint(curve([[13418, 4426], [13436, 4424], [13462, 4414], [13476, 4406], [13456, 4408], [13430, 4416]]), C.SOIL);
    // the car parks: bare earth below the footbridge, pale paving further on
    paint(DIRT, C.KORDON);
    paint(ccw([[13577, 4358], [13660, 4358], [13660, 4378], [13620, 4379], [13585, 4381]]), C.PLAZA);
    paint(ccw([[13660, 4358], [13746, 4358.5], [13748, 4372], [13740, 4376], [13700, 4375.5], [13660, 4377.5]]), C.PLAZA);
    way([[13601, 4383], [13599, 4358]], 3, C.CONCRETE);
  },

  shapes(s) {
    const { prism, box, turn, rod, block, canopy, board, solar, plain, heightAt, car, coach, tree, person, table, crowd, clear } = s;
    // ---- the west end: cars and a coach by the kerb
    for (let k = 0; k < 9; k++) if (k !== 3) car(13142 + k * 6.7, 4352.5 + k * 3, [0.91, 0.41], 4100 + k);
    for (const [k, t] of [0.05, 0.2, 0.34, 0.52, 0.86].entries()) car(13201 + 61 * t, 4381 + 27 * t, ALONG, 4120 + k);
    // ---- Nirvana's car park: coaches side by side at its west end, vans by the hotel, one coach among the rows
    for (let k = 0; k < 3; k++) coach(13208.5 + k * 1.8, 4364.5 - k * 3.6, ALONG, 12, [WHITE, 0xe9ecee, WHITE][k]);
    coach(13216, 4343.5, [0.4, -0.92], 6.4, WHITE); coach(13221.5, 4345, [0.4, -0.92], 6, 0xd9dfe3);
    coach(13234.5, 4369, [-0.42, 0.91], 12, WHITE); coach(13282, 4397, [-0.42, 0.91], 11, WHITE); car(13277, 4416, [-0.8, -0.5], 4130);
    // ---- the gatehouse under its red tiles, the white shed, the clutter and the panels of the works yard
    block(ccw([[13300, 4410.5], [13303.5, 4405], [13317, 4412.5], [13313.5, 4419]]), 3.6, 0xf1e6cf, 0xb9694c, { roof: Roof.HIP, slope: 0.42 });
    block(ccw([[13303, 4399], [13312, 4382], [13321, 4386], [13312, 4403]]), 4.2, 0xe9e6df, WHITE, { roof: Roof.METAL });
    { const z = heightAt(13325, 4400);
      solar(ccw([[13317, 4401], [13332, 4409], [13334, 4404], [13320, 4396]]), z + 0.3, unit([13317, 4401], [13332, 4409]), 2);
      for (let k = 0; k < 40; k++) { const x = 13315 + hash(k, 201) * 17, y = 4384 + hash(k, 202) * 16; box(x, y, ALONG, 0.6 + hash(k, 203) * 2, 0.5 + hash(k, 204), z, z + 0.3 + hash(k, 205) * 0.9, plain([0xd9d6ce, 0x9aa0a2, 0xb98a5c, 0xf4f1ea, 0x6d7a80][k % 5])); }
      box(13333, 4417.5, [0.9, -0.43], 7, 2.3, z + 0.2, z + 2.2, plain(0xd9dcdb, 0xf4f4f0)); }
    // ---- the letters by the roundabout, white figures on the grass behind them
    board(13320, 4433, heightAt(13320, 4433) + 0.6, "MIRACLE", 1.3, 0xf2d79a, 0x3a3f46);
    for (const [x, y] of [[13314, 4427], [13318, 4428.5], [13327, 4429]] as P[]) { const z = heightAt(x, y); turn(x, y, [[z, 0.5], [z + 0.5, 0.35]], 0xc9c4ba); turn(x, y, [[z + 0.5, 0.25], [z + 1.7, 0.45], [z + 2.4, 0.12]], 0xf4f1ea); }
    // ---- the taxi corner: the brown-roofed house, taxis, a truck pulled up, the sign at the turning
    block(rect([13388.5, 4453], [0.87, -0.5], 13, 8.6), 3.8, 0xe9dcc2, 0x87594f, { roof: Roof.HIP, slope: 0.45 });
    box(13392, 4450.5, [0.87, -0.5], 2, 1.6, heightAt(13392, 4450) + 4.4, heightAt(13392, 4450) + 5.6, plain(WHITE, 0x87594f));
    car(13377, 4444.5, [-0.35, -0.94], 4140, TAXI); car(13373, 4432, [0.92, -0.39], 4141, TAXI); car(13384, 4441, [0.3, 0.95], 4142, TAXI);
    coach(13349.5, 4441, [0.7, -0.71], 8, WHITE);
    { const z = heightAt(13358, 4450); rod([13358, 4450], z, [13358, 4450], z + 5, 0.14, 0x8d979c); box(13358, 4450, [1, 0], 2.6, 0.2, z + 3.6, z + 5, plain(0x2461a8, 0x2461a8)); }
    // cars stopped along the lane, a taxi on its way up
    car(13416, 4409.5, [-0.93, 0.37], 4143, TAXI); coach(13424, 4411.5, [-0.93, 0.37], 7, WHITE); car(13452, 4401.5, [-0.94, 0.34], 4144); car(13461, 4398, [-0.94, 0.34], 4145); car(13497, 4381, [0.9, -0.43], 4146); car(13503, 4378.5, [0.9, -0.43], 4147);
    // ---- the verge: bushes, a white trailer in the shade
    for (let i = 0; i < 420; i++) { const x = 13395 + hash(i, 206) * 110, y = 4390 + hash(i, 207) * 56; if (inside(VERGE, x, y) && clear(x, y, 1) && (i % 3 || y > 4420)) tree([x, y], 0.7 + hash(i, 208) * 1.1, "bush", 4200 + i, 0.6 + hash(i, 209) * 1.2); }
    box(13415, 4444, [0.9, -0.43], 6.5, 2.2, heightAt(13415, 4444) + 0.5, heightAt(13415, 4444) + 2.4, plain(0xe9ebea, WHITE));
    // ---- the dirt car park: two coaches, cars nosed to the bank and to the lane, a stall under blue and white
    coach(13509, 4393.5, [0.55, 0.83], 9.5, WHITE); coach(13513, 4391, [0.55, 0.83], 9.5, 0xe9ecee);
    for (let k = 0; k < 7; k++) car(13519 + k * 2.7, 4397.6 - k * 1.2, [0.4, 0.92], 4150 + k);
    for (const [k, [x, y]] of ([[13519, 4380.5], [13524.5, 4378.5], [13527.5, 4377], [13530.5, 4375.5], [13544, 4376], [13546, 4384], [13552, 4382]] as P[]).entries()) car(x, y, [0.42, 0.9], 4160 + k);
    canopy(rect([13537.5, 4371], [0.9, -0.43], 6, 4), 2.6, 0x5f8fd0); box(13537.5, 4371, [0.9, -0.43], 3.4, 1.4, heightAt(13537, 4371), heightAt(13537, 4371) + 1.1, plain(0x8a6242, WHITE));
    // ---- the café by the footbridge: a red tiled house, its long dark roof toward the lane, the white porch
    block(ccw([[13563, 4377.5], [13576, 4377.5], [13576, 4388.5], [13563, 4388.5]]), 4.4, 0xf1e6cf, 0xa84a44, { roof: Roof.HIP, slope: 0.5 });
    block(ccw([[13560, 4363], [13573, 4363], [13573.5, 4377.5], [13560.5, 4377.5]]), 3.2, 0xd9cdb8, 0x6d6a68, { wall: Wall.GLASS, roof: Roof.METAL });
    canopy(ccw([[13574.5, 4365], [13577.5, 4365], [13577.5, 4377], [13584, 4377], [13584, 4380.5], [13574.5, 4380.5]]), 3, WHITE);
    for (const [k, [x, y]] of ([[13580, 4367], [13580.5, 4371.5], [13580, 4384], [13568, 4391]] as P[]).entries()) { table([x, y], 0xf8f6f0, k); person(x + 1.1, y - 0.6, 4300 + k); }
    // ---- the trees of the bank behind the car parks, and the two that stand among the cars
    for (let k = 0; k < 40; k++) { const x = 13620 + k * 3.2 + hash(k, 210) * 2; if (x < 13737 || x > 13746) tree([x, 4378 + hash(k, 211) * 2.4 - (x > 13735 ? 3 : 0)], 1.8 + hash(k, 212) * 1.2, k % 5 ? "leaf" : "pine", 4400 + k); }
    tree([13697.5, 4368], 1.8, "leaf", 4450); tree([13733, 4364], 3, "leaf", 4451);
    for (const [k, [x, y]] of ([[13528, 4404], [13537, 4401], [13546, 4399], [13554, 4396], [13558, 4390], [13568, 4392], [13580, 4389], [13590, 4386], [13609, 4385]] as P[]).entries()) tree([x, y], 1.8 + hash(k, 213), "leaf", 4460 + k);
    // ---- the car parks' vans, the green-roofed booth at the east end
    coach(13598.5, 4372, [0.05, 1], 6, WHITE); coach(13603, 4372, [0.05, 1], 6, 0xe9ecee); car(13644, 4362, [0, 1], 4170); car(13644.5, 4367, [1, 0], 4171); car(13745, 4367, [0.1, 1], 4172);
    prism(rect([13739.5, 4373.5], [1, 0], 7, 3.6), heightAt(13739, 4373) + 2.4, heightAt(13739, 4373) + 2.7, { roof: Roof.METAL, wc: 0x5f9f8f, rc: 0x6fae9c });
    for (const x of [13736.5, 13742.5]) rod([x, 4373.5], heightAt(x, 4373), [x, 4373.5], heightAt(x, 4373) + 2.5, 0.12, 0xd9dcdb);
    car(13692, 4355.5, [1, 0], 4180, TAXI); coach(13646, 4353, [1, 0], 6.4, 0x3a4350);
    crowd(ccw([[13506, 4386], [13520, 4386], [13520, 4394], [13506, 4394]]), 8, 61); crowd(ccw([[13618, 4364], [13660, 4364], [13660, 4374], [13618, 4374]]), 6, 62);
  },
};
