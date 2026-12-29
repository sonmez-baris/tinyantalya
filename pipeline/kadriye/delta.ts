// The beach club where the Acısu ends: Titanic Deluxe Golf Belek's private beach, a kilometre from the hotel, reached by boat from the landing
// on the river. The landing with its round lawn deck, pontoons, white motor yacht and river boats; the restaurant court with brown decks and the
// glazed pergola; the turning circle; the long reed-thatched hall and the white house beside it; the white sails over the playground; the long
// white beach restaurant ringed by round cream canopies; lawn cabanas, the fenced pitch, two dozen shingled cabanas on the western sand, the
// thatched sunshades, the two piers (the southern with its thatched huts over the sea, the northern a deck of white parasols) and the buoys.
// Positions read off the autumn 2026 satellite pictures (tall things moved down by about 0.55 m for each metre of height); looks from the
// hotel's and travel agents' aerial and close photographs of this beach.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { area, hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, rect, type Resort, unit } from "../kundu/resort.ts";
import { parkKit, type P3 } from "./kit.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f4ee, CREAM = 0xeae3d4, TIMBER = 0x7a5436, PLANK = 0xb08a62, DARKWOOD = 0x5a3c2a, REDWOOD = 0x8a4a30;
const STRAW = 0x9d8670, SHINGLE = 0x958586, THATCH = 0x93807a, REED = 0xb29c80, STONE = 0xc4b7a2;
/** Along the shore eastwards, and out to sea. */
const ALONG: P = [0.836, 0.549], SEA: P = [0.549, -0.836];

/** Things seen from above at height `h` stand lower down the picture than they appear there. */
const lift = (p: P[], h: number): P[] => p.map(([x, y]) => [x, y - 0.55 * h]);
/** Points read as pairs. */
const pairs = (...q: number[]): P[] => Array.from({ length: q.length / 2 }, (_, i): P => [q[2 * i], q[2 * i + 1]]);

// ---- ground
/** The height the pitch is levelled to. */
const PITCH_Z = 2.6;
const FIELD = pairs(21255, 8908, 21318.6, 8949, 21348.6, 8964, 21382.3, 8906, 21292.8, 8843.6);
/** The promenade behind the sunshades (OpenStreetMap's way 1553899146) and the boardwalks over the sand. */
const PROMENADE = pairs(21338.9, 8979.9, 21346.5, 8965, 21387.4, 8899.4, 21397.6, 8905.4, 21414.6, 8916.8, 21439.9, 8935.3, 21463.6, 8952.5, 21491.6, 8972.8, 21518.5, 8992.3, 21550.4, 9015.6);
const WALKS: [P[], number][] = [
  [pairs(21416.5, 8894.1, 21425.4, 8900.2, 21451.1, 8918, 21475.9, 8934.5, 21494.5, 8947.4, 21532, 8973.3, 21568.6, 8997.7), 2],
  [pairs(21414.6, 8916.8, 21425.4, 8900.2), 2], [pairs(21439.9, 8935.3, 21451.1, 8918), 2], [pairs(21463.6, 8952.5, 21475.9, 8934.5, 21490, 8912), 2.6],
  [pairs(21481.5, 8965.4, 21494.5, 8947.4), 2], [pairs(21518.5, 8992.3, 21532, 8973.3), 2], [pairs(21397.6, 8905.4, 21431, 8853.6), 3],
  // the long walks of the eastern lawn and sand
  [pairs(21518.3, 8995, 21581.7, 9039, 21605, 9054, 21612, 9066), 2.4], [pairs(21556.3, 9019.7, 21570.3, 8999), 1.8], [pairs(21541.7, 8989.7, 21564.3, 9006.3), 1.8],
  // between and behind the cabanas of the western beach
  [pairs(21295, 8826.7, 21314, 8838), 1.8], [pairs(21317, 8830.7, 21395, 8882), 1.6],
];

// ---- buildings, as seen from above, before they are moved to their feet
/** The long reed-roofed hall behind the pitch, the white house north of it. */
const HALL = lift(pairs(21351.3, 8967.4, 21373.9, 8981, 21388, 8955, 21365.4, 8942.6), 4);
const HOUSE_W = lift(pairs(21350.4, 8979.8, 21369.4, 8990.6, 21373.2, 8983.4, 21354, 8972.3), 4), HOUSE_E = lift(pairs(21369.4, 8990.6, 21376.3, 8994.5, 21380.2, 8987, 21373.2, 8983.4), 4);
/** The beach restaurant: its long flat roof, the lower annex on the golf side. */
const REST = lift(pairs(21444.8, 8956.6, 21480.2, 8982, 21475, 8990, 21437, 8966.9), 5);
const ANNEX = lift(pairs(21437, 8966.9, 21466, 8984.7, 21463.6, 8988.6, 21434.6, 8970.8), 4);
/** The round canopies along the restaurant's sea side: centre as seen, radius, height. */
const CANOPIES: [number, number, number, number][] = [
  [21447.6, 8954.6, 2.9, 3.6], [21453.8, 8961, 6.4, 4.3], [21452.8, 8951.2, 2.6, 3.3], [21459.8, 8956.2, 3.2, 3.5], [21464.3, 8966.8, 3.6, 4.6], [21468, 8961.8, 2.8, 3.4],
  [21473.5, 8972.8, 6, 4.3], [21481, 8978.4, 3.6, 3.7], [21484.4, 8972.8, 2.7, 3.2],
];
/** The house with the grey roof west of the restaurant, its dark store on top, the slatted pergola seawards and the white wall east of it. */
const WEST = lift(pairs(21424, 8941.4, 21436, 8950.2, 21432.4, 8956, 21429.6, 8954.5, 21426.4, 8956, 21416.9, 8950.1), 4);
const STORE = lift(pairs(21429.6, 8954.7, 21436.4, 8959, 21432.6, 8964, 21426.4, 8958.4), 5);
const PERGOLA = lift(pairs(21430, 8932.6, 21442.9, 8941.4, 21436.4, 8950.2, 21424.2, 8941.2), 3);
/** The beach volleyball ground: its pale sand. */
const VOLLEY = pairs(21400, 8942, 21415, 8920, 21428.5, 8929, 21413.5, 8950.5);

// ---- sunshades and cabanas
/** Every thatched sunshade of the sand, by the dark patch of its shadow in the picture. */
const SHADES = pairs(
  21532.5, 9000.4, 21528.7, 8997.4, 21535, 8996.7, 21524.6, 8994.7, 21531.2, 8993.7, 21537.6, 8992.6, 21533.9, 8989.9, 21541, 8988.5, 21529.2, 8987.9, 21537, 8985.6, 21519.2, 8984.7, 21544.2, 8983.9, 21533, 8982.3, 21515.2, 8981.8, 21522.1, 8980.7, 21528.8, 8979.7,
  21511.2, 8978.6, 21517.9, 8977.9, 21536.6, 8977.8, 21525, 8976.4, 21507.4, 8975.5, 21514, 8974.8, 21545.3, 8973.7, 21520.6, 8973.6, 21503.1, 8972.8, 21528.1, 8971.9, 21509.6, 8971.8, 21516.7, 8970.6, 21541.4, 8970.6, 21499, 8969.9, 21505.6, 8968.8, 21523.8, 8968.5,
  21488.2, 8967.9, 21537.3, 8967.6, 21512.8, 8967.5, 21494.9, 8966.9, 21501.8, 8965.9, 21520, 8965.9, 21533.1, 8964.7, 21484.1, 8964.4, 21509, 8964.4, 21516, 8963.1, 21498, 8962.9, 21494.1, 8962.2, 21480.2, 8961.8, 21505.3, 8961.4, 21486.8, 8961, 21512.1, 8959.8,
  21476.1, 8958.9, 21525, 8958.8, 21501, 8958.3, 21482.9, 8958, 21508, 8956.8, 21520.9, 8956.1, 21497.3, 8955.2, 21479, 8954.9, 21485.6, 8954.1, 21504.1, 8953.7, 21516.8, 8953.3, 21493.1, 8952.2, 21474.5, 8952.1, 21481.5, 8951.1, 21499.8, 8950.9, 21512.7, 8950.2,
  21488.7, 8949.4, 21477.6, 8948, 21496.2, 8947.9, 21460.4, 8947.7, 21508.5, 8947.3, 21485.2, 8946, 21491.9, 8944.8, 21504.3, 8944.6, 21456.7, 8944.3, 21463, 8943.5, 21480.8, 8943.3, 21487.9, 8941.8, 21500.4, 8941.7, 21459, 8940.5, 21466, 8939.6, 21448, 8938.7,
  21496, 8938.7, 21483.9, 8938.6, 21455.1, 8937.6, 21461.8, 8936.7, 21491.7, 8936.3, 21444.1, 8935.3, 21469.1, 8935.1, 21451, 8934.7, 21404.2, 8933.8, 21457.8, 8933.7, 21487.8, 8933, 21447.2, 8931.6, 21465.9, 8931.6, 21472.4, 8930.5, 21453.9, 8930.3, 21436, 8929.6,
  21407.9, 8929, 21461.1, 8928.8, 21443.1, 8928.5, 21449.7, 8927.5, 21468.4, 8927.5, 21457.2, 8925.9, 21476.3, 8924.9, 21444.1, 8924.8, 21464.5, 8924.3, 21427.7, 8924, 21453, 8922.8, 21435.3, 8922.5, 21460.4, 8921.6, 21424.3, 8920.5, 21407.8, 8920.3, 21430.7, 8919.7,
  21449.6, 8919.6, 21468.1, 8919.2, 21437.6, 8918.5, 21456.4, 8918.3, 21419.6, 8917.8, 21426.7, 8916.6, 21445.2, 8916.6, 21463.8, 8916.3, 21433.7, 8915.6, 21452.2, 8915.5, 21422.5, 8913.7, 21441.3, 8913.4, 21459.6, 8913.4, 21429.3, 8912.7, 21448.1, 8912.5, 21425.5, 8909.6,
  21444, 8909.3, 21417.3, 8909.2, 21451.5, 8907.7, 21433.1, 8907.6, 21440, 8906.5, 21447.5, 8904.7, 21429.4, 8904.3, 21435.9, 8903.6, 21425.1, 8901.7, 21443.3, 8901.5, 21432.3, 8900.4, 21439.1, 8899, 21421, 8898.7, 21428, 8897.6, 21435.1, 8896, 21417, 8895.6,
  21424.4, 8894.3, 21430.9, 8893.3, 21420, 8891.6, 21427.2, 8890.3, 21423.1, 8887.6);
/** The white square cabanas, by their roofs: on the lawn behind the promenade, and the row of them on the sand before it. */
const LAWN_CABANAS = pairs(
  21498, 8999.2, 21503.8, 8996.3, 21509.9, 9000.5, 21510.2, 8993.7, 21516.1, 8998.2, 21503.1, 9003.1, 21509.8, 9007, 21515.3, 9004.7, 21515.2, 9010.7, 21521.5, 9008.5, 21522.1, 9002.5, 21521.5, 9014.8, 21528, 9006.9, 21527.2, 9018.8, 21534, 9017.1,
  21533.9, 9010.6, 21533.5, 9022.7, 21539.4, 9020.9, 21539.3, 9014.8, 21539.2, 9027.1, 21546.5, 9020.1, 21545.2, 9030.6, 21544.6, 9024.9, 21498.6, 8993, 21503.8, 8989.5);
const SAND_CABANAS = pairs(21493.1, 8972.8, 21496.5, 8975.3, 21499.9, 8977.8, 21503.1, 8980, 21507.3, 8983.1, 21510.5, 8985.3, 21514.4, 8988, 21518.3, 8990.8);
/** The shingled cabanas of the western beach, by the shadow of each roof: the back row, the front one. */
const HUTS_WEST = pairs(
  21315.7, 8838.6, 21321.5, 8843.4, 21327.9, 8847.6, 21334.9, 8852, 21341.4, 8856.7, 21348, 8861.2, 21355.2, 8866.2, 21363.5, 8869.9, 21369.4, 8876.2, 21382, 8884.8, 21389.2, 8889.9, 21395.9, 8894.9,
  21310.2, 8823.4, 21317.1, 8828.3, 21324.1, 8832.8, 21330.2, 8837.2, 21336.7, 8841.5, 21343.6, 8846.1, 21350.7, 8850.6, 21357.6, 8855.7, 21364.5, 8859.9, 21370.8, 8864.6, 21377.5, 8869.2, 21384.6, 8873.9, 21391, 8878.5, 21396.9, 8882.6);

