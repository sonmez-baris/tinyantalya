// Voyage Kundu, opened in May 2026: a pale stone block across the head behind a striped gate, two sawtooth wings with planted roofs and lagoon rooms on
// dark canals, timber pavilions along one straight garden walk, a white slide tower, long dark pools, straw-coloured shades on the lawn and on the sand.
// Read off satellite images of 2026, the hotel's drone photographs of summer 2026 and its factsheet.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const STONE = 0xe8dfd0, TRIM = 0xf3efe6, ROOF = 0xd9d0c1, GREEN = 0x6d9446, TIMBER = 0x6e4a39, PANEL = 0xdccfbb, FIN = 0xc4b09a, CANVAS = 0xe9dcc0, SLIDE = 0xf6f6f2;
/** Towards the sea, and along the shore: the whole hotel is laid out on these two. */
const SEA: P = [0.5, -0.866], ALONG: P = [0.866, 0.5], BEACH: P = [0.885, 0.466];
const HEAD: P[] = [[17367, 6585], [17487, 6652], [17476, 6674], [17355, 6607]];
/** The low green-roofed halls behind the head block: the main restaurant to the west, the east terrace and the way between them. */
const HALLS: P[][] = [
  [[17431, 6595], [17423, 6608], [17366, 6576], [17382, 6548], [17402, 6559], [17412, 6541], [17450, 6562], [17443, 6575]],
  [[17493, 6648], [17506, 6628], [17457, 6601], [17447, 6621]],
  [[17453, 6607], [17437, 6599], [17431, 6595], [17423, 6608], [17445, 6620]],
];
/** The ground floor of the two wings, under gardens. */
const WEST_BASE: P[] = [[17383, 6550], [17399, 6531.5], [17449, 6444], [17452.5, 6425], [17480.5, 6443], [17468, 6464], [17447, 6470], [17420, 6520], [17406, 6560]];
const EAST_BASE: P[] = [[17500, 6590], [17520, 6600], [17570, 6509], [17583, 6498], [17542.5, 6478], [17536, 6488], [17548, 6501], [17540, 6512], [17497, 6585]];
const CANAL_W: P[] = [[17387, 6526], [17443, 6428], [17450, 6412], [17488, 6432], [17483, 6440], [17455, 6422], [17446, 6438], [17440, 6448], [17395, 6529]];
const CANAL_E: P[] = [[17531, 6603], [17592, 6491], [17551, 6466], [17545, 6475], [17583, 6494], [17574, 6511], [17524, 6600]];
const MAIN_POOL: P[] = [[17546, 6385], [17557, 6367], [17617, 6401], [17607, 6419]], ADULT_POOL: P[] = [[17486, 6349], [17492, 6338], [17546, 6365], [17537, 6377]];
const SLIDE_POOL: P[] = [[17557, 6430], [17564, 6418], [17582, 6428], [17575, 6439]], KIDS_POOL: P[] = [[17613, 6422], [17624, 6403], [17636, 6410], [17625, 6429]];
/** The garden walk from the lobby to the beach, and its second leg past the lawn. */
const WALK: P[] = [[17441, 6600], [17468, 6553], [17492, 6512], [17510, 6479], [17524, 6455]], SHORE_WALK: P[] = [[17495, 6466], [17525, 6414], [17545, 6382], [17558, 6362], [17570, 6345]];
/** Pavilions of the courtyard: middle, length along the shore, depth, whether the roof is planted. */
const PAVILIONS: [P, number, number, boolean][] = [
  [[17489, 6590], 13, 9, false], [[17490, 6572], 12, 12, false], [[17481, 6570], 8, 13, true], [[17498, 6552], 17, 11, true], [[17487, 6545], 10, 11, false], [[17506, 6535], 10, 14, false], [[17515, 6540], 7, 14, true],
  [[17517, 6510], 10, 19, false], [[17526, 6515], 8, 16, true], [[17447, 6535], 16, 22, false], [[17459, 6522], 12, 9, false], [[17466, 6504], 11, 15, false], [[17480, 6484], 13, 14, false], [[17470, 6479], 7, 20, true],
];
/** White tables outside the restaurants. */
const TERRACES: P[] = [[17467, 6531], [17474, 6513], [17481, 6537], [17504, 6511], [17489, 6492], [17480, 6499]];
/** The flumes off the slide tower: points and heights, as they are seen from above. */
const FLUMES: [number, number, number][][] = [
  [[17561, 6452, 9], [17565, 6448, 8.2], [17570, 6445, 7.4], [17577, 6445, 6.4], [17578, 6440, 5.4], [17573, 6437, 4.4], [17572, 6442, 3.4], [17576, 6446, 2.6], [17573, 6449, 1.9], [17569, 6445, 1.4], [17574, 6435, 0.3]],
  [[17556, 6449, 9], [17560, 6443, 8], [17558, 6437, 6.6], [17552, 6438, 5.4], [17552, 6443, 4.4], [17557, 6445, 3.4], [17562, 6441, 2.2], [17567, 6431, 0.3]],
  [[17559, 6450, 9], [17562, 6444, 8.2], [17560, 6437, 7], [17556, 6432, 5.8], [17560, 6429, 4.8], [17561, 6433, 4], [17554, 6436, 3], [17552, 6441, 2.4], [17558, 6442, 1.6], [17565, 6430, 0.3]],
  [[17559, 6451, 9], [17563, 6444, 5.4], [17569, 6432, 0.3]], [[17561, 6452, 9], [17565, 6445, 5.4], [17571, 6433, 0.3]], [[17558, 6450, 9], [17562, 6443, 5.4], [17567, 6431, 0.3]],
];

