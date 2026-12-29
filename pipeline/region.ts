// How far the drawing goes. In the west it is the whole district of Konyaaltı, up into the Beydağları, then all of Muratpaşa
// with the airport and five kilometres of Kepez and Aksu round it, two kilometres round the Expo grounds beyond it and round the university, the districts along their borders as OpenStreetMap has them; the built-up part of Kepez, up to where Varsak ends and the glasshouses begin; from there east a band along the coast, and from Kundu the road to Kadriye with a kilometre round The Land of Legends. Beyond the edge there are only clouds. Local metres.
import { GX, GY, inland, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { clamp, inside } from "./grid.ts";

/** Konyaaltı's border on land, from Pınarbaşı in the north counter-clockwise to the cape in the south. */
const BORDER: P[] = [[-3974, -105], [-4662, -616], [-5512, -974], [-6212, -1548], [-7021, -2059], [-7193, -2234], [-7328, -2443], [-7515, -2616], [-7638, -2807], [-7956, -2941], [-8089, -3029], [-8290, -3622], [-8436, -3565], [-8555, -3588], [-8581, -3546], [-8600, -3588], [-8744, -3495], [-8814, -3568], [-8804, -3612], [-8877, -3606], [-8985, -3456], [-9028, -3305], [-9180, -3206], [-9222, -3256], [-9254, -3199], [-9301, -3230], [-9329, -3199], [-9280, -3160], [-9375, -3134], [-9331, -3028], [-9398, -2502], [-9332, -2036], [-9751, -1071], [-10323, -130], [-10347, -43], [-10414, 30], [-10383, 45], [-10397, 434], [-10437, 633], [-10409, 919], [-9972, 2136], [-9979, 2232], [-10050, 2202], [-11225, 1522], [-11537, 1032], [-12639, 443], [-13486, 329], [-14228, 74], [-14622, -667], [-15179, -1209], [-15703, -1954], [-16491, -3571], [-16946, -3838], [-16930, -4169], [-17668, -4574], [-18363, -5233], [-18588, -6136], [-18902, -6618], [-19275, -6432], [-19666, -6624], [-20058, -6246], [-20716, -6083], [-21692, -6650], [-21986, -7796], [-21771, -8226], [-21852, -8521], [-23213, -8460], [-24815, -8650], [-26457, -9733], [-27344, -13141], [-27501, -13985], [-27523, -15147], [-27919, -15464], [-28367, -15539], [-28513, -16036], [-28530, -16507], [-28921, -17069], [-28906, -17564], [-28995, -17902], [-28846, -18406], [-28927, -19066], [-29190, -19235], [-29563, -19885], [-29553, -20623], [-28013, -21390], [-27694, -21313], [-27376, -21336], [-27144, -21539], [-26832, -21564], [-26271, -21848], [-26010, -21945], [-25480, -22280], [-25330, -22480], [-25040, -22470], [-24930, -22260], [-24417, -22976], [-23650, -23019], [-23349, -22931], [-22409, -23344], [-21569, -24571], [-20943, -25626], [-20945, -26080], [-20615, -26465], [-18904, -27160], [-18768, -28051], [-18249, -28806], [-18009, -29664], [-17603, -30526], [-17090, -31128], [-16828, -31567], [-16384, -31775], [-16093, -31992], [-15728, -31979], [-15620, -31511], [-15379, -31098], [-14929, -30958], [-14419, -30997], [-13659, -31747], [-13806, -31845], [-13583, -32631], [-13380, -33026], [-13192, -33244], [-12828, -33307], [-12048, -32739], [-11541, -32257], [-11036, -32015], [-10593, -32046], [-10069, -31627], [-9452, -31235], [-9028, -30668], [-8221, -29416], [-8709, -28176], [-7941, -27442], [-7844, -26335], [-7693, -25850], [-7688, -25685], [-7812, -25297], [-7870, -24651], [-7417, -24418], [-7140, -24655], [-6929, -24610], [-6794, -24627], [-6683, -24598], [-6698, -24219], [-6723, -24086], [-6780, -23993], [-7186, -23608], [-7184, -23546], [-7250, -23427], [-7973, -23026], [-8125, -22895], [-8132, -22680], [-8161, -22616], [-8229, -22552], [-8323, -22516], [-8310, -22474], [-8421, -22371], [-8779, -21654], [-8939, -21495], [-8910, -21388], [-8811, -21312], [-8713, -21138], [-8757, -21065], [-8995, -20909], [-9063, -20754], [-8961, -20563], [-8784, -20335], [-8662, -20267], [-6273, -18463], [-6094, -18391], [-6019, -18323], [-5914, -18042], [-5818, -17960], [-5783, -17887], [-5801, -17675], [-5740, -17609], [-5551, -17551], [-5069, -17499], [-4971, -17531], [-4792, -17482], [-4687, -17492], [-4566, -17535], [-4563, -17562], [-4322, -17612], [-4100, -17557], [-3981, -17420], [-3879, -17405], [-3749, -17336], [-3570, -17418], [-3508, -17411]];
/** Muratpaşa's border on land, from the hotels of Lara over the airport to Pınarbaşı, where the three districts meet. */
const CITY: P[] = [[13190, 5266], [13015, 5354], [12952, 5342], [12939, 5406], [12837, 5482], [12624, 5557], [12597, 5864], [12524, 5935], [12415, 5920], [12374, 5780], [12293, 5818], [12079, 5759], [11859, 5788], [11684, 5604], [11714, 5831], [11772, 5890], [11431, 6493], [11468, 6641], [11238, 6706], [11191, 6679], [11054, 6178], [10951, 6096], [10756, 6052], [10742, 6195], [10811, 6372], [10525, 6463], [9698, 6135], [9723, 5953], [9988, 5219], [10212, 4843], [9851, 4524], [9378, 4185], [8925, 3901], [8768, 3881], [6738, 8368], [6627, 8465], [6446, 8515], [5910, 8325], [5749, 8664], [5626, 8817], [5245, 9009], [3770, 5741], [3732, 5568], [3650, 4137], [3398, 4118], [2076, 4190], [1106, 4062], [785, 3991], [-341, 3559], [-1586, 2687], [-1788, 2505], [-3974, -105]];
/** The town in Kepez: its outer line, from the glasshouses north-east of Varsak round by the cliffs and the forest to the industrial estate, read off satellite images. */
const KEPEZ_EDGE: P[] = [[500, 10450], [-300, 11000], [-1300, 11600], [-2500, 12100], [-3300, 11950], [-4500, 11720], [-5650, 11720], [-6100, 11000], [-6100, 10200], [-6400, 9700], [-7400, 9550], [-7500, 8900], [-6900, 8400], [-6600, 7750], [-5900, 7600], [-5150, 7150], [-5200, 6700], [-5900, 5950], [-6900, 5450], [-7650, 5900], [-8300, 6600], [-9200, 6750], [-9750, 6300], [-9650, 5600], [-8900, 5250], [-8250, 4900], [-8300, 3500], [-8800, 3050], [-8950, 2100], [-9900, 1650], [-10250, 950]];
const KEPEZ: P[] = [...KEPEZ_EDGE, [-10550, 400], [-9900, -1000], [-9550, -2400], [-9450, -3350], [-7800, -3300], [-7400, -300], [-5000, 300], [-3400, 700], [0, 900], [1200, 3000]];
/** All of Muratpaşa, with some sea before it. */
const MURATPASA: P[] = [...CITY, [-3700, -2600], [14300, -1000], [14300, 4700]];
/** The line `far` metres out from a convex outline, given by its corners counter-clockwise. */
const around = (corners: P[], far: number): P[] => corners.flatMap((p, i) => {
  const out = (a: P, b: P) => Math.atan2(a[0] - b[0], b[1] - a[1]), from = out(corners.at(i - 1)!, p), turn = (out(p, corners[(i + 1) % corners.length]) - from + 4 * Math.PI) % (2 * Math.PI), n = Math.ceil(turn / 0.16);
  return Array.from({ length: n + 1 }, (_, k): P => [Math.round(p[0] + far * Math.cos(from + (turn * k) / n)), Math.round(p[1] + far * Math.sin(from + (turn * k) / n))]);
});
/** The airport's outermost corners, and five kilometres out from its fence. */
const CORNERS: P[] = [[8806, 3761], [6748, 8335], [6384, 8489], [4944, 8223], [4288, 6763], [4720, 4484], [6836, 2866]];
const ROUND = around(CORNERS, 5000);
/** Akdeniz Üniversitesi's outermost corners, from its western gate, and two kilometres out from its wall. */
export const CAMPUS = around([[-6269, -1657], [-5124, -2524], [-3430, -1753], [-3353, -1644], [-3762, -507], [-3910, -268], [-4046, -250], [-4130, -279], [-5565, -1051], [-6282, -1629]], 2000);
/** The Expo grounds' outermost corners, where the climate summit of 2026 met, and two kilometres out from their fence. */
export const EXPO = around([[9559, 14127], [9852, 13577], [10946, 14070], [11276, 14233], [11265, 14429], [11106, 14738]], 2000);
/** The Land of Legends in Kadriye with its car parks, its outermost corners, and a kilometre out from its fence. */
export const LEGENDS = around([[23240, 12175], [23985, 12060], [24010, 12180], [23640, 12770], [23305, 13092], [23130, 13250], [22990, 13085], [23050, 12640]], 1000);
/** The road there from the end of Kundu's tourism road, over the Aksu and along the pine woods, and how far to either side of it the map goes: farther on the right where it runs beside the Aksu, to take in the other bank. */
export const ROAD: P[] = [[17950, 7020], [17900, 7980], [18200, 8690], [18460, 8890], [18620, 9210], [19150, 9660], [19620, 10140], [20060, 10700], [20480, 10960], [21160, 11040], [21600, 11345], [22260, 11850], [23000, 12100]], BESIDE = 330, BANK = [330, 900, 620];
/** A strip along a line; to its right it may be wider at the first points. */
const strip = (l: P[], half: number, right: number[]): P[] => { const side = (s: 1 | -1) => l.map(([x, y], i): P => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), w = s * (s > 0 ? right[i] ?? half : half); return [Math.round(x + ((b[1] - a[1]) / d) * w), Math.round(y - ((b[0] - a[0]) / d) * w)]; }); return [...side(1), ...side(-1).reverse()]; };
export const TO_LEGENDS = strip(ROAD, BESIDE, BANK);
/** Where the coastal band ends in the east, past the Aksu's mouth. */
const END = 18900;
/** Everything drawn west of the coastal band, with a stretch of sea far enough out that its other sides never matter. South of the cape the line keeps off the next district's shore. */
const WEST: P[] = [[-3500, 1330], [-3750, -200], ...BORDER, [-3300, -17450], [2400, -21900], [6600, -33000], [9000, -60000], [40000, -60000], [40000, 1330]];
/** Where the clouds begin over the open sea, from the cape round to the Aksu. */
export const SEAWARD: P[] = [[-3300, -17450], [-2300, -18100], [-1700, -17300], [-2500, -14500], [-3000, -12000], [-2700, -9000], [-2300, -6500], [-1500, -4300], [-300, -2900], [2500, -2900], [6300, -3000], [9800, -900], [13800, 2100], [18900, 5000]];
/** Round the airport and the Expo grounds, from the coastal band to Kepez. */
const EAST = (() => {
  const free = (p: P[], q: P[]) => { const k = p.findIndex((v, i) => !inside(q, ...v) && inside(q, ...p.at(i - 1)!)), l = [...p.slice(k), ...p.slice(0, k)]; return l.filter(v => !inside(q, ...v)); };   // from where it leaves the other to where it enters it
  const west = free(ROUND, EXPO), k = west.findIndex(p => p[0] < 600 || p[1] < 3700), east = west.filter(([x, y], i) => i > k && x > 6000 && y > 5150);
  return [...east, ...free(EXPO, ROUND), ...west.slice(0, k)];
})();
/** From the map's old end at the Aksu's mouth out along the road to Kadriye, round the park and back. */
const BELEK = (() => {
  const n = ROAD.length, right = TO_LEGENDS.slice(0, n), left = TO_LEGENDS.slice(n), out = (p: P) => !inside(LEGENDS, ...p), k = LEGENDS.findIndex((p, i) => !inside(TO_LEGENDS, ...p) && inside(TO_LEGENDS, ...LEGENDS.at(i - 1)!)), round = [...LEGENDS.slice(k), ...LEGENDS.slice(0, k)].filter(p => !inside(TO_LEGENDS, ...p));
  return [[END, 8130] as P, ...right.filter(p => p[1] > 8130 && out(p)), ...round, ...left.filter(p => p[1] > inland(p[0]) + 60 && out(p))];
})();
/** The edge as the clouds follow it: a closed line, counter-clockwise. */
export const RIM: P[] = [...BORDER.slice(39), ...SEAWARD, ...BELEK, [17500, 7420], [16000, 6560], [14500, 5460], [13720, 5095], ...EAST, ...KEPEZ_EDGE];