// ---- the piers: the southern one's walk runs from the sand to its end; the northern deck's outline and its white parasols, as seen
const SOUTH: P = [21431.6, 8852.2], SOUTH_A: P = [0.515, -0.857], SOUTH_DECK = 1.6, NORTH_DECK = 1.9;
const NORTH = lift(pairs(21488.3, 8906, 21514.8, 8869.5, 21529.3, 8880, 21502.5, 8916.3), 2);
const PARASOLS = pairs(
  21502.3, 8914, 21503.9, 8911.4, 21505.6, 8909.1, 21502.7, 8906, 21491.2, 8905.6, 21499.5, 8905.6, 21496.5, 8905, 21504.4, 8903.7, 21492.9, 8903.3, 21500.9, 8903.3, 21498, 8902.7, 21494.5, 8900.9, 21502.8, 8901, 21499.9, 8900.3, 21512.4, 8899.7,
  21507.6, 8899.3, 21496.1, 8898.7, 21504.4, 8898.6, 21501.9, 8898.1, 21497.9, 8896.2, 21503.2, 8895.9, 21516.9, 8894.2, 21499.6, 8893.9, 21518.7, 8891.6, 21501.3, 8891.4, 21514.8, 8889.5, 21520.4, 8889.4, 21522.1, 8886.9, 21516.6, 8887.1, 21513.3, 8886.4,
  21505.8, 8885.7, 21518.3, 8884.8, 21523.9, 8884.5, 21515.1, 8884, 21511.9, 8883.7, 21507.4, 8883.4, 21520, 8882.5, 21525.5, 8882.2, 21516.9, 8881.6, 21509.1, 8880.9, 21518.7, 8879.3, 21510.8, 8878.3, 21517.2, 8876.9, 21524.1, 8876.7);

// ---- the river side
/** The water of the Acısu inside the zone, its surface half a metre over the sea, and the low land along it. */
const WATER = pairs(21225, 8874, 21237, 8886, 21245, 8894, 21249, 8911, 21256, 8922, 21267, 8936, 21275, 8948, 21283, 8953, 21286, 8963, 21287, 8976, 21280, 8979, 21282, 8987, 21293, 8996, 21298.5, 9001, 21301, 9012, 21302, 9022, 21306, 9030, 21309, 9046, 21313, 9064, 21240, 9066, 21222, 9000);
const BANK = pairs(21277, 8950, 21284, 8955, 21289, 8966, 21290, 8976, 21284, 8982, 21295, 8996, 21301, 9004, 21304, 9022, 21308, 9029, 21316, 9029, 21325, 9020, 21328, 9000, 21326, 8976, 21314, 8958, 21302, 8946, 21280, 8933, 21272, 8940);
/** The round lawn deck on the river, the reddish-brown decks of the restaurant court and the garden inside them. */
const LAWN_DECK = arc([21291.3, 9033.4], 1, 0, 345, 23).map(([x, y]): P => [21291.3 + (x - 21291.3) * 8.2, 9033.4 + (y - 9033.4) * 9.6]);
const DECKS = pairs(21304.2, 9020.8, 21310.7, 9025.2, 21317.6, 9025, 21312.2, 9021.2, 21319.5, 9010, 21322.5, 9015, 21326, 9015, 21333.8, 9000, 21331.7, 8997, 21324.5, 9009.7, 21317.2, 9005.5, 21308.8, 9018.5, 21304.5, 9020);
/** The island of the turning circle. */
const ISLAND = pairs(21343.3, 9007, 21351.3, 9005, 21355.7, 8997.7, 21355.3, 8993.7, 21351.3, 8989, 21343.3, 8984.3, 21340.7, 8985, 21339.3, 8989.7, 21338.7, 8995.7, 21339.3, 9002.3);
/** Planting one can see into: the banks of the river, the grove beside the pitch, the court's shrubs. */
const GROVE = pairs(21368, 8948.5, 21375.5, 8950.5, 21394, 8917.5, 21386, 8912.5, 21375, 8928);
const BANKS: P[][] = [
  pairs(21263, 8914, 21270, 8930, 21277, 8934, 21285, 8948, 21282, 8955, 21274, 8950, 21262, 8922),
  pairs(21302, 9031, 21312, 9029, 21318, 9044, 21321, 9062, 21308, 9062, 21303, 9046),
];