export const voyage: Resort = {
  name: "Voyage Kundu", zone: ZONES.voyage,
  decks: [{ p: ccw([[17370, 6560], [17440, 6660], [17520, 6650], [17610, 6490], [17480, 6420]]), out: 8 }, { p: ccw([[17470, 6385], [17510, 6450], [17590, 6485], [17655, 6390], [17590, 6340], [17510, 6330]]), out: 8 }],
  pools: [
    { p: CANAL_W, c: C.POND, rim: 0.6 }, { p: CANAL_E, c: C.POND, rim: 0.6 }, { p: MAIN_POOL, c: C.POND, rim: 0 }, { p: ADULT_POOL, c: C.POND, rim: 0 }, { p: SLIDE_POOL, rim: 0.5 },
    { p: KIDS_POOL, c: C.AZURE, rim: 0.5 },
  ],
  courts: [
    { kind: "tennis", at: [17610.5, 6452], u: SEA, l: 35, w: 18, round: C.TARTAN, inner: C.HARD }, { kind: "padel", at: [17601, 6439], u: SEA, l: 23, w: 12, round: C.PITCH },
    { kind: "volley", at: [17674, 6333], u: SEA, l: 21, w: 12 },
  ],
  lots: [{ l: [[17403, 6712], [17417, 6721]], full: 0.6 }, { l: [[17335, 6668], [17343, 6681]], full: 0.5 }],
  edges: [
    { l: [[17326, 6624], [17353, 6574], [17384, 6519], [17427, 6439], [17454, 6391], [17491, 6328], [17519, 6283]], kind: "wall", h: 1.8, c: 0xe9e5dc },
    { l: [[17329, 6623], [17356, 6573], [17387, 6518], [17430, 6438], [17457, 6390], [17494, 6328], [17520, 6287]], kind: "hedge", h: 2.2, w: 2 },
    { l: [[17464, 6754], [17484, 6718], [17598, 6514], [17668, 6393], [17685, 6360]], kind: "fence", h: 2, c: 0x6d6a66 },
    { l: [[17462, 6750], [17482, 6715], [17595, 6513], [17665, 6393], [17682, 6361]], kind: "hedge", h: 2, w: 1.8 },
  ],
  rows: [
    { l: [[17561, 6366], [17614, 6396]], side: -1, rows: 2, step: 3.4, kind: "square", c: CANVAS }, { l: [[17548, 6390], [17604, 6422]], step: 3.4, kind: "square", c: CANVAS },
    { l: [[17496, 6338], [17544, 6361]], side: -1, rows: 2, step: 3.4, kind: "square", c: CANVAS }, { l: [[17618, 6402], [17611, 6416]], side: -1, step: 3.4, kind: "square", c: CANVAS },
    { l: [[17614, 6396], [17637, 6408]], side: -1, step: 3.6, kind: "square", c: CANVAS }, { l: [[17600, 6427], [17630, 6434]], step: 3.6, kind: "square", c: CANVAS },
  ],
  fields: [
    { p: ccw([[17499, 6326], [17517, 6305], [17527, 6311], [17574, 6337], [17555, 6350], [17546, 6355], [17502, 6334]]), u: BEACH, dx: 5.4, dy: 5.4, kind: "square", c: CANVAS },
    { p: ccw([[17581, 6350], [17595, 6323], [17656, 6355], [17640, 6391], [17626, 6396], [17580, 6372]]), u: BEACH, dx: 5.6, dy: 5.6, kind: "square", c: CANVAS },
    { p: ccw([[17538, 6418], [17547, 6406], [17560, 6413], [17551, 6427]]), u: ALONG, dx: 3.6, dy: 3.6, kind: "square", c: CANVAS, full: 1 },
    { p: ccw([[17541, 6395], [17547, 6385], [17540, 6381], [17534, 6391]]), u: ALONG, dx: 3.6, dy: 3.6, kind: "square", c: CANVAS, full: 1 },
  ],
  palmRows: [
    [[17455, 6416], [17484, 6433]], [[17552, 6464], [17590, 6487]], [[17524, 6432], [17540, 6428], [17529, 6452]], [[17546, 6366], [17585, 6318]], [[17498, 6330], [17521, 6293]],
    [[17475, 6563], [17506, 6510]], [[17458, 6566], [17486, 6518]],
  ],
  lamps: [WALK, SHORE_WALK, [[17370, 6690], [17388, 6655], [17410, 6662], [17444, 6680], [17430, 6716]], [[17477, 6718], [17560, 6566], [17630, 6450]]],
  // the lawns and sands are planted by hand; along the walks the garden is young and open
  tree: (x, y, r, k) => {
    if ((y < 6400 && x > 17492) || (x > 17368 && x < 17446 && y > 6652 && y < 6712)) return null;
    for (const w of [WALK, SHORE_WALK]) for (let i = 1; i < w.length; i++) { const [ax, ay] = w[i - 1], dx = w[i][0] - ax, dy = w[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); if (Math.hypot(x - ax - dx * t, y - ay - dy * t) < 7) return null; }
    if (y > 6660) return "pine";
    if (y > 6400 && y < 6600 && x > 17420 && x < 17530) return k < 0.3 ? "citrus" : k < 0.45 ? "palm" : k < 0.6 ? "leaf" : null;
    return r > 2.6 ? (k < 0.55 ? "pine" : "leaf") : k < 0.35 ? "palm" : "leaf";
  },

  ground({ paint, way, ring }) {
    // the front garden inside its loop of pale drive, the gate's forecourt, the ramp to the garage
    paint(ccw([[17327, 6630], [17336, 6684], [17378, 6705], [17440, 6740], [17462, 6752], [17482, 6716], [17490, 6680], [17440, 6645], [17352, 6598]]), C.LAWN);
    paint(ccw([[17338, 6680], [17378, 6702], [17403, 6721], [17422, 6731], [17430, 6718], [17405, 6702], [17384, 6693], [17352, 6676]]), C.KORDON);
    const loop: P[] = [[17374, 6692], [17392, 6701], [17418, 6716], [17432, 6718], [17443, 6700], [17448, 6683], [17440, 6675], [17424, 6668], [17408, 6660], [17396, 6650], [17387, 6654], [17374, 6676], [17367, 6688]];
    way([...loop, loop[0]], 8, C.KORDON); way([[17404, 6658], [17418, 6644]], 16, C.KORDON);
    paint(ccw(curve([[17388, 6664], [17398, 6657], [17414, 6668], [17432, 6676], [17436, 6688], [17424, 6706], [17406, 6700], [17390, 6690], [17384, 6676]], 4)), C.LAWN);
    way([[17397, 6668], [17404, 6674], [17414, 6677], [17424, 6683]], 2.2, C.BEDS); way([[17388, 6682], [17396, 6690], [17406, 6694]], 1.6, C.KORDON);
    paint(ccw([[17348, 6674], [17355, 6678], [17364, 6660], [17357, 6655]]), C.TARMAC); paint(ccw([[17352, 6652], [17362, 6657], [17368, 6646], [17358, 6640]]), C.TARMAC);
    way([[17355, 6680], [17345, 6668], [17351, 6655], [17345, 6640], [17333, 6628], [17356, 6578], [17387, 6519], [17430, 6438], [17457, 6391], [17494, 6328], [17517, 6288]], 4.6, C.KORDON);
    way([[17428, 6718], [17469, 6733], [17500, 6680], [17580, 6537], [17634, 6443], [17675, 6370]], 6, C.KORDON);
    // two little courts for games among the trees beside the gate
    for (const q of [[17443, 6706], [17455, 6712]] as P[]) { paint(rect(q, SEA, 17, 10), C.HARD); ring(rect(q, SEA, 15, 8), 0.24, C.LINE); }
    // the terraces of the lagoon rooms
    for (const p of [[[17395, 6529], [17440, 6448], [17446, 6438], [17450, 6444], [17399, 6532]], [[17455, 6421], [17483, 6440], [17480, 6444], [17452, 6426]], [[17524, 6600], [17574, 6511], [17570, 6509], [17520, 6598]], [[17545, 6475], [17583, 6494], [17581, 6499], [17542, 6479]]] as P[][]) paint(ccw(p), C.PLAZA);
    // the courtyard: lawns, beds, sandy garden paths under the wings, the walks
    paint(ccw([[17384, 6540], [17446, 6578], [17458, 6602], [17500, 6600], [17546, 6510], [17590, 6490], [17540, 6410], [17502, 6408], [17466, 6400], [17448, 6420]]), C.LAWN);
    for (const p of [[[17462, 6452], [17478, 6466], [17494, 6462], [17500, 6440], [17486, 6428], [17468, 6436]], [[17474, 6418], [17492, 6428], [17512, 6422], [17508, 6408], [17488, 6402]], [[17536, 6456], [17552, 6464], [17552, 6434], [17540, 6428], [17526, 6450]], [[17450, 6578], [17462, 6586], [17470, 6572], [17460, 6560]], [[17488, 6462], [17500, 6468], [17508, 6452], [17498, 6448]]] as P[][]) paint(curve(p, 4), C.BEDS);
    way([[17500, 6576], [17512, 6556], [17524, 6532], [17530, 6512], [17540, 6496], [17546, 6484]], 6, C.PATH); way([[17412, 6548], [17424, 6536], [17432, 6516], [17452, 6488], [17462, 6470]], 4, C.PATH);
    way(WALK, 6.5, C.PLAZA); way(SHORE_WALK, 4.4, C.PLAZA); way([[17510, 6479], [17495, 6465]], 5, C.PLAZA);
    for (const l of [[[17448, 6562], [17480, 6580]], [[17462, 6540], [17512, 6568]], [[17470, 6508], [17530, 6542]], [[17468, 6468], [17540, 6508]], [[17480, 6455], [17508, 6470]], [[17506, 6445], [17528, 6458]]] as P[][]) way(l, 2.6, C.PLAZA);
    for (const q of TERRACES) paint(rect(q, ALONG, 11, 8), C.BOARDS);
    paint(ccw([[17510, 6443], [17524, 6417], [17541, 6427], [17527, 6452]]), C.LAWN);
    // the theatre's pale court, the decks of dark boards round the pools and the slides
    paint(ccw([[17466, 6384], [17510, 6408], [17518, 6416], [17540, 6378], [17490, 6350], [17478, 6356]]), C.PLAZA);
    paint(ccw([[17486, 6330], [17549, 6362], [17556, 6352], [17621, 6390], [17642, 6405], [17627, 6432], [17612, 6426], [17590, 6426], [17581, 6445], [17566, 6458], [17549, 6450], [17546, 6434], [17556, 6418], [17538, 6432], [17532, 6420], [17542, 6395], [17534, 6384], [17488, 6362], [17480, 6346]]), C.DECK);
    paint(ADULT_POOL, C.DECK); way(SHORE_WALK, 4.4, C.PLAZA);
    // the lawns above the beach, the flower ring where the walks meet, boards across the sand
    paint(ccw([[17496, 6328], [17520, 6291], [17590, 6325], [17572, 6346], [17552, 6354], [17494, 6338]]), C.LAWN);
    paint(ccw([[17577, 6356], [17593, 6321], [17660, 6356], [17650, 6380], [17640, 6396], [17577, 6372]]), C.LAWN);
    paint(ccw([[17520, 6290], [17660, 6362], [17672, 6340], [17552, 6256]]), C.SAND);
    way([[17558, 6362], [17570, 6345], [17584, 6340], [17592, 6326], [17600, 6314]], 3.4, C.PLAZA); way([[17560, 6352], [17576, 6361], [17584, 6344]], 3, C.PLAZA);
    paint(curve([[17564, 6346], [17572, 6354], [17580, 6348], [17574, 6340]], 4), C.BEDS); way([[17654, 6376], [17664, 6356], [17660, 6342]], 3, C.PLAZA);
    for (const t of [40, 108]) way([[17531 + BEACH[0] * t, 6291 + BEACH[1] * t], [17531 + BEACH[0] * t + 11, 6291 + BEACH[1] * t - 21]], 2.4, C.WOOD);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, bush, heightAt, on, slide, shade, plant, palm, lounger, parasol, person, crowd, plain, floor } = s;
    const g = heightAt(17440, 6560), top = g + 14.4;
    const at = ([x, y]: P, a: number, b: number): P => [x + ALONG[0] * a + SEA[0] * b, y + ALONG[1] * a + SEA[1] * b];
    /** A flat roof laid out as a garden: a pale kerb, the planting inside it, shrubs. */
    const garden = (p: P[], z: number, seed: number, shrubs: number) => {
      const q = ccw(p), xs = q.map(v => v[0]), ys = q.map(v => v[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, inner = offset(q, -0.9);
      prism(q, z, z + 0.3, plain(TRIM)); prism(inner, z + 0.3, z + 0.42, plain(0x5f7f3f, GREEN));
      for (let k = 0, put = 0; k < shrubs * 6 && put < shrubs; k++) { const x = x0 + hash(seed, k, 1) * w, y = y0 + hash(seed, k, 2) * h; if (!inside(offset(q, -2), x, y)) continue; put++; bush(x, y, 0.6 + hash(seed, k, 3) * 0.8, seed + k, z + 0.3); }
    };
    // ---- the head block: a glass lobby floor, four floors of deep balconies, the screen of fins towards the sea
    const zh = heightAt(17427, 6630), face = unit(HEAD[0], HEAD[1]), out: P = [face[1], -face[0]];
    /** A point `t` metres along the sea front of the head block, `d` metres out from it. */
    const front = (t: number, d: number): P => [HEAD[0][0] + face[0] * t + out[0] * d, HEAD[0][1] + face[1] * t + out[1] * d];
    prism(ccw(HEAD), zh - 1.5, zh + 4.8, { wall: Wall.CURTAIN, wc: 0xd8d0c2, rc: ROOF });
    prism(ccw(HEAD), zh + 4.8, zh + 18.4, { wall: Wall.BALCONY, wc: STONE, rc: ROOF, floor: 3.4 });
    // its balconies stand out in pale trays, planted here and there
    for (let f = 0; f < 4; f++) for (let k = 0; k < 29; k++) { const t = 4.6 + k * 4.6, z = zh + 4.8 + f * 3.4; if ((t > 39 && t < 98 && (f < 3 || (t > 39 && t < 45) || (t > 92))) || k % 7 === 6) continue; box(...front(t, 0.55), face, 3.3, 1.1, z, z + 0.85, plain(TRIM, 0xcfc6b6)); if (hash(f, k, 3103) < 0.35) bush(...front(t + 0.9, 0.7), 0.55, 3104 + f * 40 + k, z + 0.7); }
    prism(ccw(HEAD), zh + 18.4, zh + 18.9, plain(TRIM, ROOF)); prism(offset(ccw(HEAD), -1.4), zh + 18.9, zh + 19, plain(0xcfc6b6));
    for (const [t, l] of [[0.9, 1.8], [42, 3.4], [95, 3.4], [136.4, 1.8]]) box(...front(t, 0.3), face, l, 0.9, zh - 1, zh + 19, plain(STONE, TRIM));
    for (let t = 6; t < 132; t += 4.6) box(...front(t, -1.2), face, 0.3, 1.6, zh + 18.9, zh + 19.5, plain(TRIM));
    plant(HEAD, zh + 19, 46, 3101);
    for (let k = 0; k < 9; k++) { const q = front(14 + k * 13.5, -12 - (k % 3)); box(...q, face, 6 + (k % 2) * 3, 2.6, zh + 19, zh + 20.1 + (k % 3) * 0.4, plain(0xaeb4b7, 0xd5d9da)); }
    // the screen: thin fins two floors high in front of the middle, a tall glass hall behind and below it
    box(...front(68.5, 0.9), face, 38, 1.4, zh - 1, zh + 8, { wall: Wall.CURTAIN, wc: 0xcfc6b8, rc: ROOF });
    for (let t = 49.5; t <= 87.5; t += 1.15) box(...front(t, 2.2), face, 0.35, 0.5, zh + 7, zh + 14.6, plain(FIN, 0xd6c6b0));
    for (const z of [zh + 7, zh + 14.4]) box(...front(68.5, 2.2), face, 38.6, 0.7, z, z + 0.4, plain(0xd6c6b0));
    // the entrance to the north: a box of fins on columns with its planted roof
    { const q: P = [17412, 6647];
      for (const a of [-9, 0, 9]) for (const b of [-4.5, 0]) rod(at(q, a, b), zh - 1, at(q, a, b), zh + 6, 0.45, STONE);
      prism(rect(q, ALONG, 24, 12), zh + 6, zh + 11.5, { wall: Wall.LOUVRES, wc: FIN, rc: 0x9a6a4a });
      for (let t = -11.4; t <= 11.4; t += 1.2) box(...at(q, t, -6.2), ALONG, 0.35, 0.4, zh + 6, zh + 11.6, plain(0xd8c8b2));
      prism(rect(q, ALONG, 22, 10), zh + 11.5, zh + 11.8, plain(0x86543c, 0x9a5c40)); }
    // ---- the gate: a dark pergola striped with canvas over the way in, a white fence of blades, the name in a bed of shrubs
    { const q: P = [17392.5, 6708.5], u: P = [0.874, 0.486], v: P = [0.486, -0.874], z = heightAt(...q), p = (a: number, b: number): P => [q[0] + u[0] * a + v[0] * b, q[1] + u[1] * a + v[1] * b];
      for (const a of [-13, -4, 4, 13]) for (const b of [-5.5, 5.5]) rod(p(a, b), z - 0.4, p(a, b), z + 5.4, 0.22, 0x4a3b33);
      for (let k = 0; k < 14; k++) box(...p(-13 + k * 2, 0), v, 13, 1.9, z + 5.4, z + 5.7, plain(0x4a3b33, k < 3 || k > 10 ? 0x5a463b : k % 2 ? 0xe4d8c2 : 0xc9b9a0));
      for (const b of [-6.4, 6.4]) box(...p(0, b), u, 28, 0.5, z + 5.2, z + 5.9, plain(0x3f322c));
      block(rect(p(-1, 0), u, 3.4, 2.4), 3, 0xf1ede5, 0x4a3b33, { wall: Wall.GLASS }); }
    for (const l of [[[17336, 6687], [17377, 6708]], [[17407, 6724], [17437, 6741]], [[17446, 6745], [17462, 6754]]] as P[][]) walk(l, 1.1, 0.5, (x, y, dx, dy) => { if (on([x, y])) { const z = heightAt(x, y); box(x, y, [dx, dy], 0.55, 0.3, z - 0.4, z + 2.6, plain(0xf4f1ea)); } });
    { const q: P = [17419, 6727]; box(q[0], q[1], [0.874, 0.486], 16, 1.4, heightAt(...q) - 0.5, heightAt(...q) + 1.6, plain(0x5b6b45, 0x6d8a46)); board(17419, 6725, heightAt(...q) + 1.8, "VOYAGE", 1.5, 0xf6f2e8, 0x55483f); }
    block(rect([17340, 6683], [0.874, 0.486], 7, 6), 3.4, 0xf2eee6, 0xd9d2c4, { wall: Wall.GLASS });
    for (const [a, b] of [[[17348, 6675], [17357, 6655]], [[17356, 6679], [17365, 6660]]] as P[][]) walk([a, b], 2, 1, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.06, 0.5, z - 0.5, z + 1.1, plain(0xf1ede5)); });
    slats(ccw(rect([17461, 6694], ALONG, 18, 10)), 3.6, 0x7d4f3d, 1.3); slats(ccw(rect([17492, 6662], ALONG, 14, 20)), 3, 0xe9e2d4, 2);
    { const q: P = [17417, 6668]; rod(q, heightAt(...q), q, heightAt(...q) + 9, 0.09, 0xd9dcdb); box(17418, 6668, [1, 0], 1.9, 0.08, heightAt(...q) + 7.4, heightAt(...q) + 8.8, plain(0xd23b2e, 0xd23b2e, { airy: true })); }
    // ---- the halls behind the head block under their roof garden, with skylights let into it
    for (const [i, p] of HALLS.entries()) { block(ccw(p), 4.6, STONE, ROOF, { wall: Wall.GLASS }); garden(p, heightAt(17425, 6585) + 4.6, 3200 + i * 100, [34, 12, 6][i]); }
    { const z = heightAt(17425, 6585) + 5;
      for (const [q, w] of [[[17409, 6574], 9], [[17420, 6568], 9], [[17427, 6557], 9], [[17429, 6589], 7], [[17375, 6578], 5]] as [P, number][]) { prism(rect(q, ALONG, w, w * 0.8), z, z + 0.7, plain(TRIM)); prism(rect(q, ALONG, w - 2, w * 0.8 - 2), z + 0.7, z + 0.8, { roof: Roof.GLASSHOUSE, wc: 0x34464e, rc: 0x3f545c }); }
      slats(ccw(rect([17437, 6602], ALONG, 14, 12)), 8.2, 0xf1ede5, 2.2); }
    // ---- the wings: ground floor with a garden on it, three floors of rooms stepping in and out above, each step its own planted roof
    for (const [p, seed] of [[WEST_BASE, 3300], [EAST_BASE, 3400]] as [P[], number][]) { block(ccw(p), 4.2, STONE, ROOF, { wall: Wall.GLASS }); garden(p, g + 4.2, seed, 30); }
    for (const [a, b, n, seed] of [[[17398.5, 6554], [17459.5, 6442], 22, 3500], [[17509, 6594], [17563, 6498], 19, 3600]] as [P, P, number, number][]) {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]) / n;
      for (let k = 0; k < n; k++) {
        const e = (k % 2 ? 1.3 : -1.1) + (hash(seed, k, 1) - 0.5), w = 15.4 + (k % 2) * 1.6 + hash(seed, k, 2), q: P = [a[0] + u[0] * l * (k + 0.5) + ALONG[0] * e, a[1] + u[1] * l * (k + 0.5) + ALONG[1] * e], p = rect(q, ALONG, w, l + 0.25);
        prism(p, g + 4.2, top, { wall: Wall.BALCONY, wc: STONE, rc: TRIM, floor: 3.4, seed: seed + k });
        prism(rect(q, ALONG, w - 1.4, l - 1.2), top, top + 0.35, plain(0x5f7f3f, hash(seed, k, 3) < 0.5 ? GREEN : 0x5e8a50));
        for (const [side, c] of [[-1, 0x93604a], [1, 0x8a5a48]] as const) if (hash(seed, k, side + 5) < 0.55) box(...at(q, side * w * 0.3, 0), ALONG, 3.2, l * 0.6, top + 0.35, top + 0.6, plain(c, 0xa9735a));
        if (hash(seed, k, 7) < 0.4) bush(...at(q, (hash(seed, k, 8) - 0.5) * w * 0.6, 0), 0.7, seed + k, top + 0.3);
        if (k > 3 && k < n - 4 && k % 3 !== 2) box(...at(q, 0.6, 0), u, l * 0.7, 2.2, top + 0.35, top + 1.3 + hash(seed, k, 9) * 0.5, plain(0xb6bbbd, 0xdfe1e0));
        if (k % 4 === 1) box(...at(q, -w / 2 + 0.2, 0), ALONG, 0.5, l + 0.3, g + 4.2, top + 0.5, plain(TRIM));
      }
    }
    // the lagoon rooms: white walls between their terraces, timber pergolas over them, a slab with two loungers out in the water
    const lagoon = (a: P, b: P, side: 1 | -1) => {
      const u = unit(a, b), n: P = [-u[1] * side, u[0] * side], total = Math.hypot(b[0] - a[0], b[1] - a[1]), count = Math.round(total / 6.6), l = total / count;
      for (let k = 0; k <= count; k++) { const q: P = [a[0] + u[0] * l * k, a[1] + u[1] * l * k]; box(q[0] - n[0] * 2.2, q[1] - n[1] * 2.2, n, 4.6, 0.45, g - 1, g + 3.4, plain(0xf2eee7)); }
      for (let k = 0; k < count; k++) {
        const q: P = [a[0] + u[0] * l * (k + 0.5), a[1] + u[1] * l * (k + 0.5)];
        for (const t of [-1.8, -0.6, 0.6, 1.8]) box(q[0] + u[0] * t - n[0] * 2.4, q[1] + u[1] * t - n[1] * 2.4, n, 4.2, 0.55, g + 3.2, g + 3.4, plain(TIMBER, 0x9a6a4e, { airy: true }));
        box(q[0] + n[0] * 1.2, q[1] + n[1] * 1.2, u, l * 0.62, 2.4, g - 0.8, g + 0.4, plain(0xd9d2c5, 0xeeeae1));
        for (const t of [-0.8, 0.8]) lounger([q[0] + u[0] * t + n[0] * 1.2, q[1] + u[1] * t + n[1] * 1.2], n);
        bush(q[0] + u[0] * l * 0.4 - n[0] * 0.4, q[1] + u[1] * l * 0.4 - n[1] * 0.4, 0.8, 3700 + k, g);
      }
    };
    lagoon([17396, 6527], [17440, 6449], -1); lagoon([17456.5, 6423], [17482, 6439], -1); lagoon([17524.5, 6598], [17571, 6516], 1); lagoon([17546.5, 6476], [17581, 6495], -1);
    // ---- the courtyard: timber pavilions, their deep eaves, pale roof panels or planting
    for (const [i, [q, l, w, planted]] of PAVILIONS.entries()) {
      const z = heightAt(...q), h = z + 4 + (i % 3) * 0.25;
      prism(rect(q, ALONG, l - 2.4, w - 2.4), z - 0.6, h, { wall: Wall.CURTAIN, wc: TIMBER, rc: TIMBER });
      for (const a of [-1, 0, 1]) for (const b of [-1, 1]) rod(at(q, a * (l / 2 - 0.3), b * (w / 2 - 0.3)), z - 0.4, at(q, a * (l / 2 - 0.3), b * (w / 2 - 0.3)), h, 0.18, TIMBER);
      prism(rect(q, ALONG, l, w), h, h + 0.55, plain(0x7b533f, 0x8a6450));
      if (planted) { prism(rect(q, ALONG, l - 1.2, w - 1.2), h + 0.55, h + 0.7, plain(0x6a5a48, i % 2 ? 0x6b7a4c : 0x7a6656)); continue; }
      prism(rect(q, ALONG, l - 0.9, w - 0.9), h + 0.55, h + 0.68, plain(PANEL));
      for (let t = -l / 2 + 4; t < l / 2 - 2; t += 4) box(...at(q, t, 0), SEA, w - 0.9, 0.3, h + 0.68, h + 0.74, plain(0xa98d74));
      box(...q, ALONG, l - 0.9, 0.3, h + 0.68, h + 0.76, plain(0xa98d74));
      if (i % 4 === 1) { prism(rect(at(q, l * 0.15, -w * 0.1), ALONG, 3, 3), h + 0.7, h + 0.78, plain(0x46523a)); bush(...at(q, l * 0.15, -w * 0.1), 1.1, 3800 + i, h + 0.5); }
    }
    for (const [i, q] of TERRACES.entries()) for (let k = 0; k < 6; k++) { const p = at(q, (k % 3 - 1) * 3.4, (k < 3 ? -1.8 : 1.8)); table(p, 0xf6f3ec, 0.52, 0x8a6248); if ((i + k) % 5 === 0) parasol(p, CANVAS, 1.6); }
    // ---- the slide tower: a steel stair of platforms under a white awning, three coiling flumes and three straight ones, lane ropes below
    { const q: P = [17560, 6452], z = heightAt(17570, 6432);
      for (const a of [-5, 0, 5]) for (const b of [-2, 2]) rod(at(q, a, b), z - 0.5, at(q, a, b), z + 9.4, 0.2, 0xb9c0c3);
      for (const h of [3, 6, 8.8]) box(...q, ALONG, 11, 4.4, z + h, z + h + 0.25, plain(0xc9cdcd, 0xdfe2e2, { airy: true }));
      for (let k = 0; k < 6; k++) rod(at(q, -5 + (k % 2) * 4, -2.4), z + k * 1.5, at(q, -1 - (k % 2) * 4, -2.4), z + (k + 1) * 1.5, 0.18, 0xaeb5b8);
      canopy(ccw(rect(at(q, 1, 0), ALONG, 9, 5)), 11.6, SLIDE);
      for (const [i, f] of FLUMES.entries()) slide(f, i === 1 ? 0xe9eeef : SLIDE, i < 3 ? 1.3 : 1.7, i === 0);
      for (let k = 1; k < 5; k++) { const a: P = [17557 + k * 5, 6430 - k * 2.4], u = SEA; for (let t = -4; t <= 6; t += 1) { const p: P = [a[0] + u[0] * t, a[1] + u[1] * t]; if (inside(SLIDE_POOL, ...p)) box(...p, u, 0.8, 0.3, heightAt(...p), heightAt(...p) + 0.18, plain(Math.round(t) % 2 ? 0xc8372d : 0xf4f4f0)); } } }
    // the little ones' water: white and green shapes, tipping cups, two white sails beside it
    { const q: P = [17625, 6416], z = heightAt(...q);
      for (const [a, b, h, c] of [[0, 0, 3.6, 0xf4f4f0], [-4, 3, 2.4, 0x7fc08a], [3.5, -4, 2.6, 0x7fc08a], [-2, -5, 1.6, 0xe58fa8], [4, 3, 1.8, 0xf4f4f0]] as const) { const p = at(q, a * 0.8, b * 0.8); turn(...p, [[z, 0.3], [z + h, 0.3]], 0xdfe3e4); turn(...p, [[z + h - 0.3, 1.5], [z + h + 0.2, 1.3], [z + h + 0.8, 0.2]], c); }
      slide([[17622, 6418, 2.6], [17620, 6413, 1.4], [17621, 6409, 0.3]], 0x7fc08a, 1.2); slide([[17627, 6417, 2.4], [17630, 6413, 1.2], [17629, 6409, 0.3]], SLIDE, 1.2);
      for (const p of [[17630, 6401], [17636, 6405]] as P[]) canopy(ccw(rect(p, ALONG, 6, 6)), 3, 0xfaf9f6, { roof: Roof.TENT, slope: 0.4 }); }
    // ---- the long timber pergola bar between the slides and the big pool, a pale roof at each end and in the middle
    { const p = ccw([[17556, 6407], [17589, 6426], [17594, 6418], [17560, 6399]]); slats(p, 3.6, 0x86503a, 1.5); const u = unit([17556, 6407], [17589, 6426]);
      for (let t = -16; t <= 16; t += 4) box(17574.5 + u[0] * t, 6412.5 + u[1] * t, [-u[1], u[0]], 8.4, 0.3, heightAt(17575, 6412) + 3.9, heightAt(17575, 6412) + 4.1, plain(0x7a4a36, 0x8a5640, { airy: true }));
      for (const [q, l] of [[[17562, 6405], 8], [[17582, 6417], 7], [[17592, 6424], 5]] as [P, number][]) block(rect(q, u, l, 6), 4.1, TIMBER, PANEL, { wall: Wall.GLASS }); }
    // ---- the beach club: an L of timber halls round the open-air theatre
    { const z = heightAt(17505, 6380);
      for (const p of [[[17467, 6385], [17510, 6408], [17515, 6399], [17472, 6376]], [[17510, 6408], [17519, 6415], [17539, 6378], [17528, 6373]]] as P[][]) {
        block(ccw(p), 4.2, TIMBER, PANEL, { wall: Wall.CURTAIN }); prism(offset(ccw(p), 0.8), z + 4.2, z + 4.5, plain(0x7b533f, 0x8a6450)); prism(offset(ccw(p), -0.4), z + 4.5, z + 4.65, plain(PANEL));
      }
      const u = unit([17514, 6412], [17533, 6376]), n: P = [-u[1], u[0]];
      for (let t = 4; t < 40; t += 5) box(17514 + u[0] * t, 6412 + u[1] * t, n, 9.5, 0.35, z + 4.65, z + 4.75, plain(0x9a7a62));
      box(17524, 6394, u, 40, 0.35, z + 4.65, z + 4.75, plain(0x9a7a62));
      for (const q of [[17523, 6396], [17530, 6383]] as P[]) { prism(rect(q, u, 3.4, 3.4), z + 4.65, z + 4.8, plain(0x3f4a36)); bush(q[0], q[1], 1.1, q[0], z + 4.4); }
      for (let t = 4; t < 46; t += 5) box(17467 + ALONG[0] * t + 2.6, 6385 + ALONG[1] * t - 4.4, SEA, 8.6, 0.3, z + 4.65, z + 4.75, plain(0x9a7a62));
      block(rect([17470, 6391], ALONG, 17, 5), 3, 0x9a6a48, 0xb0805a, { wall: Wall.PLAIN });
      // the stage under its blue-grey tent, rows of white chairs going down to the pool
      const stageAt: P = [17491, 6381]; prism(rect(stageAt, ALONG, 17, 10), z - 0.5, z + 1, plain(0x4b4440, 0x8a6248));
      canopy(ccw(rect(stageAt, ALONG, 18, 12)), 7, 0x6d8494, { roof: Roof.HIP, slope: 0.3 }, 0xc9ced0);
      for (let r = 0; r < 8; r++) for (let k = -10; k <= 10; k++) { if (k === 0 || k === -6 || k === 6) continue; const p = at(stageAt, 3 + k * 1.6, 8 + r * 1.75); box(...p, ALONG, 0.8, 0.7, z, z + 0.55 + (r % 2) * 0.08, plain(0xcfc8ba, 0xf8f6f0)); if (hash(r, k, 3901) < 0.05) person(p[0], p[1] + 0.3, r * 50 + k); }
      walk([[17475, 6375], [17486, 6355]], 3.4, 1, (x, y, dx, dy) => table([x - dy * 1.5, y + dx * 1.5], 0xf4f1ea, 1.05, 0x6d5a48));
    }
    // ---- poolside: a dark kerb round the long pools, people in them and in the lagoons
    for (const p of [MAIN_POOL, ADULT_POOL]) walk([...p, p[0]], 3, 0, (x, y, dx, dy) => { const z = heightAt(x, y); box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3.06, 0.6, z - 0.3, z + 0.14, plain(0x6b5a4c, 0x8a7460)); });
    for (const [i, [a, b, n]] of ([[[17556, 6377], [17610, 6408], 18], [[17493, 6346], [17540, 6369], 8], [[17392, 6520], [17444, 6430], 7], [[17452, 6417], [17482, 6434], 4], [[17530, 6595], [17586, 6495], 8], [[17562, 6428], [17577, 6434], 5]] as [P, P, number][]).entries())
      for (let k = 0; k < n; k++) { const t = (k + hash(i, k, 3902) * 0.8) / n, e = (hash(i, k, 3903) - 0.5) * (i === 0 ? 11 : 3), x = a[0] + (b[0] - a[0]) * t + e * 0.5, y = a[1] + (b[1] - a[1]) * t - e * 0.85; turn(x, y, [[heightAt(x, y), 0.34], [heightAt(x, y) + 0.4, 0.2]], k % 3 ? 0x8a5a40 : 0xd9a07a); }
    // ---- the shade huts at the two ends of the lawn, twenty timber pavilions on the grass, shades in ranks on the sand
    for (const q of [[17660, 6372], [17518, 6291]] as P[]) { const p = ccw(rect(q, ALONG, 10, 9)); slats(p, 3.4, TIMBER, 1.2); block(rect(q, ALONG, 6, 5), 2.9, TIMBER, PANEL, { wall: Wall.GLASS }); }
    for (const [o, row] of [[[17528.5, 6306], 0], [[17532, 6297], 1]] as [P, number][]) for (let k = 0; k < 10; k++) {
      const q: P = [o[0] + BEACH[0] * 5.5 * k, o[1] + BEACH[1] * 5.5 * k], z = floor(q), v: P = [BEACH[1], -BEACH[0]], p = (a: number, b: number): P => [q[0] + BEACH[0] * a + v[0] * b, q[1] + BEACH[1] * a + v[1] * b];
      prism(rect(p(0, 0.8), BEACH, 4, 5.4), z, z + 0.25, plain(0x8a5a3c, 0xa9735a));
      box(...p(0, -1.9), BEACH, 3.8, 0.25, z, z + 2.6, plain(0x5e3f32));
      for (const a of [-1.8, 1.8]) for (const b of [-1.8, 0.6]) rod(p(a, b), z, p(a, b), z + 2.7, 0.12, 0x5e3f32);
      prism(rect(p(0, -0.6), BEACH, 4.1, 3), z + 2.7, z + 2.95, plain(0x5e3f32, 0x76584a));
      shade(p(0, 2.2), v, "square", (k + row) % 2 ? 0xe2c58f : 0xd9b87c, 3910 + k + row * 20);
    }
    { const v: P = [BEACH[1], -BEACH[0]];
      for (let j = 0; j < 6; j++) for (let k = 0; k < 27; k++) {
        const t = -8 + k * 5.2; if (Math.abs(t - 40) < 2.8 || Math.abs(t - 108) < 2.8 || (j > 4 && t > 100)) continue;
        const q: P = [17531 + BEACH[0] * t + v[0] * 4.9 * j, 6290.5 + BEACH[1] * t + v[1] * 4.9 * j];
        shade(q, v, "square", j % 2 ? 0xeee3cb : CANVAS, 3950 + k * 7 + j);
        if (hash(k, j, 3951) < 0.1) person(q[0] + 2, q[1] - 1, k * 11 + j);
      } }
    // the white-roofed beach bar beside the volleyball court, a lifeguard's chair
    { const q: P = [17676, 6350]; block(rect(q, BEACH, 9, 6), 3, 0x8a6248, 0xf4f1ea, { wall: Wall.GLASS }); canopy(ccw(rect(q, BEACH, 13, 10)), 3.6, 0xf6f2e8, { roof: Roof.HIP, slope: 0.25 }); }
    { const q: P = [17600, 6297], z = floor(q); for (const e of [-0.7, 0.7]) rod([q[0] + e, q[1]], z, [q[0] + e * 0.6, q[1]], z + 2.4, 0.1, 0xf4f4f0); box(...q, BEACH, 1.5, 1.5, z + 2.4, z + 2.6, plain(0xf4f4f0)); box(...q, BEACH, 1.7, 1.7, z + 3.8, z + 4, plain(0xc8372d, 0xd23b2e)); }
    // the old stone pines kept in the front garden: bare trunks, broad flat crowns
    for (const [i, [x, y]] of ([[17377, 6684], [17382, 6676], [17388, 6683], [17385, 6691], [17393, 6672], [17379, 6669], [17392, 6690], [17398, 6697], [17405, 6691], [17411, 6696], [17402, 6685], [17420, 6693], [17426, 6686], [17431, 6678], [17422, 6679], [17428, 6696], [17416, 6702], [17414, 6668]] as P[]).entries()) {
      const z = heightAt(x, y), h = 6 + hash(i, 3960) * 2.5, lean: P = [x + (hash(i, 3961) - 0.5) * 1.4, y + (hash(i, 3962) - 0.5) * 1.4];
      rod([x, y], z - 0.3, lean, z + h, 0.24, 0x8a6a52); bush(...lean, 2.6 + hash(i, 3963), 3970 + i, z + h - 1);
    }
    // tall palms in the courtyard and at the pools, people on the walks and the sand
    for (const q of [[17448, 6598], [17459, 6580], [17470, 6548], [17478, 6534], [17500, 6488], [17516, 6490], [17500, 6456], [17516, 6434], [17534, 6402], [17548, 6372], [17641, 6398], [17632, 6438], [17553, 6458]] as P[]) palm(q, 7.5 + hash(q[0], q[1]) * 2.5);
    crowd(ccw([[17444, 6598], [17480, 6560], [17522, 6470], [17508, 6464], [17470, 6520], [17438, 6590]]), 22, 51); crowd(ccw([[17540, 6362], [17620, 6405], [17630, 6395], [17550, 6352]]), 18, 52); crowd(ccw([[17530, 6272], [17660, 6340], [17668, 6326], [17540, 6260]]), 26, 53); crowd(ccw([[17390, 6685], [17416, 6664], [17404, 6656]]), 5, 54);
  },
};