const MARGIN = 130;   // the border itself still lies clear
/** Metres past the edge of what is drawn; negative inside. */
export function beyond(x: number, y: number): number {
  const city = y > -5000 && x > -10700 ? Math.min(off(MURATPASA, x, y), off(KEPEZ, x, y), off(ROUND, x, y), off(EXPO, x, y), off(CAMPUS, x, y)) : Infinity;
  if (x > 17000) return Math.min(off(LEGENDS, x, y), off(TO_LEGENDS, x, y), Math.max(y - inland(x), x - END));
  return Math.min(city, x > -3500 ? Math.max(y - inland(x), y < -17000 ? off(WEST, x, y) : -1e4) : off(WEST, x, y));
}
function off(p: P[], x: number, y: number): number {
  let d = Infinity;
  for (let i = 0; i < p.length; i++) {
    const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1), q = (x - ax - ex * t) ** 2 + (y - ay - ey * t) ** 2;
    if (q < d) d = q;
  }
  return (inside(p, x, y) ? -Math.sqrt(d) : Math.sqrt(d)) - MARGIN;
}

const STEP = 8, EW = Math.ceil(SPAN_X / STEP) + 2, EH = Math.ceil(SPAN_Y / STEP) + 2;
/** The same over a section's grid, a value every few metres: it is asked for at every pixel. */
export function edgeGrid(): Float32Array {
  const out = new Float32Array(new SharedArrayBuffer(EW * EH * 4));
  for (let j = 0; j < EH; j++) for (let i = 0; i < EW; i++) out[j * EW + i] = beyond(GX + i * STEP, GY + j * STEP);
  return out;
}
export function edgeAt(g: Float32Array, x: number, y: number): number {
  const u = clamp((x - GX) / STEP, 0, EW - 1.001), v = clamp((y - GY) / STEP, 0, EH - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * EW + i;
  return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + EW] * (1 - a) + g[k + EW + 1] * a) * b;
}