export const delta: Resort = {
  name: "Titanic Deluxe Beach", zone: ZONES.delta,
  lamps: [PROMENADE.slice(2), pairs(21519, 8998, 21580, 9040), pairs(21340, 8984, 21330, 9012, 21316, 9030), pairs(21317, 8830.7, 21395, 8882), pairs(21376.5, 8951, 21396, 8918), pairs(21383, 8988, 21416, 8988, 21428, 8962), pairs(21347, 8966, 21385, 8905), pairs(21296, 8976, 21320, 8967)],
  palms: [
    // along the restaurant's front, the promenade and the lawn
    ...pairs(21445.5, 8949.5, 21458, 8952, 21469, 8958.5, 21478, 8964.5, 21486, 8970, 21443.7, 8922.7, 21494, 8957, 21528, 8985, 21491, 8979, 21522, 9000, 21535, 9004, 21547, 9012),
    // the palms of the eastern end, each where its long shadow begins
    ...pairs(21555.7, 9023.7, 21563.7, 9028.3, 21581, 9035.7, 21596.7, 9045.7, 21598, 9061, 21604, 9059.7, 21611, 9058, 21551.7, 9013.7, 21646, 9080, 21625, 9078, 21619, 9072.7, 21627, 9070.7, 21625, 9064, 21616, 9056, 21622, 9060.7, 21610, 9057, 21603, 9060, 21609.7, 9068.7, 21650, 9093.5),
    // the grove beside the pitch, the turning circle
    ...pairs(21372, 8946, 21377, 8944.5, 21375.5, 8939.5, 21380.5, 8937, 21379, 8933, 21383.5, 8931, 21382, 8926.5, 21387, 8924.5, 21385.5, 8920, 21390, 8917.5, 21374.5, 8934, 21341.5, 9003, 21340.5, 8997.5, 21348, 8991),
  ],
  tree: (x, y, r, k) => (BANKS.some(p => inside(p, x, y)) ? (r < 1.5 ? "bush" : k < 0.5 ? "pine" : "leaf") : inside(GROVE, x, y) ? (r < 1.6 ? "bush" : "palm") : null),

  ground({ paint, way, ring, level }) {
    level(BANK, 1.3, 5); level(WATER, 0.5, 1); level(FIELD, PITCH_Z, 4);
    paint(ZONES.delta, C.SAND);
    // the land behind the beach: the river side's trodden earth, the courts
    paint(ccw(pairs(21240, 8905, 21255, 8908, 21318.6, 8949, 21348.6, 8964, 21382.3, 8906, 21397.6, 8905.4, 21463.6, 8952.5, 21491.6, 8972.8, 21518.5, 8992.3, 21545, 9012, 21525, 9024, 21500, 9012, 21470, 8998, 21400, 8993, 21374, 8998, 21350, 9010,
      21336, 9014, 21327, 9030, 21322, 9064, 21298, 9064, 21294, 9046, 21300, 9030, 21296, 9010, 21294, 8992, 21284, 8976, 21276, 8950, 21262, 8928)), C.LOOSE);
    paint(FIELD, C.SOIL);
    // the trampled sand beyond the pitch's western fence
    paint(ccw(pairs(21226, 8886, 21253, 8906, 21290, 8843, 21256, 8826, 21232, 8838)), C.LOOSE);
    paint(ccw(WATER), C.POND);
    // the tracks along the pitch
    way(pairs(21254, 8912, 21298, 8946, 21320, 8957, 21336, 8968), 3.2, C.CONCRETE); way(pairs(21349, 8968, 21385, 8903), 4, C.CONCRETE); way(pairs(21305, 8952, 21322, 8978), 3, C.CONCRETE);
    way(pairs(21346.5, 8965, 21326.7, 8965.9, 21321.8, 8965, 21295, 8975, 21287.5, 8978), 2.6, C.CONCRETE);
    // the service road down to the turning circle and round it: pale concrete, over the asphalt the roads lay
    for (const q of thick(pairs(21325.6, 9028.4, 21335.1, 9010.9, 21336.8, 9005.4, 21334.9, 8994.6, 21336.3, 8981.9, 21343.7, 8980, 21356.6, 8989.7, 21359.9, 8995.5, 21357.7, 9002.2, 21349.9, 9008.4, 21335.1, 9010.9), 6, true)) paint(q, C.CONCRETE, o => o !== C.SEA && o !== C.POND);
    // (over the asphalt that the road lays inside the circle)
    paint(ISLAND, C.BARK, o => o === C.ASPHALT || o === C.LOOSE || o === C.SAND); paint(offset(ccw(ISLAND), -2.2), C.GARDEN); ring(ISLAND, 0.5, C.RIM);
    // the restaurant court by the river
    paint(ccw(DECKS), C.BARK);
    paint(ccw(pairs(21312.2, 9022, 21317.6, 9025, 21327, 9025, 21333.5, 9003, 21326, 9015, 21322.5, 9015, 21319.5, 9010)), C.LAWN);
    way(pairs(21298, 9029, 21313, 9028, 21327, 9027.5), 3, C.KORDON);
    paint(ccw(pairs(21314, 9029, 21319, 9043, 21324, 9037, 21325, 9030)), C.GRAVEL);
    // the boat yard on the bank: concrete slabs
    paint(ccw(pairs(21279.7, 8953.7, 21283.3, 8961.3, 21288.7, 8964.7, 21297.3, 8958.3, 21296, 8951.7, 21303.3, 8947, 21290, 8939.7, 21280, 8933, 21274, 8937.7, 21279.3, 8949)), C.CONCRETE);
    paint(ccw(pairs(21299, 8964, 21303, 8973, 21314, 8969, 21312, 8956, 21304, 8955)), C.LAWN);
    // the playground court under its sails, the shrubs round it, the lawns
    paint(ccw(pairs(21381, 8989, 21416, 8990, 21425, 8978, 21419, 8959, 21411, 8950, 21401, 8955, 21389, 8955, 21382, 8968)), C.EARTH);
    paint(ccw(pairs(21416, 8992, 21424, 8993, 21432, 8975, 21427, 8970, 21423, 8981)), C.GARDEN);
    paint(ccw(pairs(21428, 8990, 21447, 8991, 21440, 8981, 21434, 8973)), C.LAWN);
    way(pairs(21424.5, 8992, 21428, 8981, 21436, 8968, 21448, 8952), 3, C.KORDON);
    paint(ccw(pairs(21381, 8953, 21389, 8956, 21401, 8955, 21410, 8948, 21400, 8942, 21415, 8920, 21411, 8914, 21398, 8920, 21394, 8922)), C.LAWN);
    paint(GROVE, C.LAWN);
    way(pairs(21376.5, 8951, 21396, 8918), 3.4, C.PLAZA);
    paint(VOLLEY, C.KORDON);
    // the restaurant's terrace and the walk down to the sand
    paint(ccw(pairs(21441, 8955, 21446, 8945, 21461, 8951, 21488, 8968, 21490, 8979, 21482, 8985, 21475, 8990)), C.PLAZA);
    // the lawn of the white cabanas
    paint(ccw(pairs(21482, 8981, 21492, 8973, 21518.5, 8993.5, 21548, 9014, 21581, 9038, 21604, 9055, 21610, 9068, 21590, 9066, 21560, 9046, 21525, 9024, 21500, 9012, 21478, 9001)), C.LAWN);
    paint(ccw(pairs(21590, 9064, 21610, 9070, 21637, 9081, 21655, 9096, 21638, 9096, 21615, 9082)), C.GARDEN);
    paint(ccw(pairs(21440, 8990.5, 21468, 8994.5, 21473, 8991, 21466, 8987, 21449, 8976, 21440, 8980)), C.LAWN);
    way(pairs(21470, 8998, 21491, 8975), 3, C.KORDON);
    // the western beach: the strip of grass behind the cabanas, the bar's terrace and its yellow sand
    paint(ccw(pairs(21308.3, 8848.7, 21348.3, 8874, 21354.3, 8869.5, 21314, 8842)), C.GROVE);
    paint(ccw(pairs(21362, 8875, 21377, 8884, 21381, 8894, 21372, 8890, 21364, 8884)), C.KORDON);
    paint(ccw(pairs(21354.5, 8871, 21359, 8866.5, 21367, 8871.5, 21362.5, 8876)), C.OCHRE);
    way(PROMENADE.slice(0, 3), 3, C.CONCRETE); way(PROMENADE.slice(2), 2.8, C.KORDON);
    for (const [l, w] of WALKS) way(l, w, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, add, heightAt, on, person, crowd, palm, plain, car, tree, lounger, bush, rooms } = s;
    const { bar } = parkKit(s);
    const z = (q: P) => heightAt(...q), mean = (p: P[]) => p.reduce((t, q) => t + z(q), 0) / p.length;

    /** A thatched sunshade, straw on a timber pole, with two cushioned loungers that look to the sea. */
    const thatch = (q: P, seed: number) => {
      if (!on(q)) return; const g = z(q);
      turn(...q, [[g, 0.09], [g + 2.2, 0.09]], 0x6d4a32);
      turn(...q, [[g + 1.95, 1.45], [g + 2.12, 1.4], [g + 2.8, 0.14], [g + 3.05, 0.06]], hash(seed, 1) < 0.5 ? STRAW : 0xa89178);
      for (const e of [-1.15, 1.15]) {
        const x = q[0] + ALONG[0] * e + SEA[0] * 0.55, y = q[1] + ALONG[1] * e + SEA[1] * 0.55;
        box(x, y, SEA, 2, 0.75, g, g + 0.3, plain(0x8a6040, 0xa87c54));
        box(x + SEA[0] * 0.22, y + SEA[1] * 0.22, SEA, 1.45, 0.68, g + 0.3, g + 0.46, plain(CREAM, WHITE));
        box(x - SEA[0] * 0.72, y - SEA[1] * 0.72, SEA, 0.42, 0.68, g + 0.3, g + 0.75, plain(CREAM, WHITE));
      }
      if (hash(seed, 2) < 0.07) person(q[0] + SEA[0] * 2.4, q[1] + SEA[1] * 2.4, seed);
    };
    for (const [i, [x, y]] of SHADES.entries()) thatch([x + 1.7, y - 1.9], 6100 + i);

    /** A white cabana: four posts, a flat slatted roof under white cloth, curtains tied at the posts, a day bed. */
    const whiteCabana = (q: P, seed: number) => {
      if (!on(q)) return; const g = z(q);
      box(...q, ALONG, 2.9, 2.9, g, g + 0.22, plain(0xd8d2c4, 0xc9c0ae));
      for (const e of [-1.25, 1.25]) for (const f of [-1.25, 1.25]) { const w: P = [q[0] + ALONG[0] * e + SEA[0] * f, q[1] + ALONG[1] * e + SEA[1] * f]; box(...w, ALONG, 0.3, 0.3, g + 0.2, g + 2.5, plain(WHITE)); }
      box(q[0] - SEA[0] * 1.2, q[1] - SEA[1] * 1.2, ALONG, 2.4, 0.14, g + 0.5, g + 2.3, plain(0xeeeae0, WHITE, { airy: true }));
      prism(rect(q, ALONG, 3, 3), g + 2.5, g + 2.72, plain(0xe8e4da, 0xfbfaf6));
      prism(rect(q, ALONG, 2.2, 2.2), g + 2.72, g + 2.8, plain(0xe8e4da, hash(seed, 3) < 0.5 ? 0xf0ece2 : 0xf8f6f0));
      box(...q, SEA, 2, 1.8, g + 0.22, g + 0.6, plain(0xb99a74, 0xf4efe4));
      if (hash(seed, 4) < 0.15) person(q[0] + SEA[0] * 2.2, q[1] + SEA[1] * 2.2, seed);
    };
    for (const [i, [x, y]] of LAWN_CABANAS.entries()) whiteCabana([x, y - 1.5], 6300 + i);
    for (const [i, [x, y]] of SAND_CABANAS.entries()) { whiteCabana([x, y - 1.5], 6350 + i); lounger([x + SEA[0] * 3.6, y - 1.5 + SEA[1] * 3.6], SEA); }

    // ---- the western beach: timber decks with a railing, four posts, a pointed roof of grey shingles, curtains, the bed, two loungers seawards
    for (const [i, [x, y]] of HUTS_WEST.entries()) {
      const q: P = [x + 2.3, y - 3.7]; if (!on(q)) continue; const g = z(q), at = (a: number, b: number): P => [q[0] + ALONG[0] * a + SEA[0] * b, q[1] + ALONG[1] * a + SEA[1] * b];
      prism(rect(at(0, 1.2), SEA, 6.4, 4), g - 0.2, g + 0.45, plain(0x5d4030, 0x8d6c52));
      for (const e of [-1.6, 1.6]) for (const f of [-1.6, 1.6]) rod(at(e, f), g + 0.4, at(e, f), g + 2.9, 0.13, DARKWOOD);
      for (const e of [-1.9, 1.9]) { box(...at(e, -0.1), SEA, 3.4, 0.14, g + 0.9, g + 1.15, plain(DARKWOOD, DARKWOOD, { airy: true })); for (let f = -1.6; f <= 1.6; f += 0.8) rod(at(e, f), g + 0.45, at(e, f), g + 0.95, 0.06, DARKWOOD); }
      for (const e of [-1.55, 1.55]) box(...at(e, -1.55), ALONG, 0.55, 0.3, g + 0.6, g + 2.7, plain(0xf2efe8, WHITE, { airy: true }));
      prism(rect(q, ALONG, 4.3, 4.3), g + 2.75, g + 2.95, { roof: Roof.HIP, slope: 0.62, wc: 0x6d5a50, rc: SHINGLE });
      turn(...q, [[g + 4.25, 0.16], [g + 4.7, 0.05]], DARKWOOD);
      box(...at(0, -0.3), SEA, 2.2, 2, g + 0.45, g + 0.85, plain(0xc9bda8, CREAM));
      // two white loungers at the deck's sea end, clear of the roof
      for (const e of [-0.9, 0.9]) box(...at(e, 3.5), SEA, 1.9, 0.9, g + 0.45, g + 0.95, plain(CREAM, WHITE));
      // the pale board walk that leads to each along its side
      box(q[0] - ALONG[0] * 2.7 + SEA[0] * 0.8, q[1] - ALONG[1] * 2.7 + SEA[1] * 0.8, SEA, 7, 1, g - 0.1, g + 0.08, plain(0xd9cfbc, 0xece4d4));
      if (i % 5 === 2) person(...at(2.6, 2.6), 6400 + i);
    }
    // loungers set out before the cabanas, and the one sunshade near the water
    for (const [i, q] of pairs(21342, 8835.4, 21344.3, 8837, 21365.6, 8848.3, 21368, 8849.8, 21383.2, 8862, 21385.2, 8863.4, 21391.5, 8866.6).entries()) lounger(q, SEA, i % 2 ? WHITE : CREAM);
    thatch([21382.8, 8848], 6450);

    // ---- the bar of the western beach: two shingled roofs on timber, the cream terrace with its round seats, the hut at the walk's end
    for (const [q, h] of [[pairs(21350.7, 8877.2, 21358, 8881.6, 21360.8, 8877.2, 21353.5, 8872.6), 3], [pairs(21358, 8881.6, 21363.6, 8885, 21366.4, 8880.6, 21360.8, 8877.2), 3.4]] as [P[], number][]) {
      const g = mean(q), p = ccw(q); prism(offset(p, -0.5), g - 0.3, g + h - 0.5, { wall: Wall.PLAIN, wc: 0x9a7254, rc: 0x8a7a70 }); prism(p, g + h - 0.3, g + h, { roof: Roof.HIP, slope: 0.4, wc: 0x6d5a50, rc: SHINGLE });
    }
    for (const q of pairs(21366, 8880.5, 21370.5, 8884, 21374.5, 8888.5, 21369, 8886.5, 21377.5, 8890.5)) if (on(q)) { const g = z(q); turn(...q, [[g, 1.1], [g + 0.5, 1.05]], CREAM); turn(...q, [[g + 0.5, 0.45], [g + 0.75, 0.4]], WHITE); }
    for (let k = 0; k < 22; k++) { const q: P = [21363 + hash(k, 6480) * 17, 8877 + hash(k, 6481) * 15]; if (!on(q) || s.classAt(...q) !== C.KORDON) continue; const g = z(q); box(...q, k % 3 ? ALONG : SEA, 1.7, 0.8, g, g + 0.45, plain(CREAM, k % 4 ? CREAM : WHITE)); if (k % 3 === 0) box(q[0] + 1.3, q[1] - 0.6, ALONG, 0.8, 0.8, g, g + 0.4, plain(TIMBER, PLANK)); }
    for (const q of pairs(21372, 8884.5, 21376.5, 8886.5)) if (on(q)) { const g = z(q); rod(q, g, q, g + 2.8, 0.09, 0xd9d4ca); turn(...q, [[g + 2.6, 2.1], [g + 2.9, 1.9], [g + 3.2, 0.1]], CREAM); }
    /** A small timber hut with a pointed shingle roof. */
    const kiosk = (q: P, u: P, l: number, w: number, h: number, wall = 0x9a6a42, roof = SHINGLE) => {
      if (!on(q)) return; const g = z(q);
      prism(rect(q, u, l - 0.7, w - 0.7), g - 0.3, g + h - 0.25, { wall: Wall.PLAIN, wc: wall, rc: roof });
      for (const c of rect(q, u, l - 0.6, w - 0.6)) rod(c, g, c, g + h - 0.2, 0.11, DARKWOOD);
      prism(rect(q, u, l, w), g + h - 0.25, g + h, { roof: Roof.HIP, slope: 0.55, wc: 0x6d5a50, rc: roof });
    };
    kiosk([21383.8, 8894.2], ALONG, 6.2, 5.6, 3.1);
    // ---- the huts where the southern walk begins, the drink stand, the planter and the white bench at the grove's end
    kiosk([21396.4, 8902], ALONG, 6, 4.6, 3.1); kiosk([21406.6, 8903.4], SOUTH_A, 6.4, 5, 3.2); kiosk([21403.6, 8909.2], SOUTH_A, 4.2, 4, 2.9, 0x8a5c3a, 0x7d6c6a); kiosk([21401.4, 8916.6], ALONG, 3.6, 3.2, 2.7);
    kiosk([21417.6, 8907], ALONG, 3.4, 3, 2.6, 0xb4743c, 0x7a5a48); box(21419.4, 8904.8, ALONG, 3, 0.8, z([21419.4, 8904.8]), z([21419.4, 8904.8]) + 1.1, plain(WHITE));
    box(21391.8, 8911.4, ALONG, 4, 0.9, z([21391.8, 8911.4]), z([21391.8, 8911.4]) + 0.8, plain(WHITE, 0xfbfaf6));
    for (let k = 0; k < 9; k++) bush(21389.6 + k * 0.82, 8905.6 + k * 0.52, 0.8, 6500 + k);
    for (const q of pairs(21410.6, 8923.5, 21404.4, 8923)) if (on(q)) box(...q, ALONG, 2.4, 2.4, z(q), z(q) + 0.35, plain(WHITE, 0x9a8a78));
    // the wooden drink stands among the sunshades, the lifeguards' chairs
    for (const q of pairs(21434, 8916, 21475, 8941, 21515, 8966)) kiosk(q, ALONG, 2.6, 2.2, 2.4, 0xc07c38, 0x8a6a52);
    for (const q of pairs(21470, 8919, 21407, 8883, 21521, 8953)) if (on(q)) { const g = z(q); for (const e of [-0.7, 0.7]) for (const f of [-0.7, 0.7]) rod([q[0] + e, q[1] + f], g, [q[0] + e * 0.6, q[1] + f * 0.6], g + 2.2, 0.1, 0xd9d4ca); box(...q, ALONG, 1.4, 1.4, g + 2.2, g + 2.4, plain(TIMBER)); box(q[0] - SEA[0] * 0.6, q[1] - SEA[1] * 0.6, ALONG, 1.4, 0.2, g + 2.4, g + 3.3, plain(0xd23b2e)); person(...q, 6550); }

    // ---- the lawn between the grove and the volleyball ground: two sunbeds, the net of the court
    { const a: P = [21408.4, 8932.6], b: P = [21419.4, 8939.8], g = z([21414, 8936]); for (const q of [a, b]) rod(q, g - 0.2, q, g + 2.5, 0.12, 0xf0c33c); for (const h of [1.6, 2, 2.4]) rod(a, g + h, b, g + h, 0.05, WHITE);
      for (const [i, q] of pairs(21410, 8928, 21418, 8931, 21415, 8942, 21421, 8936).entries()) person(...q, 6560 + i); }
    // the low white wall and the fence before the court, the benches
    walk(pairs(21400.4, 8942.6, 21413.8, 8951), 2, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.05, 0.3, z([x, y]) - 0.3, z([x, y]) + 0.7, plain(WHITE)));

    // ---- the reed-roofed hall: stone walls, timber doors, a deep thatch with a shaggy edge
    { const p = ccw(HALL), g = mean(p);
      prism(offset(p, -1), g - 0.8, g + 3.5, { wall: Wall.STONE, wc: STONE, rc: 0x8a7a68 });
      prism(offset(p, 0.3), g + 3.1, g + 3.5, plain(0x8a7258, 0x9a8468));
      prism(p, g + 3.5, g + 3.8, { roof: Roof.HIP, slope: 0.07, wc: 0x8a7258, rc: THATCH });
      // the battens that hold the reed mats down run along its length
      { const [o, , , d] = HALL, along = unit(HALL[0], HALL[3]), l = Math.hypot(d[0] - o[0], d[1] - o[1]), w: P = [HALL[1][0] - o[0], HALL[1][1] - o[1]], wide = Math.hypot(...w);
        for (let c = 3.4; c < wide - 2; c += 4) { const t = c / wide, q: P = [o[0] + w[0] * t + along[0] * l / 2, o[1] + w[1] * t + along[1] * l / 2], h = g + 3.8 + Math.min(c, wide - c) * 0.07; box(...q, along, l - 7, 0.24, h, h + 0.1, plain(0x6f5c52, 0x74615a)); } }
      walk([...p, p[0]], 0.9, 0.4, (x, y, dx, dy, at) => { if (dx > 0.15) box(x, y, [dx, dy], 0.55, 0.3, g + 2.7 + hash(Math.round(at * 3), 6570) * 0.5, g + 3.6, plain(0x93795e)); });
      // doors and windows of the two faces one sees
      walk([...p, p[0]], 4.2, 2.4, (x, y, dx, dy) => { if (dx > 0.15) box(x - dy * 0.95, y + dx * 0.95, [dx, dy], 2.2, 0.2, g, g + 2.6, plain(DARKWOOD, DARKWOOD, { neon: hash(Math.round(x * 3), 6571) < 0.6 ? 0xffc870 : undefined })); });
    }
    // ---- the white house beside it: the grey roof inside a white rim, the flat pale wing
    { const p = ccw(HOUSE_W), g = mean(p); prism(p, g - 0.8, g + 4, { wall: Wall.PLAIN, wc: WHITE, rc: 0xf1eee8 }); prism(offset(p, -0.9), g + 4, g + 4.2, plain(0xd9d5cd, 0x8f8a88));
      walk(p.concat([p[0]]), 3.2, 1.8, (x, y, dx, dy) => { if (dx > 0.15) box(x + dy * 0.1, y - dx * 0.1, [dx, dy], 1.7, 0.16, g + 0.8, g + 2.6, plain(0x4b5c69, 0x4b5c69, { airy: true, neon: hash(Math.round(x * 5 + y), 6575) < 0.5 ? 0xffd48a : undefined })); });
      const q = ccw(HOUSE_E), h = mean(q); prism(q, h - 0.8, h + 3.3, { wall: Wall.PLAIN, wc: WHITE, rc: 0xc9c0b2 }); box(21371, 8985.4, [0.87, 0.49], 2.4, 1.6, h + 3.3, h + 3.9, plain(0xb9bec1)); }

    // ---- the beach restaurant: white walls of glass to the sea, a pale flat roof in a white rim, the open end with its columns
    { const p = ccw(REST), g = mean(p), H = 4.8, u = unit(REST[0], REST[1]), n: P = [-u[1], u[0]], len = Math.hypot(REST[1][0] - REST[0][0], REST[1][1] - REST[0][1]), deep = 12.6;
      const at = (a: number, b: number): P => [REST[0][0] + u[0] * a + n[0] * b, REST[0][1] + u[1] * a + n[1] * b];
      // the closed part, and the pergola end where diners sit in the open
      prism(ccw([at(0, 0.3), at(len - 8, 0.3), at(len - 8, deep - 0.3), at(0, deep - 0.3)]), g - 0.8, g + H - 0.6, { wall: Wall.CURTAIN, wc: 0x93a7ae, rc: CREAM, floor: 4.2, neon: 0xb98a4e });
      rooms([at(0, 0.3), at(len - 8, 0.3)], g + 0.6, 1, 4, 3.4, 0.8);
      for (let a = 0; a <= len - 8; a += 4.4) box(...at(a, 0.2), u, 0.45, 0.45, g, g + H - 0.6, plain(WHITE));
      for (let a = len - 8; a <= len; a += 4) for (const b of [0.4, deep / 2, deep - 0.4]) rod(at(Math.min(a, len - 0.3), b), g - 0.2, at(Math.min(a, len - 0.3), b), g + H - 0.6, 0.24, WHITE);
      for (let k = 0; k < 6; k++) s.table(at(len - 6.4 + (k % 3) * 2.6, 3 + Math.floor(k / 3) * 4.6), 0xf4efe4, 0.6, 0x9a6a42);
      prism(p, g + H - 0.6, g + H, plain(WHITE, 0xf4f2ee));
      prism(offset(p, -0.55), g + H, g + H + 0.06, plain(0xbab7b4, 0xbfbcb9));
      // lower annex with the air handlers, on the golf side
      const q = ccw(ANNEX); prism(q, g - 0.8, g + 3.6, { wall: Wall.PLAIN, wc: WHITE, rc: 0xd8d4cc }); s.plant(q, g + 3.6, 9, 6600);
      for (let k = 0; k < 7; k++) { const w = at(3 + k * 4.2, deep + 1.8 + (k % 2)); box(...w, u, 1.3, 1, g + 3.6, g + 4.3, plain(k % 3 ? 0x6d675e : 0xf1eee6)); }
      // the planting along its western end
      walk([at(-1.4, 0), at(-1.4, deep)], 1.6, 0.8, (x, y, _dx, _dy, t) => bush(x, y, 0.85, 6610 + Math.round(t))); }
    // the round canopies on their white stems: pale discs with spokes, wound with light by night, tables beneath
    for (const [i, [x, y, seen, h]] of CANOPIES.entries()) {
      const q: P = [x, y - 0.55 * h], r = seen * 1.12; if (!on(q)) continue; const g = z(q);
      rod(q, g, q, g + h, 0.22, WHITE);
      // its rim is lit from below by night
      add({ k: "lathe", x: q[0], y: q[1], prof: [[g + h - 0.22, r], [g + h, r]], tex: Tex.PLAIN, c: 0xdccdb2, seed: i, neon: 0xc99a58 });
      turn(...q, [[g + h, r], [g + h + 0.1, r * 0.96], [g + h + 0.42, 0.25]], i % 2 ? 0xeee3cc : 0xe8dcc3);
      for (let k = 0; k < 10; k++) { const a = k * 0.6283 + i; bar([q[0], q[1], g + h + 0.5], [q[0] + Math.cos(a) * r * 0.97, q[1] + Math.sin(a) * r * 0.97, g + h + 0.1], 0.07, 0xd8cdb6); }
      for (let k = 0; k < 8; k++) { const a = k * 0.785 + i * 0.4; bar([q[0] + Math.cos(a) * r * 0.82, q[1] + Math.sin(a) * r * 0.82, g + h - 0.35], [q[0] + Math.cos(a) * r * 0.82, q[1] + Math.sin(a) * r * 0.82, g + h - 0.25], 0.14, 0xf2d9a0, 0xffcf7a); }
      if (r > 3) for (let k = 0; k < 5; k++) { const a = k * 1.257 + i * 0.7, w: P = [q[0] + Math.cos(a) * r * 0.66, q[1] + Math.sin(a) * r * 0.66]; if (s.clear(...w, 0.8)) s.table(w, 0xd9c8a8, a, 0x9a6a42); }
    }

    // ---- the house west of the restaurant: white walls, grey flat roof, the dark store that stands higher, the slatted pergola seawards
    { const p = ccw(WEST), g = mean(p); prism(p, g - 0.8, g + 4, { wall: Wall.STONE, wc: 0xe4ded0, rc: 0xe9e6de }); prism(offset(p, -0.6), g + 4, g + 4.08, plain(0xbab7b4, 0xc2bfbb));
      const q = ccw(STORE); prism(q, g + 2, g + 5.2, { wall: Wall.PLAIN, wc: 0xd9d3c6, rc: 0x8a7c7a });
      s.slats(PERGOLA, 3, 0x8f7a68, 1); const t = ccw(PERGOLA), h = mean(t);
      for (let k = 0; k < 6; k++) s.table([21427.5 + (k % 3) * 4 + Math.floor(k / 3) * -2.4, 8937.5 + (k % 3) * 2.6 + Math.floor(k / 3) * 3.6 - 1.6], WHITE, 0.6);
      for (const c of t) rod(c, h, c, h + 3, 0.18, DARKWOOD); }
    walk(lift(pairs(21435.6, 8956.6, 21446.2, 8942.2), 3), 2.2, 1.1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.25, 1.5, z([x, y]) - 0.4, z([x, y]) + 2.6, plain(0xf1eee6, WHITE)));
    box(21433.6, 8948, [0.55, -0.836], 14, 0.3, z([21433.6, 8948]), z([21433.6, 8948]) + 0.9, plain(WHITE));
    // the generators and the car beside the golf path
    for (const [x, y, l, w, h, c] of [[21437.8, 8983.6, 3.6, 2.4, 2.2, 0x6d6a66], [21440.6, 8984.8, 2, 2, 1.6, 0xd9dcdb], [21436.6, 8981, 1.6, 1.2, 1.2, WHITE]]) box(x, y, [0.87, 0.49], l, w, z([x, y]), z([x, y]) + h, plain(c));
    car(21427, 8988, [0.45, -0.89], 6620, 0x3a4350);
    // hedge and fence north of the playground, shrubs round it
    s.hedge(pairs(21383, 8990.6, 21398, 8992.4, 21414, 8991.4), 1.1, 2, 6630);
    for (let k = 0; k < 26; k++) { const q: P = [21417 + hash(k, 6640) * 12, 8976 + hash(k, 6641) * 16]; if (inside(pairs(21416, 8992, 21424, 8993, 21432, 8975, 21427, 8970, 21423, 8981), ...q)) bush(...q, 0.8 + hash(k, 6642), 6643 + k); }
    for (let k = 0; k < 12; k++) bush(21377.5 + k * 0.7 + hash(k, 6650), 8986 - k * 1.9, 0.9, 6650 + k);

    // ---- the playground: three white sails stretched on raking masts, the wooden climbing towers, tepees, swings and a red slide
    { const g = z([21400, 8975]);
      /** A stretched cloth with three corners, heights above the sea: one smooth sloping sheet. */
      const sail = (a: P3, b: P3, c: P3, tone: number) => {
        const t = area([[a[0], a[1]], [b[0], b[1]], [c[0], c[1]]]) < 0 ? [c, b, a] : [a, b, c], [o, q, r] = t, det = (q[0] - o[0]) * (r[1] - o[1]) - (r[0] - o[0]) * (q[1] - o[1]); if (Math.abs(det) < 1e-6 || !on([o[0], o[1]])) return;
        const sx = ((q[2] - o[2]) * (r[1] - o[1]) - (r[2] - o[2]) * (q[1] - o[1])) / det, sy = ((r[2] - o[2]) * (q[0] - o[0]) - (q[2] - o[2]) * (r[0] - o[0])) / det, top = Math.max(o[2], q[2], r[2]);
        prism(t.map((v): P => [v[0], v[1]]), Math.min(o[2], q[2], r[2]) - 0.12, top, { roof: Roof.SEAM, wc: tone, rc: tone, plane: [sx, sy, o[2] - sx * o[0] - sy * o[1]] });
      };
      const cloth = (c: [number, number, number][], tone: number) => {
        const p: P3[] = c.map(([x, y, h]) => [x, y - 0.55 * h, g + h]), m: P3 = [p.reduce((t, q) => t + q[0], 0) / p.length, p.reduce((t, q) => t + q[1], 0) / p.length, p.reduce((t, q) => t + q[2], 0) / p.length - 0.9];
        p.forEach((q, i) => { sail(q, p[(i + 1) % p.length], m, i % 2 ? tone : 0xf4f1ea); rod([q[0], q[1]], z([q[0], q[1]]), [q[0], q[1]], q[2] + 0.6, 0.16, 0xb9a890); });
      };
      cloth([[21387.2, 8988.8, 6], [21392, 8970.7, 4], [21396.8, 8975.2, 5.6], [21395.9, 8988.7, 4.4]], 0xece7db);
      cloth([[21396.6, 8988.6, 4.4], [21397.2, 8975.8, 5.6], [21412.6, 8977, 4.2], [21413.7, 8988.1, 6.2]], 0xeee9de);
      cloth([[21418.3, 8983.2, 5.8], [21416, 8972, 3.8], [21410, 8964.7, 5.4], [21420.7, 8959.3, 4.2], [21422.7, 8968, 3.8], [21428.3, 8978.3, 5.6]], 0xe9e4d8);
    }
    for (const [x, y, h] of [[21396.4, 8970.4, 4.4], [21404.2, 8970.6, 3.6]]) {
      const q: P = [x, y]; if (!on(q)) continue; const g = z(q);
      for (const c of rect(q, ALONG, 3, 3)) rod(c, g, c, g + h, 0.16, TIMBER);
      prism(rect(q, ALONG, 3.2, 3.2), g + 1.8, g + 2.05, plain(TIMBER, PLANK)); for (const e of [-1.5, 1.5]) box(q[0] + ALONG[0] * e, q[1] + ALONG[1] * e, SEA, 3, 0.15, g + 2.05, g + 2.9, plain(PLANK, PLANK, { airy: true }));
      prism(rect(q, ALONG, 3.6, 3.6), g + h, g + h + 0.2, { roof: Roof.HIP, slope: 0.7, wc: 0x8a6a48, rc: 0x9a7a54 });
    }
    rod([21398, 8969.8], z([21398, 8970]) + 2, [21403, 8970.2], z([21403, 8970]) + 2, 0.4, PLANK);
    s.slide([[21406, 8968.4, 2], [21408, 8966.2, 1.1], [21409.6, 8963.6, 0.3]], 0xd9382f, 1.1);
    for (const q of pairs(21388.6, 8963.6, 21391.6, 8967.6, 21388, 8969.8)) if (on(q)) { const g = z(q); turn(...q, [[g, 1.3], [g + 2.6, 0.08]], 0xb08a62); rod(q, g + 2.4, q, g + 3.2, 0.07, DARKWOOD); }
    for (const x of [21402, 21406.4]) { const g = z([x, 8963]); rod([x - 0.9, 8961.8], g, [x, 8963], g + 2.6, 0.11, TIMBER); rod([x + 0.9, 8964.2], g, [x, 8963], g + 2.6, 0.11, TIMBER); rod([x, 8963], g + 2.6, [x + 3.4, 8965.2], g + 2.6, 0.1, TIMBER); }
    // timber balance logs and posts, a rope bridge between two of them
    for (let k = 0; k < 9; k++) { const q: P = [21394 + k * 1.3, 8958.6 + (k % 3) * 0.9], g = z(q); if (on(q)) turn(...q, [[g, 0.24], [g + 0.4 + (k % 4) * 0.25, 0.24]], 0x8a6a48); }
    { const a: P = [21391.4, 8960.6], b: P = [21397.6, 8965.6], g = z(a); for (const q of [a, b]) rod(q, g, q, g + 2.2, 0.16, TIMBER); rod(a, g + 2.1, b, g + 2.1, 0.08, TIMBER); rod(a, g + 0.9, b, g + 0.9, 0.14, PLANK); }
    for (const [i, q] of pairs(21394, 8961, 21401, 8966.6, 21409, 8972, 21413, 8958).entries()) person(...q, 6670 + i);

    // ---- the restaurant court by the river: the glazed pergola on posts, its tables; two dark-roofed pavilions on the bank
    { const beam = (p: P[], h: number) => { const g = mean(p); for (const q of p) rod(q, z(q), q, g + h, 0.14, 0xd9d4ca);
        prism(ccw(p), g + h, g + h + 0.22, { roof: Roof.PLAIN, wc: 0xc9c4ba, rc: 0x97949c, airy: false });
        const u = unit(p[0], p[1]), l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), v: P = [p[3][0] - p[0][0], p[3][1] - p[0][1]];
        for (let a = 0; a <= l + 0.1; a += l / Math.round(l / 4)) box(p[0][0] + u[0] * a + v[0] / 2, p[0][1] + u[1] * a + v[1] / 2, unit([0, 0], v), Math.hypot(...v), 0.22, g + h + 0.2, g + h + 0.3, plain(CREAM));
        for (const e of [0, 0.5, 1]) box(p[0][0] + u[0] * l / 2 + v[0] * e, p[0][1] + u[1] * l / 2 + v[1] * e, u, l, 0.22, g + h + 0.2, g + h + 0.3, plain(CREAM)); };
      beam(lift(pairs(21313, 9003.4, 21330, 8996.4, 21328, 8991.6, 21311.4, 8998.4), 3), 3);
      beam(lift(pairs(21308.4, 8989.2, 21313, 8987.4, 21318, 8996, 21311.5, 8998.4), 3), 3);
      for (const q of pairs(21312, 8991, 21314.5, 8995.5, 21317, 8997.5, 21321, 8996, 21325, 8994.5, 21311, 8996)) s.table([q[0], q[1] - 1.6], 0xe9ddc4, 0.4, 0x6d4a32); }
    kiosk([21303, 9010], unit([0, 0], [0.45, 0.89]), 6.6, 3.6, 3, 0x6d5648, 0x55545c); kiosk([21297.6, 8998], unit([0, 0], [0.45, 0.89]), 6.4, 3.6, 3, 0x6d5648, 0x55545c);
    // the two small grey-roofed houses south of the court, the store with the tan roof by the road
    for (const [q, h] of [[pairs(21304.6, 8977.2, 21311.8, 8975, 21313, 8979.5, 21305.7, 8981.8), 3], [pairs(21311.8, 8974.2, 21318, 8972.2, 21319, 8976.8, 21313.4, 8978.7), 2.8]] as [P[], number][]) { const p = ccw(lift(q, h)), g = mean(p); prism(p, g - 0.5, g + h, { wall: Wall.PLAIN, wc: 0xd9d2c4, rc: 0x8d8a8a }); prism(offset(p, 0.3), g + h, g + h + 0.2, { roof: Roof.HIP, slope: 0.4, wc: 0x6d6a68, rc: 0x8d8a8a }); }
    { const p = ccw(lift(pairs(21333.6, 8971.4, 21339.4, 8974.6, 21335.6, 8981, 21329.8, 8977.6), 3)), g = mean(p); prism(p, g - 0.5, g + 3, { wall: Wall.PLAIN, wc: 0xcfc4ae, rc: 0xb8a48c }); box(21331.8, 8977.6, unit([0, 0], [0.5, -0.87]), 2.6, 3, g + 3, g + 3.4, plain(0x4b5058)); }
    // the white shed with its gabled roof and lean-to
    { const p = ccw(lift(pairs(21309, 8958.3, 21319.3, 8962.3, 21316.7, 8968, 21307, 8964), 4)), g = mean(p); prism(p, g - 0.5, g + 3.6, { wall: Wall.PLAIN, wc: 0xe9e8e2, rc: 0xf0efe9 }); prism(offset(p, 0.35), g + 3.6, g + 3.8, { roof: Roof.HIP, slope: 0.3, wc: 0xc9c8c2, rc: 0xf6f5f0 });
      const q = ccw(lift(pairs(21304.6, 8959.4, 21309, 8958.3, 21307, 8964, 21302.8, 8962.6), 3)); prism(q, g - 0.5, g + 2.6, { wall: Wall.PLAIN, wc: 0xd9d2c4, rc: 0xb9a48c });
      box(21310.4, 8956.4, [0.93, 0.37], 6, 0.3, g, g + 1, plain(0xd9d9d4)); }
    // the wire fence below the court, the hedge along the road, the little fountain, benches on the decks
    walk(pairs(21295, 8981, 21308, 8976, 21322, 8970.6), 2.4, 0.5, (x, y, dx, dy) => { const g = z([x, y]); rod([x, y], g, [x, y], g + 1.3, 0.06, 0x55585c); rod([x, y], g + 1.2, [x + dx * 2.4, y + dy * 2.4], g + 1.2, 0.04, 0x55585c); });
    s.hedge(pairs(21328, 9024, 21332.6, 9008, 21334, 9001), 0.7, 1.2, 6680);
    if (on([21319, 9019.8])) { const g = z([21319, 9019.8]); box(21319, 9019.8, [0.86, -0.5], 3.6, 2.8, g - 0.3, g + 0.4, plain(0x8a8478, 0x6d675e)); box(21319, 9019.8, [0.86, -0.5], 2.8, 2, g + 0.4, g + 0.45, plain(0x25383c)); }
    for (let k = 0; k < 40; k++) { const q: P = [21311 + hash(k, 6690) * 16, 9004 + hash(k, 6691) * 18]; if (s.classAt(...q) === C.LAWN || (hash(k, 6692) < 0.25 && inside(pairs(21303, 9020, 21309, 9016, 21316, 9004, 21310, 9003), ...q))) bush(...q, 0.55 + hash(k, 6693) * 0.5, 6694 + k); }
    for (let k = 0; k < 28; k++) { const t = hash(k, 6700), q: P = [21312 + t * 16 + hash(k, 6701) * 2, 9005 - t * 8 + hash(k, 6702) * 2.4]; bush(...q, 0.6 + hash(k, 6703) * 0.4, 6704 + k); }
    for (const q of pairs(21308.4, 9013, 21310.5, 9009.5, 21307, 9016.5, 21305.5, 9012.5)) bush(...q, 1.1, Math.round(q[0]));
    for (const q of pairs(21313, 9022.6, 21324.6, 9014, 21314, 9012.5)) if (on(q)) box(...q, [0.87, 0.49], 2.6, 0.8, z(q), z(q) + 0.6, plain(0xd9cdb8, 0xe9e0cc));
    // the turning circle's planting and white stones
    for (let k = 0; k < 30; k++) { const q: P = [21339 + hash(k, 6710) * 15, 8986 + hash(k, 6711) * 18]; if (inside(offset(ccw(ISLAND), -2), ...q)) bush(...q, 0.6 + hash(k, 6712) * 0.9, 6713 + k); }
    for (const q of pairs(21345.3, 9005.6, 21347, 9000, 21353.4, 8994.6, 21355, 8994, 21343, 8988)) if (on(q)) box(...q, [0.87, 0.49], 1.4, 0.7, z(q), z(q) + 0.45, plain(WHITE));
    car(21336.4, 9012.4, [0.45, -0.89], 6720, WHITE); car(21348, 9011.6, [0.8, -0.6], 6721, WHITE);

    // ---- the boat yard on the bank: crates, tanks, pallets, cradles, two white containers
    for (let k = 0; k < 42; k++) { const q: P = [21277 + hash(k, 6730) * 17, 8934 + hash(k, 6731) * 15]; if (!on(q) || s.classAt(...q) !== C.CONCRETE) continue; const g = z(q); box(...q, ALONG, 0.8 + hash(k, 6732) * 2, 0.6 + hash(k, 6733), g, g + 0.3 + hash(k, 6734), plain([0x8a6a48, 0xc9c4b8, 0x6d7378, 0x9a8a70, 0x4f5a66][k % 5])); }
    for (const q of pairs(21283, 8935.4, 21286, 8936.8)) if (on(q)) turn(...q, [[z(q), 1.4], [z(q) + 1.5, 1.4], [z(q) + 1.8, 0.2]], 0xb9a890);
    for (const [x, y] of [[21291.6, 8961.6], [21295.4, 8959.4]]) box(x, y, [0.9, -0.44], 3.2, 2, z([x, y]), z([x, y]) + 1.6, plain(0xe9ebea, WHITE));
    for (let k = 0; k < 6; k++) rod([21284 + k * 1.6, 8956.6 - k * 0.8], z([21290, 8953]), [21286 + k * 1.6, 8959.4 - k * 0.8], z([21290, 8953]) + 0.5, 0.14, 0x5d4a3a);

    // ---- on the water of the river: boats, pontoons, the round lawn deck
    /** A boat lying on the water or drawn up: `u` to the bow, a pointed hull, a deck colour. */
    const hull = (q: P, u: P, l: number, w: number, b: number, t: number, side: number, deck: number) => {
      if (!on(q)) return; const n: P = [-u[1], u[0]], at = (a: number, c: number): P => [q[0] + u[0] * a * l + n[0] * c * w, q[1] + u[1] * a * l + n[1] * c * w];
      prism(ccw([at(-0.5, -0.42), at(0.12, -0.5), at(0.34, -0.34), at(0.5, 0), at(0.34, 0.34), at(0.12, 0.5), at(-0.5, 0.42)]), b, t, plain(side, deck));
    };
    // the white motor yacht: hull, saloon, flying bridge, radar arch, the bathing step at her stern
    { const q: P = [21280.8, 9036.6], u = unit([0, 0], [0.27, 0.96]), at = (a: number): P => [q[0] + u[0] * a, q[1] + u[1] * a];
      hull(q, u, 20, 6, 0.3, 2.2, WHITE, 0xf1eee6); hull(at(-1), u, 13, 4.6, 2.2, 3.6, WHITE, 0xfbfaf6); hull(at(-2.4), u, 7.4, 3.6, 3.6, 4.5, 0xeceae4, 0xd9d4ca);
      for (const e of [-2.32, 2.32]) box(q[0] - u[1] * e - u[0], q[1] + u[0] * e - u[1], u, 8.4, 0.12, 2.6, 3.2, plain(0x27343f, 0x27343f, { airy: true, neon: 0xffdca0 }));
      box(...at(-2.6), u, 3, 2.6, 4.5, 4.65, plain(0x39434f)); rod(at(-3.4), 4.5, at(-3), 6.9, 0.14, WHITE); box(...at(-3), [-u[1], u[0]], 2.6, 0.4, 6.5, 6.8, plain(WHITE));
      box(...at(-10.8), u, 1.8, 4.6, 0.4, 0.95, plain(PLANK)); rod(at(8), 2.2, at(10), 3, 0.06, 0xd9dcdb); }
    // the lawn deck: timber edge on piles, grass, its lamps and two deck chairs
    { const p = ccw(LAWN_DECK); prism(p, -0.2, 1.3, plain(0x55453a, 0x6d5a48)); prism(offset(p, -0.8), 1.3, 1.4, plain(0x5e8a48, 0x6f9a4f));
      walk([...p, p[0]], 3.4, 1, (x, y) => turn(x, y, [[-0.2, 0.22], [1.6, 0.22]], 0x4a3a2c));
      for (const q of pairs(21292, 9035, 21294.6, 9029.5, 21290.6, 9030.6)) box(...q, [0.6, -0.8], 1.6, 0.7, 1.4, 1.8, plain(0x5d4030, 0x8a6a4a));
      for (const q of pairs(21286, 9028, 21297, 9035, 21292, 9042)) { rod(q, 1.4, q, 4, 0.08, 0x3a4044); bar([q[0], q[1], 4], [q[0], q[1], 4.3], 0.22, 0xf4e6c0, 0xffd48a); } }
    /** A pontoon on piles along a line. */
    const pontoon = (l: P[], w: number, deck: number, h = 1.1) => {
      for (let i = 0; i + 1 < l.length; i++) { const u = unit(l[i], l[i + 1]), d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); box((l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2, u, d + w * 0.6, w, h - 0.3, h, plain(0x8a7a68, deck)); walk([l[i], l[i + 1]], 3.6, 1, (x, y) => turn(x, y, [[-0.2, 0.18], [h + 0.2, 0.18]], DARKWOOD)); }
    };
    pontoon(pairs(21299, 9029, 21313, 9028.6), 3, 0xd9d3c6, 1.6);
    pontoon(pairs(21277.6, 9019.4, 21295, 9019.6), 2.6, 0xe4e0d6); pontoon(pairs(21295, 9019.6, 21297, 9023.2, 21303.6, 9020.6), 1.8, 0xd9d3c6, 1.3);
    prism(ccw(pairs(21279.7, 8982, 21281.3, 8986, 21291.7, 8982.7, 21290, 8978.3)), 0.8, 1.4, plain(0x8a7a68, 0xc0a890));
    prism(ccw(pairs(21286.7, 8993.4, 21289.4, 8996.6, 21297, 8992.4, 21294.6, 8988.6)), 0.8, 1.4, plain(0x8a7a68, 0xd2c4ac));
    for (const q of pairs(21280, 8982.6, 21285.6, 8980.2, 21291, 8979, 21281.6, 8985.4, 21288, 8995, 21295, 8991)) turn(...q, [[-0.2, 0.2], [1.7, 0.2]], DARKWOOD);
    hull([21290.2, 9022], [-0.98, 0.18], 7.6, 2.4, 0.4, 1.3, WHITE, 0xf4f2ea); box(21290.6, 9022, [-0.98, 0.18], 2.2, 1.4, 1.3, 1.8, plain(0x39434f, WHITE));
    hull([21283.2, 8976.6], [-0.9, 0.44], 4.6, 1.8, 0.4, 1.1, WHITE, 0x55606a); hull([21288.4, 8974.6], [-0.9, 0.44], 4.2, 1.7, 0.4, 1.1, WHITE, 0xd9dcdb);
    // the red-trimmed launch, the small white cruiser below the yard
    { const q: P = [21280.4, 8966.2], u = unit([0, 0], [-0.93, 0.36]); hull(q, u, 12, 3.8, 0.4, 1.5, WHITE, 0xd9c4bc); hull([q[0] - 0.6, q[1] + 0.2], u, 7.4, 2.6, 1.5, 1.75, 0x9a3a34, 0xc8635a); box(q[0] - 1.4, q[1] + 0.5, u, 2.4, 1.8, 1.75, 2.7, plain(WHITE, 0x6d3a38)); }
    { const q: P = [21261.4, 8933.8], u = unit([0, 0], [0.91, -0.42]); hull(q, u, 8, 2.8, 0.4, 1.4, WHITE, 0xf4f2ea); box(q[0] - 0.6, q[1] + 0.3, u, 3, 1.9, 1.4, 2.2, plain(0x55656f, WHITE)); }
    // the shuttle boat under its white awning on the way across, her wake behind her
    { const q: P = [21265, 8988], u = unit([0, 0], [0.89, 0.45]);
      if (on(q)) { hull(q, u, 9.4, 3.2, 0.4, 1.3, 0xf4f2ea, 0xc9bda8); for (const a of [-3, 0, 2.4]) for (const e of [-1.3, 1.3]) rod([q[0] + u[0] * a - u[1] * e, q[1] + u[1] * a + u[0] * e], 1.3, [q[0] + u[0] * a - u[1] * e, q[1] + u[1] * a + u[0] * e], 3.1, 0.08, 0xd9dcdb); box(q[0] - u[0] * 0.3, q[1] - u[1] * 0.3, u, 6.4, 3, 3.1, 3.3, plain(WHITE, 0xfbfaf6));
        for (let k = 0; k < 4; k++) turn(q[0] + u[0] * (k * 1.6 - 2.6), q[1] + u[1] * (k * 1.6 - 2.6), [[1.3, 0.3], [2.2, 0.24], [2.5, 0.18]], k % 2 ? 0x2f6fae : 0x8a5a40);
        for (let k = 1; k < 16; k++) for (const e of [-1, 1]) box(q[0] - u[0] * (5 + k * 1.3) - u[1] * e * k * 0.09, q[1] - u[1] * (5 + k * 1.3) + u[0] * e * k * 0.09, u, 1, 0.32, 0.45, 0.54, plain(0xd9eef0, 0xd9eef0, { airy: true })); } }

    // the dry pitch, one even grey-brown with the faint bands of the drag mat
    { const [a, b, c, d] = [[21255, 8908], [21348.6, 8964], [21382.3, 8906], [21292.8, 8843.6]] as P[];
      for (let k = 0; k < 14; k++) { const at = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], t0 = k / 14, t1 = (k + 1) / 14, tone = k % 2 ? 0xae9678 : 0xa99173; prism(ccw([at(a, b, t0), at(a, b, t1), at(d, c, t1), at(d, c, t0)]), PITCH_Z - 0.2, PITCH_Z + 0.03, plain(tone)); } }
    // ---- the pitch: dark wind netting along its two long sides, wire fences at the ends, four floodlight masts, the goals laid aside
    for (const l of [[[21255, 8908.3], [21318.6, 8949], [21348.6, 8964]], [[21292.8, 8843.6], [21382.3, 8906]]] as P[][]) walk(l, 3, 0, (x, y, dx, dy) => { const g = z([x, y]); box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3.05, 0.35, g - 0.2, g + 3.4, plain(0x2f3f38, 0x3a4c42)); rod([x, y], g, [x, y], g + 3.8, 0.1, 0x3a4044); });
    for (const l of [[[21255, 8908.3], [21292.8, 8843.6]], [[21348.6, 8964], [21382.3, 8906]]] as P[][]) walk(l, 3.4, 0, (x, y, dx, dy) => { const g = z([x, y]); rod([x, y], g, [x, y], g + 2.6, 0.08, 0x55585c); for (const h of [1.4, 2.6]) rod([x, y], g + h, [x + dx * 3.4, y + dy * 3.4], g + h, 0.04, 0x6d7276); });
    for (const q of pairs(21262.4, 8911.6, 21300.6, 8851, 21374, 8900.6, 21337.6, 8956.4)) if (on(q)) { const g = z(q); rod(q, g, q, g + 19, 0.22, 0xc3cacd); box(...q, ALONG, 2.4, 0.5, g + 18.4, g + 19.4, plain(0x55585c, 0x6d7276)); for (const e of [-0.8, 0, 0.8]) bar([q[0] + ALONG[0] * e, q[1] + ALONG[1] * e - 0.3, g + 18.9], [q[0] + ALONG[0] * e, q[1] + ALONG[1] * e - 0.5, g + 18.9], 0.24, 0xe9ebea, 0xf2f6ff); }
    for (const [x, y] of [[21283.4, 8838.6], [21290.6, 8834.6]]) { const g = z([x, y]), e: P = [x + ALONG[0] * 7, y + ALONG[1] * 7]; for (const [a, b] of [[[x, y], e], [[x + SEA[0] * 2, y + SEA[1] * 2], [e[0] + SEA[0] * 2, e[1] + SEA[1] * 2]], [[x, y], [x + SEA[0] * 2, y + SEA[1] * 2]], [e, [e[0] + SEA[0] * 2, e[1] + SEA[1] * 2]]] as [P, P][]) if (on(a)) rod(a, g + 0.3, b, g + 0.3, 0.12, 0xf4f4f0); }

    // ---- the white beach bar between the restaurant and the cabanas
    { const p = ccw(lift(pairs(21488, 8985.6, 21497.6, 8991.6, 21500.4, 8987.4, 21490.8, 8981.4), 3)), g = mean(p); prism(p, g - 0.4, g + 3, { wall: Wall.GLASS, wc: 0x9a7254, rc: 0x8a8280 }); prism(offset(p, 0.3), g + 3, g + 3.3, { roof: Roof.HIP, slope: 0.25, wc: 0x6d625e, rc: 0x93878a });
      s.canopy(lift(pairs(21492.6, 8980.6, 21500, 8985.3, 21502, 8982.2, 21494.6, 8977.5), 2.6), 2.6, 0xf4efe4);
      for (const q of pairs(21494.6, 8979.8, 21497.4, 8981.6, 21500, 8983.4)) box(...q, ALONG, 1, 1, z(q), z(q) + 1, plain(WHITE, 0xc9a882)); }
    // the showers and planters among the sunshades
    for (const q of pairs(21443.7, 8922.7, 21494, 8957, 21528, 8985)) { if (!on(q)) continue; box(q[0] + 2.4, q[1] - 1.4, ALONG, 3, 2.4, z(q), z(q) + 0.25, plain(0xd9d4ca, 0xc9bca8)); for (let k = 0; k < 6; k++) bush(q[0] + (hash(k, q[0]) - 0.5) * 4, q[1] + (hash(k, q[1]) - 0.5) * 3, 0.7, 6750 + k); rod([q[0] + 2.4, q[1] - 1.4], z(q), [q[0] + 2.4, q[1] - 1.4], z(q) + 2.2, 0.08, 0xc3cacd); }

    // ---- the eastern end: the water sports' three thatched huts, their racks, the stacked white sunbeds, boats and the van
    for (const [x, y] of [[21570.6, 9004.6], [21574.8, 9007.4], [21579, 9010.2]]) { const q: P = [x, y - 0.6]; kiosk(q, ALONG, 5.2, 5.4, 3.2, 0x6d5648, THATCH); }
    box(21576.4, 9014.4, ALONG, 7, 0.3, z([21576, 9014]) + 2.4, z([21576, 9014]) + 3.3, plain(0xf4f2ea));
    for (const q of pairs(21564, 9016, 21568.8, 9013.6, 21571, 9018, 21574, 9015.4, 21566, 9020, 21578.6, 9019)) if (on(q)) { rod(q, z(q), q, z(q) + 2.6, 0.1, TIMBER); rod(q, z(q) + 2.4, [q[0] + 1.4, q[1] + 0.9], z(q) + 2.4, 0.06, TIMBER); }
    for (const e of [0, 1.8]) { const a: P = [21569.6 + e, 9030], b: P = [21575 + e, 9020.4]; if (on(a)) { rod(a, z(a) + 0.8, b, z(b) + 0.8, 0.14, 0x6d5648); walk([a, b], 2.4, 0.2, (x, y) => rod([x, y], z([x, y]), [x, y], z([x, y]) + 0.8, 0.09, 0x6d5648)); } }
    for (let k = 0; k < 3; k++) hull([21570.6 + k * 0.4, 9027.6 - k * 2.6], [-0.49, 0.87], 3.4, 0.9, z([21572, 9024]) + 0.8, z([21572, 9024]) + 1.1, [0xd9482f, 0xf0c33c, 0x2f8fc0][k], 0x39434f);
    for (const [i, q] of pairs(21598.7, 9031, 21599.7, 9028.7, 21596.3, 9026.7, 21601, 9025.7, 21603, 9026.7, 21597.3, 9024, 21599.7, 9023, 21593.7, 9019, 21596, 9021, 21598.2, 9021.7).entries()) if (on(q)) { const g = z(q); box(...q, ALONG, 2.1, 2, g, g + 0.5 + (i % 3) * 0.3, plain(0xd9d2bc, 0xf1ecd8)); }
    hull([21586, 9012.8], [-0.4, 0.92], 4.4, 1.7, z([21586, 9013]), z([21586, 9013]) + 0.6, WHITE, 0x55606a); hull([21588.4, 8999.8], [-0.45, 0.89], 4, 1.3, z([21588, 9000]), z([21588, 9000]) + 0.5, WHITE, 0x8a8f94);
    hull([21601.8, 8997.6], [-0.8, 0.6], 7.6, 3, 0, 0.9, WHITE, 0xc9cdd0); box(21602, 8997.4, [-0.8, 0.6], 4, 1.4, 0.9, 1.2, plain(0x39434f));
    hull([21652.6, 8996.4], [0.55, -0.835], 11, 3.6, -0.2, 0.9, WHITE, 0xe9ebea); hull([21653, 8995.8], [0.55, -0.835], 6.4, 2.2, 0.9, 1.05, 0x39434f, 0x4b4650); box(21650.4, 8999.6, [0.55, -0.835], 2.6, 2.4, 0.9, 1.6, plain(WHITE));
    box(21568.6, 8982, ALONG, 2.8, 0.7, z([21568, 8982]), z([21568, 8982]) + 0.2, plain(WHITE));
    for (const [x, y, ux, uy, l, deck] of [[21563.8, 9040.4, -0.62, 0.78, 6.4, 0x4b5258], [21567, 9041.6, -0.64, 0.77, 6, 0xf4f2ea], [21568.4, 9045.2, -0.6, 0.8, 3.2, 0xd9dcdb], [21570.2, 9046, -0.6, 0.8, 3.2, 0xd9dcdb], [21576.4, 9049.8, -0.5, 0.87, 5.4, 0xe9ebea]]) hull([x, y], [ux, uy], l, l * 0.34, z([x, y]), z([x, y]) + 0.8, WHITE, deck);
    box(21574.6, 9050.6, [-0.5, 0.87], 3, 1.2, z([21575, 9050]) + 0.1, z([21575, 9050]) + 0.9, plain(0xb23a34));
    s.coach(21584.4, 9042.6, [0.83, 0.55], 5, WHITE);
    for (const [i, q] of pairs(21583, 9003, 21592, 9013, 21566, 9010, 21589, 8996, 21600, 9001).entries()) person(...q, 6760 + i);
    // the dark shrubs along the golf path, the white wall where the golf course meets the sand
    s.hedge(pairs(21516, 9021, 21535, 9031.4, 21548, 9039.6, 21561, 9047.6, 21575, 9057.6, 21590, 9068, 21601, 9075), 1.3, 1.8, 6770);
    s.hedge(pairs(21612, 9077.4, 21625, 9081, 21638, 9087, 21650, 9096), 1.4, 1.8, 6790);
    walk(pairs(21637.7, 9081.6, 21655.6, 9096.4), 2, 1, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dx, dy], 2.05, 0.6, z([x, y]) - 0.4, z([x, y]) + 1.1, plain(WHITE)); });
    // the two golf carts on the path
    for (const q of pairs(21510, 9020.6, 21514.2, 9022.8)) if (on(q)) { const g = z(q); box(...q, ALONG, 2.2, 1.3, g + 0.2, g + 0.8, plain(WHITE)); box(...q, ALONG, 1.8, 1.3, g + 1.7, g + 1.85, plain(WHITE)); for (const e of [-0.8, 0.8]) rod([q[0] + ALONG[0] * e, q[1] + ALONG[1] * e], g + 0.8, [q[0] + ALONG[0] * e, q[1] + ALONG[1] * e], g + 1.7, 0.06, 0x39434f); }

    // ---- the river's banks: stones at the water, reeds and bushes
    for (let k = 0; k < 90; k++) { const t = k / 90, q: P = [21226 + t * 36 + (hash(k, 6800) - 0.5) * 4, 8878 + t * 36 + (hash(k, 6801) - 0.5) * 3]; if (on(q)) s.boulder(...q, 0.6 + hash(k, 6802) * 0.9, 6810 + k, [0x8d867a, 0x9a9488, 0x7d776c]); }
    for (const [i, p] of BANKS.entries()) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); for (let k = 0; k < 90; k++) { const q: P = [Math.min(...xs) + hash(k, i, 6820) * (Math.max(...xs) - Math.min(...xs)), Math.min(...ys) + hash(k, i, 6821) * (Math.max(...ys) - Math.min(...ys))]; if (inside(p, ...q) && on(q)) tree(q, 0.9 + hash(k, i, 6822) * 1.6, hash(k, i, 6823) < 0.7 ? "bush" : "leaf", 6830 + k + i * 100); } }
    for (let k = 0; k < 34; k++) { const t = hash(k, 6850), q: P = [21371 + t * 21 + (hash(k, 6851) - 0.5) * 4, 8947 - t * 33 + (hash(k, 6852) - 0.5) * 3]; if (inside(GROVE, ...q)) bush(...q, 0.8 + hash(k, 6853) * 0.9, 6860 + k); }

    // ---- the southern pier: the plank walk from the sand, thatched huts on either side with their sun decks beyond, two large ones at the end
    { const Z = SOUTH_DECK, a = SOUTH_A, n: P = [-a[1], a[0]], at = (t: number, c: number): P => [SOUTH[0] + a[0] * t + n[0] * c, SOUTH[1] + a[1] * t + n[1] * c];
      const planks = (p: P[], top: number, deck = PLANK) => { prism(ccw(p), top - 0.3, top, plain(0x6d4a34, deck)); };
      const post = (q: P, top = Z) => { if (on(q)) turn(...q, [[-0.6, 0.2], [top - 0.3, 0.2]], 0x4a3a30); };
      /** A paper lantern on the deck's rail or under an eave: by night the pier is a string of them. */
      const lantern = (q: P, b: number) => { if (on(q)) add({ k: "lathe", x: q[0], y: q[1], prof: [[b, 0.22], [b + 0.3, 0.42], [b + 0.6, 0.18]], tex: Tex.PLAIN, c: 0xf4e6c0, seed: Math.round(q[0] * 3), neon: 0xffc46a }); };
      const rope = (p: P[], top = Z) => walk(p, 2, 0, (x, y, dx, dy) => { rod([x, y], top, [x, y], top + 1, 0.07, TIMBER); rod([x, y], top + 0.85, [x + dx * 2, y + dy * 2], top + 0.85, 0.035, CREAM); });
      // the walk over the sand and out to the last huts
      planks([at(-19, -1.7), at(70, -1.7), at(70, 1.7), at(-19, 1.7)], Z, 0xc6ac8c);
      for (let t = -18; t < 72; t += 4) for (const c of [-1.5, 1.5]) post(at(t, c));
      for (let t = -18; t < 70; t += 2.2) box(...at(t, 0), n, 3.4, 0.16, Z, Z + 0.02, plain(0x9c8266));
      rope([at(-19, -1.7), at(-0.5, -1.7)]); rope([at(-19, 1.7), at(-0.5, 1.7)]);
      /** One thatched hut over the sea: posts, a bed, curtains tied back, the roof of straw. */
      const hut = (q: P, size: number, i: number) => {
        for (const c of rect(q, a, size - 0.9, size - 0.9)) { rod(c, Z, c, Z + 2.7, 0.14, TIMBER); box(...c, a, 0.5, 0.34, Z + 0.3, Z + 2.5, plain(WHITE, WHITE, { airy: true })); }
        box(...q, n, size * 0.55, size * 0.45, Z, Z + 0.6, plain(0x9a7a58, CREAM));
        prism(rect(q, a, size, size), Z + 2.7, Z + 3, { roof: Roof.HIP, slope: 0.58, wc: 0x8a7050, rc: hash(i, 6870) < 0.5 ? REED : 0xac967c });
        turn(...q, [[Z + 3 + size * 0.29, 0.18], [Z + 3.5 + size * 0.29, 0.05]], TIMBER);
        for (const c of rect(q, a, size - 0.3, size - 0.3).slice(0, 2)) lantern(c, Z + 2);
      };
      for (let k = 0; k < 11; k++) for (const e of [-1, 1]) {
        const t = k * 6.6 + 1.4;
        planks([at(t - 2.9, e * 1.6), at(t + 2.9, e * 1.6), at(t + 2.9, e * 7.4), at(t - 2.9, e * 7.4)], Z - 0.05, 0xa07c58);
        hut(at(t, e * 4.3), 4.9, k * 2 + e);
        // the sun deck beyond, one step lower: two loungers, the rope rail, a net frame over the water
        planks([at(t - 1.9, e * 7.3), at(t + 1.9, e * 7.3), at(t + 1.9, e * 11), at(t - 1.9, e * 11)], Z - 0.2, 0xd2c2a8);
        for (const f of [-0.85, 0.85]) lounger2(at(t + f, e * 9), [n[0] * e, n[1] * e], Z - 0.2);
        lantern(at(t + 1.9, e * 11), Z + 0.8);
        rope([at(t - 1.9, e * 11), at(t + 1.9, e * 11)], Z - 0.2); rope([at(t - 1.9, e * 7.6), at(t - 1.9, e * 11)], Z - 0.2);
        box(...at(t + 0.4, e * 11.9), a, 2.6, 1.8, Z - 0.5, Z - 0.3, plain(WHITE, 0xf4f1ea, { airy: true }));
        box(...at(t + 0.4, e * 11.9), a, 1.7, 1, Z - 0.3, Z - 0.28, plain(0xbfb6a4, 0xbfb6a4, { airy: true }));
        for (const c of [2.5, 7, 10.6]) for (const f of [-1.6, 1.6]) post(at(t + f, e * c));
        if (hash(k, e, 6875) < 0.3) person3(at(t + 1.2, e * 8.6), Z - 0.2, 6880 + k * 3 + e);
      }
      for (const e of [-1, 1]) {
        planks([at(69, e * 2.4), at(83, e * 2.4), at(83, e * 11.4), at(69, e * 11.4)], Z, 0xa07c58);
        hut(at(73, e * 7), 8.4, 40 + e);
        for (const f of [-1.6, 0, 1.6]) lounger2(at(79.6, e * 7 + f * 1.3 - e * 1.2), a, Z);
        turn(...at(79.6, e * 9.6), [[Z, 1.3], [Z + 0.5, 1.3]], 0xc9bda8); turn(...at(79.6, e * 9.6), [[Z + 0.5, 1], [Z + 0.56, 1]], 0x8fd4e4);
        rope([at(83, e * 2.4), at(83, e * 11.4)]); rope([at(69, e * 11.4), at(83, e * 11.4)]);
        for (const t of [70, 76, 82]) for (const c of [3, 7, 11]) post(at(t, e * c));
        rod(at(82.6, e * 10), Z - 1.6, at(83.8, e * 10), Z, 0.08, 0xc3cacd);
      }
      planks([at(70, -2.6), at(77, -2.6), at(77, 2.6), at(70, 2.6)], Z - 0.02); rope([at(77, -2.4), at(77, 2.4)]);
      // the flags at the end: the red of Turkey, the hotel's grey
      for (const [c, col] of [[-1.3, 0x6d7276], [1.3, 0xd23b2e]]) { const q = at(75.6, c); if (!on(q)) continue; rod(q, Z, q, Z + 8, 0.09, 0xd9dcdb); if (col === 0xd23b2e) add({ k: "flag", x: q[0], y: q[1], t: Z + 7.8, g: 1.6 }); else box(q[0] + 0.9, q[1], [1, 0], 1.6, 0.1, Z + 6.4, Z + 7.8, plain(col, col, { airy: true })); }
      for (let t = -17; t < 72; t += 9) { const q = at(t, 1.5); rod(q, Z, q, Z + 2.4, 0.08, DARKWOOD); lantern(q, Z + 2.4); }
    }

    // ---- the northern pier: a red-brown deck on piles with its rope rail, white parasols over loungers, the round thatched bar in its middle
    { const Z = NORTH_DECK, p = ccw(NORTH), u = unit([21488.3, 8906], [21514.8, 8869.5]), n: P = [-u[1], u[0]];
      prism(p, Z - 0.45, Z, plain(REDWOOD, 0xb59478));
      walk([...p, p[0]], 3.6, 0.6, (x, y) => { if (on([x, y])) turn(x, y, [[-0.6, 0.24], [Z - 0.4, 0.24]], 0x3c332e); });
      for (let x = 21495; x < 21524; x += 6) for (let y = 8872; y < 8912; y += 6) if (inside(offset(p, -2), x, y) && on([x, y])) turn(x, y, [[-0.6, 0.24], [Z - 0.4, 0.24]], 0x3c332e);
      walk([...p, p[0]], 2.2, 0, (x, y, dx, dy) => { rod([x, y], Z, [x, y], Z + 1.15, 0.11, 0x9a5432); rod([x, y], Z + 0.95, [x + dx * 2.2, y + dy * 2.2], Z + 0.95, 0.05, 0xd9c49c); });
      // the plank lines and the walk down the middle
      for (let t = 2; t < 45; t += 2.4) box(21495.4 + u[0] * t, 8910 + u[1] * t, n, 16.4, 0.16, Z, Z + 0.02, plain(0x9a7a62));
      // the walk from the sand
      { const a: P = [21481.6, 8926.6], b: P = [21495.4, 8909], d = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d, l, 3, Z - 0.35, Z, plain(REDWOOD, 0xb59478)); box((a[0] + b[0]) / 2 - d[0] * 2, (a[1] + b[1]) / 2 - d[1] * 2, d, l - 4, 3, 0.5, 1, plain(0x8a7a68, 0xc0a890));
        walk([a, b], 2.4, 0.2, (x, y) => { for (const e of [-1.5, 1.5]) { const q: P = [x - d[1] * e, y + d[0] * e]; rod(q, -0.4, q, Z + 1.1, 0.1, 0x8a4a30); } });
        for (const e of [-1.5, 1.5]) rod([a[0] - d[1] * e, a[1] + d[0] * e], Z + 0.9, [b[0] - d[1] * e, b[1] + d[0] * e], Z + 0.9, 0.05, 0xd9c49c); }
      const CENTRE: P = [21507.6, 8891.6];
      for (const [i, [x, y]] of PARASOLS.entries()) {
        const q: P = [x, y - 2.2]; if (!on(q) || Math.hypot(q[0] - CENTRE[0], q[1] - CENTRE[1]) < 6.4) continue;
        turn(...q, [[Z, 0.08], [Z + 2.25, 0.08]], 0xb9a890);
        box(...q, u, 2.1, 2.1, Z + 2.25, Z + 2.38, { roof: Roof.HIP, slope: 0.34, wc: 0xd8d2c4, rc: 0xf7f5ef });
        for (const e of [-0.6, 0.6]) lounger2([q[0] + n[0] * e + u[0] * 0.5, q[1] + n[1] * e + u[1] * 0.5], [-n[0], -n[1]], Z);
        if (hash(i, 6890) < 0.1) person3([q[0] + 1.5, q[1] - 0.6], Z, 6900 + i);
      }
      // the bar: a timber counter under a square thatch turned with the deck, a little second roof and finial on top
      if (on(CENTRE)) { const [x, y] = CENTRE; turn(x, y, [[Z, 2.6], [Z + 1.2, 2.6]], 0x8a4a30); turn(x, y, [[Z + 1.2, 2.9], [Z + 1.4, 2.9]], 0xc0a890);
        for (const c of rect(CENTRE, u, 7.6, 7.6)) rod(c, Z, c, Z + 3.1, 0.2, TIMBER);
        prism(rect(CENTRE, u, 9.6, 9.6), Z + 3.1, Z + 3.4, { roof: Roof.HIP, slope: 0.36, wc: 0x8a7050, rc: 0xa99281 });
        turn(x, y, [[Z + 4.9, 0.7], [Z + 5.6, 0.7]], TIMBER); turn(x, y, [[Z + 5.6, 1.7], [Z + 5.8, 1.5], [Z + 6.5, 0.18], [Z + 7.1, 0.06]], REED);
        const eave = rect(CENTRE, u, 9.3, 9.3); for (const [i, c] of eave.entries()) { const d = eave[(i + 1) % 4]; bar([c[0], c[1], Z + 3], [d[0], d[1], Z + 3], 0.12, 0xf2d9a0, 0xffc870); } }
      // the ladder to the water, the flags at the sea end
      for (const e of [0, 1]) rod([21498.6 + e * 0.9, 8888.4 + e * 0.6], -0.4, [21498.9 + e * 0.9, 8889.6 + e * 0.6], Z + 0.6, 0.08, 0xc3cacd);
      { const q: P = [21516.4, 8869.6]; if (on(q)) { rod(q, Z, q, Z + 8, 0.09, 0xd9dcdb); add({ k: "flag", x: q[0], y: q[1], t: Z + 7.8, g: 1.6 }); rod([q[0] + 2, q[1] + 1.3], Z, [q[0] + 2, q[1] + 1.3], Z + 7, 0.08, 0xd9dcdb); box(q[0] + 2.8, q[1] + 1.3, [1, 0], 1.5, 0.1, Z + 5.6, Z + 6.9, plain(WHITE, WHITE, { airy: true })); } }
      walk([...p, p[0]], 8.8, 4, (x, y) => { if (on([x, y])) { rod([x, y], Z, [x, y], Z + 1.6, 0.07, DARKWOOD); add({ k: "lathe", x, y, prof: [[Z + 1.6, 0.22], [Z + 1.9, 0.42], [Z + 2.2, 0.18]], tex: Tex.PLAIN, c: 0xf4e6c0, seed: Math.round(x * 3), neon: 0xffc46a }); } });
    }

    // ---- the lines of buoys that close off the swimming water
    for (const l of [pairs(21567, 8959, 21576, 8941, 21594, 8920, 21605, 8885, 21610, 8860.5, 21594, 8849, 21573, 8835, 21550, 8811, 21529, 8790, 21505, 8772), pairs(21336, 8797, 21357, 8785.5, 21376, 8777.5, 21397, 8768)])
      walk(l, 5.4, 0, (x, y, _dx, _dy, at) => { if (on([x, y])) turn(x, y, [[-0.1, 0.3], [0.25, 0.42], [0.55, 0.16]], Math.round(at / 5.4) % 8 === 0 ? 0xe8662c : 0xf2f2ee); });
    // bathers and pedal boats off the sand
    for (const [i, q] of pairs(21436, 8883, 21452, 8888, 21461, 8893, 21448, 8880, 21540, 8952, 21556, 8968, 21400, 8862).entries()) if (on(q)) { turn(...q, [[-0.1, 0.34], [0.45, 0.2]], i % 3 ? 0x8a5a40 : 0xd9a07a); if (i % 3 === 0) hull([q[0] + 2, q[1]], ALONG, 2.6, 1.6, -0.1, 0.35, WHITE, 0xf0c33c); }

    // ---- people on the walks, the terraces and the sand; young palms along the promenade
    crowd(pairs(21440, 8952, 21448, 8946, 21488, 8970, 21482, 8978), 14, 6910); crowd(pairs(21388, 8990, 21410, 8990, 21410, 8958, 21390, 8958), 5, 6911); crowd(pairs(21308, 9026, 21330, 9022, 21330, 9004, 21310, 9004), 8, 6912);
    crowd(pairs(21384, 8955, 21402, 8948, 21396, 8924, 21382, 8946), 5, 6913); walk(PROMENADE.slice(3), 17, 6, (x, y, _dx, _dy, at) => person(x, y, 6920 + Math.round(at)));
    for (const [i, q] of pairs(21412, 8913.4, 21452, 8942, 21500, 8977.4, 21573, 9031, 21587, 9043.4).entries()) palm(q, 6.5, 6930 + i, 2.2);

    /** A lounger with a white cushion on a deck at height `b`, looking along `u`. */
    function lounger2(q: P, u: P, b: number) {
      if (!on(q)) return;
      box(...q, u, 1.9, 0.7, b, b + 0.3, plain(0x8a6040, 0xa87c54)); box(q[0] + u[0] * 0.2, q[1] + u[1] * 0.2, u, 1.4, 0.62, b + 0.3, b + 0.45, plain(CREAM, WHITE));
      box(q[0] - u[0] * 0.68, q[1] - u[1] * 0.68, u, 0.4, 0.62, b + 0.3, b + 0.72, plain(CREAM, WHITE));
    }
    /** Somebody sitting or standing on a deck at height `b`. */
    function person3(q: P, b: number, seed: number) {
      if (!on(q)) return;
      turn(...q, [[b, 0.22], [b + 1.1, 0.3], [b + 1.3, 0.1]], [0xd23b2e, 0x2f6fae, 0xf4f2ea, 0x39434f][seed % 4]); turn(...q, [[b + 1.3, 0.2], [b + 1.66, 0.16]], 0xd9a07a);
    }
  },
};
