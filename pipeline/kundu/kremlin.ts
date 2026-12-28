// Kremlin Palace (formerly Asteria Kremlin Palace): cream and yellow wings under green roofs round a pool court and a formal garden, the red Historical
// Museum with its solar roof, a copy of St Basil's Cathedral by the lake pools, the green rotunda, the amphitheatre, slides, courts, beach and two piers.
// Read off satellite images of 2026, the hotel's 2026 factsheet and aerial photographs from press and booking pages.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xf3ebd2, YELLOW = 0xf1c95c, EAVE = 0xf7f3e8, GREEN = 0x5f9f74, TEAL = 0x5fb0a6, BRICK = 0xab442f, DARKBRICK = 0x93392a, WHITE = 0xf6f3ec, GOLD = 0xe8b84a, SLIDE = 0x6fc0e4;
/** Towards the sea, and along the shore: most of the palace lies on these two. */
const SEA: P = [0.5, -0.866], ALONG: P = [0.866, 0.5];
// the two square blocks: outer and inner corners, in step
const NORTH: P[] = [[17545, 6780], [17594, 6743], [17545, 6680], [17494, 6715]], NORTH_IN: P[] = [[17541, 6757], [17571, 6736], [17537.5, 6697], [17509, 6720]];
const SOUTH: P[] = [[17558, 6607], [17615, 6637], [17657, 6555], [17600, 6525]], SOUTH_IN: P[] = [[17576, 6606], [17611.5, 6618.5], [17640, 6563], [17606, 6546]];
/** The long wing that joins them. */
const LINK: P[] = [[17534, 6684], [17519.5, 6672], [17561, 6608], [17570, 6612], [17567, 6617], [17574.5, 6625], [17542, 6675], [17543, 6678]];
const COURT_POOL: P[] = [[17528.5, 6722], [17543, 6742.5], [17554, 6735], [17539, 6715]];
/** The big free-form pool with its lane basin. */
const LAKE: P[] = [[17685, 6617], [17677, 6616], [17671, 6619], [17668, 6624], [17661, 6626], [17657, 6621], [17658, 6615], [17665, 6612], [17667, 6610], [17662, 6605], [17661, 6600], [17665, 6597], [17669, 6600], [17672, 6596], [17667, 6590], [17669, 6587], [17673, 6587], [17680, 6582], [17687, 6581], [17691, 6586], [17689, 6592], [17683, 6595], [17681, 6602], [17685, 6609], [17693, 6613], [17701, 6612], [17708, 6604], [17715, 6601], [17721, 6602], [17725, 6608], [17721, 6614], [17715, 6614], [17718, 6620], [17737, 6630], [17726, 6652], [17711, 6644], [17717, 6632], [17712, 6624], [17704, 6629], [17703, 6638], [17700, 6636], [17692, 6626], [17688, 6619]];
const ROUND_POOL = arc([17677, 6564.3], 8.4, 0, 345, 23), SPLASH: P[][] = [[[17645, 6515], [17651, 6523], [17649, 6525], [17642, 6517]], [[17669.5, 6511], [17672.5, 6521], [17678, 6519], [17675, 6509]], [[17654.5, 6505.5], [17661, 6513.5], [17655, 6518], [17649, 6510]]];
const KIDS_POOL = curve([[17700, 6418], [17708, 6429], [17719, 6435], [17724, 6430], [17722, 6424], [17733, 6420], [17730, 6413], [17712, 6405], [17704, 6408]], 4);
/** The pier to the swimming platform, and the one with pavilions beside it. */
const PIER: P[] = [[17790, 6415], [17818.6, 6364], [17823, 6360], [17842, 6324], [17857, 6323], [17861, 6318], [17881, 6328], [17876, 6339.5], [17856, 6330], [17844, 6330], [17826, 6363], [17826, 6367], [17799, 6418]];
const PAVILION_PIER: P[] = [[17741, 6354], [17746, 6352], [17772, 6307], [17778, 6310], [17783, 6301], [17766, 6291], [17761, 6300], [17767, 6304]];
/** The covered ways: white roofs on posts from the blocks to the lobby and the pools. */
const ARCADES: P[][] = [[[17682, 6677], [17664, 6666], [17676, 6644], [17666, 6639], [17636, 6623], [17629, 6620]], [[17636, 6623], [17658, 6581], [17651, 6578]], [[17638, 6753], [17597, 6732], [17587, 6720], [17563, 6688], [17556, 6694]]];
/** The long walk from the pools past the amphitheatre to the pier, and the ring way round the gardens. */
const WALK: P[] = [[17691, 6612], [17700, 6593], [17707, 6552], [17720, 6540], [17736, 6522], [17731, 6512], [17748, 6491], [17765, 6469], [17786, 6432], [17795, 6416]];
const RING: P[] = [[17601, 6515], [17620, 6484], [17631, 6474], [17645, 6474], [17681, 6485], [17711, 6487], [17748, 6491], [17785, 6511], [17791, 6520], [17802, 6560], [17803, 6574], [17785, 6594], [17778, 6612], [17772, 6638], [17740, 6693], [17728, 6697], [17716, 6689]];
const POOLSIDE: P[] = [[17646, 6624], [17658, 6648], [17668, 6668], [17682, 6680], [17704, 6692], [17716, 6689], [17730, 6696], [17745, 6682], [17744, 6648], [17738, 6616], [17736, 6588], [17722, 6582], [17706, 6584], [17694, 6576], [17692, 6556], [17678, 6548], [17662, 6552], [17656, 6566], [17650, 6578], [17642, 6606]];

export const kremlin: Resort = {
  name: "Kremlin Palace", zone: ZONES.kremlin,
  decks: [{ p: ccw([[17500, 6715], [17545, 6785], [17650, 6785], [17740, 6670], [17740, 6580], [17660, 6540], [17590, 6530]]), out: 10 }, { p: ccw([[17600, 6515], [17660, 6540], [17730, 6540], [17790, 6500], [17720, 6420], [17660, 6410]]), out: 8 }],
  pools: [
    { p: LAKE, rim: 0.9 }, { p: ROUND_POOL, c: C.AZURE }, { p: COURT_POOL }, ...SPLASH.map(p => ({ p })), { p: KIDS_POOL, c: C.AZURE },
    { p: [[17551, 6772], [17555, 6775.5], [17583.5, 6754], [17580, 6750.5]] }, { p: curve([[17496, 6705], [17503, 6708], [17505, 6701], [17512, 6697], [17511, 6691], [17504, 6692], [17499, 6697]], 4) },
  ],
  courts: [
    { kind: "tennis", at: [17648.5, 6447], u: SEA, l: 36, w: 19, round: C.CLAY, inner: C.ACRYLIC }, { kind: "basket", at: [17665.5, 6456.5], u: SEA, l: 32, w: 17, round: C.ACRYLIC },
  ],
  lots: [
    { l: [[17559, 6795], [17577, 6772]], full: 0.6 }, { l: [[17572, 6812], [17586, 6789]] }, { l: [[17590, 6810], [17602, 6792]], full: 0.7 }, { l: [[17530, 6781], [17555, 6796]], full: 0.4 },
    { l: [[17644, 6826], [17651, 6852]], full: 0.6 }, { l: [[17716, 6712], [17724, 6697]], full: 0.5 },
  ],
  edges: [
    { l: [[17700, 6347], [17712, 6359], [17716, 6375]], kind: "wall", h: 1.4 },
    { l: [[17660, 6862], [17804, 6578], [17813, 6564], [17858, 6479]], kind: "wall", h: 1.8, c: 0xe6dfce }, { l: [[17655, 6858], [17798, 6578], [17808, 6562], [17853, 6478]], kind: "hedge", h: 2.2, w: 1.8 },
    { l: [[17716, 6396], [17746, 6413], [17786, 6434]], kind: "hedge", h: 1.3, w: 1.2 }, { l: [[17796, 6439], [17830, 6459], [17850, 6473]], kind: "hedge", h: 1.3, w: 1.2 },
  ],
  rows: [
    { l: [[17652, 6622], [17645, 6606], [17650, 6590]], side: -1, step: 4.4, kind: "square", c: WHITE }, { l: [[17664, 6580], [17682, 6576]], step: 4.2, kind: "square", c: WHITE },
    { l: [[17679, 6636], [17697, 6646]], step: 4.4, kind: "square", c: WHITE }, { l: [[17732, 6653], [17741, 6634]], step: 4.4, kind: "square", c: WHITE },
    { l: [[17716, 6616], [17734, 6625]], side: -1, step: 4.4, kind: "square", c: WHITE }, { l: [[17695, 6598], [17712, 6597]], side: -1, step: 4.4, kind: "square", c: WHITE },
    { l: [[17658, 6560], [17662, 6550], [17674, 6551]], side: -1, step: 4, kind: "square", c: WHITE },
    { l: [[17697, 6409], [17712, 6399]], side: -1, step: 4, c: WHITE }, { l: [[17737, 6412], [17742, 6418], [17732, 6434], [17726, 6440]], side: 1, step: 4, c: WHITE },
  ],
  fields: [
    { p: ccw([[17716, 6379], [17728, 6398], [17762, 6413], [17786, 6423], [17790, 6414], [17772, 6400], [17734, 6379], [17724, 6372]]), u: ALONG, dx: 3.9, dy: 4.4, kind: "thatch", c: 0x9a7a56 },
    { p: ccw([[17797, 6420], [17800, 6434], [17822, 6447], [17846, 6459], [17854, 6452], [17828, 6434], [17806, 6420]]), u: ALONG, dx: 3.9, dy: 4.4, kind: "thatch", c: 0x9a7a56 },
    { p: ccw([[17858, 6321], [17878, 6330], [17875, 6338], [17856, 6328]]), u: ALONG, dx: 3.8, dy: 4, kind: "thatch", c: 0xa58a62 },
    { p: ccw([[17678, 6381], [17696, 6392], [17690, 6403], [17672, 6392]]), u: ALONG, dx: 2.8, dy: 3.4, kind: "bare" },
  ],
  piers: [{ p: PIER, rail: true }, { p: PAVILION_PIER }],
  palmRows: [[[17716, 6398], [17742, 6416], [17784, 6436]], [[17800, 6441], [17840, 6464]], [[17752, 6470], [17778, 6430]], [[17730, 6395], [17756, 6410]]],
  palms: [[17766, 6440], [17772, 6452], [17758, 6428], [17798, 6470], [17812, 6462], [17806, 6478], [17826, 6456]],
  lamps: [WALK, RING, [[17600, 6823], [17614, 6797], [17618, 6774], [17635, 6766]], [[17601, 6515], [17664, 6407]]],
  tree: (x, y, r, k) => {
    for (const w of [WALK, RING]) for (let i = 1; i < w.length; i++) { const [ax, ay] = w[i - 1], dx = w[i][0] - ax, dy = w[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); if (Math.hypot(x - ax - dx * t, y - ay - dy * t) < 2.6) return null; }
    if (inside(SOUTH_IN, x, y) || inside(NORTH_IN, x, y) || (x > 17796 && x < 17842 && y > 6496 && y < 6540) || Math.hypot(x - 17699, y - 6507) < 17 || (x > 17695 && y > 6503 && Math.hypot(x - 17699, y - 6507) < 34)) return null;
    return y < 6420 ? "palm" : k < 0.68 || r > 3 ? "pine" : k < 0.82 ? "cypress" : "leaf";
  },

  ground({ paint, way, ring }) {
    // the front: the car park under its trees, the forecourt of grey setts, the drive round the island with its fountain
    paint(ccw([[17470, 6757], [17584, 6823], [17613, 6840], [17650, 6862], [17668, 6840], [17662, 6800], [17700, 6770], [17690, 6764], [17640, 6750], [17600, 6744], [17545, 6786], [17496, 6722], [17484, 6722]]), C.PAVERS);
    paint(ccw([[17488, 6752], [17530, 6776], [17540, 6772], [17496, 6730]]), C.DUNE); paint(ccw([[17545, 6786], [17558, 6799], [17576, 6776], [17590, 6750], [17572, 6764]]), C.LAWN);
    way([[17617, 6846], [17622, 6826], [17618, 6806], [17620, 6792], [17630, 6778], [17648, 6770], [17666, 6776], [17668, 6794], [17656, 6812], [17640, 6818], [17624, 6826]], 8, C.TARMAC);
    const island = curve([[17627, 6799], [17642, 6802], [17652, 6793], [17650, 6784], [17634, 6778]], 6); ring(island, 1.6, C.RIM); paint(island, C.LAWN);
    // the pool court: red tiles round the basin, four beds of lawn
    paint(ccw(NORTH_IN), C.TERRACE);
    for (const q of [[[17538, 6754], [17545, 6749], [17524, 6722], [17514, 6721]], [[17548, 6751], [17566, 6737], [17556, 6725], [17545, 6739]], [[17514, 6716], [17521, 6718], [17540, 6702], [17537, 6700]], [[17541, 6705], [17553, 6720], [17541, 6717], [17532, 6713]]] as P[][]) paint(ccw(q), C.LAWN);
    // the formal garden: lawns cut by gravel walks, a cross, two diagonals, a great circle and two little ones
    paint(ccw(SOUTH_IN), C.LAWN);
    { const m: P = [17603.5, 6584.5]; for (const l of [[[17580, 6603], [17634, 6566]], [[17609, 6618], [17606, 6547]], [[17577, 6592], [17627, 6605]], [[17590, 6572], [17636, 6590]], [[17586, 6585], [17600, 6560], [17622, 6553]]] as P[][]) way(l, 1.6, C.PATH); ring(arc(m, 8.2, 0, 350, 30), 1.7, C.PATH); paint(arc(m, 7.2, 0, 345, 28), C.LAWN); for (const q of [[17596.5, 6603.5], [17618, 6562]] as P[]) { ring(arc(q, 2.8, 0, 345, 16), 1.4, C.PATH); paint(arc(q, 1.8, 0, 345, 14), C.BEDS); } paint(arc(m, 3.6, 0, 345, 18), C.BEDS); }
    // the garden between the link wing and the spa
    paint(ccw([[17546, 6682], [17580, 6726], [17600, 6690], [17614, 6655], [17610, 6638], [17570, 6616], [17550, 6650]]), C.LAWN); way([[17566, 6690], [17578, 6668], [17583, 6660], [17598, 6653], [17612, 6646]], 2.4, C.PATH); way([[17556, 6694], [17562, 6676], [17558, 6655]], 2, C.PATH);
    // the paving of the pools and the ways
    paint(ccw(POOLSIDE), C.KORDON); paint(ccw([[17700, 6668], [17720, 6690], [17732, 6676], [17718, 6656]]), C.PLAZA);
    way(WALK, 6, C.KORDON); way(RING, 4, C.KORDON); paint(ccw([[17692, 6571], [17741, 6592], [17750, 6561], [17763, 6559], [17750, 6525], [17731, 6512], [17720, 6531], [17698, 6540], [17701, 6560]]), C.KORDON);
    for (const l of ARCADES) way(l, 3.4, C.PLAZA);
    way([[17628, 6478], [17612, 6500], [17601, 6515]], 7, C.KORDON);
    // the slide pool's pale deck, the children's park: grey chequers round the pool, black rubber under the climbing things
    paint(ccw([[17624, 6478], [17636, 6470], [17668, 6482], [17686, 6500], [17686, 6524], [17660, 6532], [17640, 6530], [17622, 6500]]), C.KORDON);
    paint(ccw([[17692, 6417], [17716, 6397], [17742, 6413], [17726, 6446], [17706, 6440]]), C.PAVE); paint(ccw([[17690, 6440], [17712, 6448], [17724, 6450], [17718, 6468], [17700, 6462], [17688, 6466], [17680, 6456]]), C.RUBBER);
    for (const [i, c] of [0xd9482f, C.OCHRE, C.AZURE, C.ROSE].entries()) paint(arc([17696 + i * 6.5, 6447 + (i % 2) * 6], 2.2, 0, 330, 10), i === 0 ? C.SIGNAL : c);
    // lawns towards the sea, the sand, the walk down to the pier
    paint(ccw([[17728, 6440], [17750, 6426], [17776, 6440], [17786, 6432], [17760, 6490], [17736, 6480]]), C.LAWN); paint(ccw([[17766, 6500], [17798, 6490], [17820, 6466], [17794, 6448], [17772, 6470]]), C.LAWN);
    paint(ccw([[17670, 6377], [17701, 6396], [17690, 6410], [17664, 6399]]), C.LAWN); paint(ccw([[17716, 6372], [17718, 6395], [17786, 6434], [17796, 6440], [17850, 6474], [17884, 6452], [17873, 6428], [17760, 6366], [17728, 6350]]), C.SAND);
    way([[17786, 6432], [17797, 6412]], 7, C.WOOD); way([[17719, 6379], [17786, 6417]], 1.4, C.BOARDS); way([[17798, 6430], [17850, 6458]], 1.4, C.BOARDS);
    paint(ccw([[17699, 6507], ...arc([17699, 6507], 33, -12, 115, 16)]), C.PLAZA); paint(ccw(arc([17699, 6507], 16, 0, 340, 24)), C.PLAZA);
    // the open-air tables and the hall beside them
    paint(ccw([[17789, 6532], [17813, 6545], [17842, 6501], [17818, 6487]]), C.PLAZA);
    way([[17808, 6480], [17798, 6468], [17790, 6462]], 2.4, C.PATH);
  },

  shapes(s) {
    const { prism, turn, box, rod, add, block, canopy, slats, table, bush, parasol, heightAt, on, slide, coil, plant, solar, fountain, footbridge, seats, tree, crowd, person, plain, floor, flags, board, shade, playground } = s;
    const at = ([x, y]: P, a: number, b: number): P => [x + ALONG[0] * a + SEA[0] * b, y + ALONG[1] * a + SEA[1] * b];
    const lathe = (x: number, y: number, prof: P[], c: number, gores?: number[], tex: number = Tex.PLAIN) => { if (on([x, y])) add({ k: "lathe", x, y, prof, tex, c, seed: Math.round(x + y), gores }); };
    /** A pointed roof of teal tiles with its little lucarnes and a gilt tip, from height z. */
    const cone = (q: P, z: number, r: number, tall: number, c = TEAL) => { lathe(...q, [[z, r * 1.15], [z + 0.3, r * 1.12], [z + tall, 0.12]], c, undefined, Tex.TILES); turn(...q, [[z + tall - 0.3, 0.16], [z + tall + 1.6, 0.1]], GOLD); for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.5; turn(q[0] + Math.cos(a) * r * 0.8, q[1] + Math.sin(a) * r * 0.8, [[z + 0.2, r * 0.22], [z + 1.3, r * 0.2], [z + 2.2, 0.05]], EAVE); } };
    // ---- the two square blocks: five floors of arched windows, yellow towards their courts, green hipped roofs with dormers, towers at the corners
    for (const [i, [out, inn]] of ([[NORTH, NORTH_IN], [SOUTH, SOUTH_IN]] as [P[], P[]][]).entries()) {
      const z = heightAt(...inn[0]), top = z + 17;
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4, q = ccw([out[k], out[j], inn[j], inn[k]]), u = unit(inn[k], inn[j]), m: P = [(inn[0][0] + inn[2][0]) / 2, (inn[0][1] + inn[2][1]) / 2], n: P = (m[0] - inn[k][0]) * -u[1] + (m[1] - inn[k][1]) * u[0] > 0 ? [-u[1], u[0]] : [u[1], -u[0]], l = Math.hypot(inn[j][0] - inn[k][0], inn[j][1] - inn[k][1]);
        prism(q, z - 1.5, top, { wall: Wall.PALACE, wc: CREAM, rc: GREEN, floor: 3.4, roof: Roof.HIP, slope: 0.3, seed: 6100 + i * 10 + k });
        prism(ccw([inn[k], inn[j], [inn[j][0] + n[0] * 0.7, inn[j][1] + n[1] * 0.7], [inn[k][0] + n[0] * 0.7, inn[k][1] + n[1] * 0.7]]), z - 1, top - 0.1, { wall: Wall.PALACE, wc: YELLOW, rc: EAVE, floor: 3.4 });
        for (const [a, b] of [[inn[k], inn[j]], [out[k], out[j]]] as P[][]) { const v = unit(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]), w: P = [(out[k][0] + out[j][0] - inn[k][0] - inn[j][0]) / 2, (out[k][1] + out[j][1] - inn[k][1] - inn[j][1]) / 2], d = Math.hypot(...w), e: P = a === inn[k] ? [w[0] / d, w[1] / d] : [-w[0] / d, -w[1] / d];
          box((a[0] + b[0]) / 2 + e[0] * 0.3, (a[1] + b[1]) / 2 + e[1] * 0.3, v, len + 0.6, 0.6, top - 0.4, top + 0.25, plain(EAVE));
          for (let t = 4; t < len - 3; t += 5) { const x = a[0] + v[0] * t + e[0] * 1.4, y = a[1] + v[1] * t + e[1] * 1.4; box(x, y, v, 1.5, 1.3, top, top + 1.4, { roof: Roof.HIP, slope: 0.9, wc: EAVE, rc: GREEN }); } }
        // the strips of panels along the ridge of the wings that face the sun
        if (k === 1 || k === 2) for (let t = 6; t < l - 4; t += 2.3) box(inn[k][0] + u[0] * t - n[0] * 4.6, inn[k][1] + u[1] * t - n[1] * 4.6, u, 1.9, 2.4, top + 1.4, top + 1.6, plain(0x6d7882, 0x2b3a55));
      }
      // yellow towers with teal hats at the corners of the court, shorter ones on the outside
      for (let k = 0; k < 4; k++) {
        const c = inn[k], o = out[k], u = unit(c, inn[(k + 1) % 4]);
        const t: P = [c[0] * 0.82 + o[0] * 0.18, c[1] * 0.82 + o[1] * 0.18];
        box(...t, u, 7.4, 7.4, z - 1, top + 3.6, { wall: Wall.PALACE, wc: YELLOW, rc: EAVE, floor: 3.4 }); box(...t, u, 8, 8, top + 3.6, top + 4.1, plain(EAVE, GREEN)); cone(t, top + 4.1, 3, 11);
        const e: P = [o[0] * 0.93 + c[0] * 0.07, o[1] * 0.93 + c[1] * 0.07];
        box(...e, u, 4.6, 4.6, z - 1, top + 0.8, { wall: Wall.PALACE, wc: YELLOW, rc: EAVE, floor: 3.4 }); cone(e, top + 0.8, 2.1, 6.4);
      }
      // the raised middle of the front towards the pools and the sea, under a green cap
      { const a = out[1], b = out[2], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b); box(...m, u, 17, 5, top - 1, top + 3.2, { wall: Wall.PALACE, wc: CREAM, rc: EAVE, floor: 3.4 }); box(...m, u, 18, 6, top + 3.2, top + 4, { roof: Roof.HIP, slope: 0.7, wc: EAVE, rc: GREEN }); box(...m, u, 6, 3, top + 4, top + 6, { roof: Roof.HIP, slope: 0.8, wc: CREAM, rc: GREEN }); for (const e of [-9.5, 9.5]) cone([m[0] + u[0] * e, m[1] + u[1] * e], top + 1, 1.6, 4.6); }
    }
    // the link wing: four yellow floors under green, its roof covered in panels
    { const z = heightAt(17545, 6645), q = ccw(LINK); prism(q, z - 1.5, z + 13.5, { wall: Wall.PALACE, wc: YELLOW, rc: GREEN, floor: 3.3 }); prism(offset(q, 0.4), z + 13.5, z + 14, plain(EAVE, GREEN)); solar([[17531, 6679], [17524, 6671], [17561, 6614], [17569, 6621]], z + 14, unit([17524, 6671], [17561, 6614]), 2.4);
      for (let t = 0.04; t < 1; t += 0.08) for (const [a, b] of [[[17521, 6671], [17561, 6609]], [[17541, 6674], [17573, 6625]]] as P[][]) box(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, unit(a, b), 1.4, 1.2, z + 14, z + 15.2, { roof: Roof.HIP, slope: 0.9, wc: EAVE, rc: GREEN }); }
    // ---- the pool court: the lane pool's ropes, loungers and white shades on the tiles; cypresses in the formal garden
    { const u = unit([17528.5, 6722], [17543, 6742.5]); for (const e of [3, 6, 9]) { const a: P = [17528.5 + u[1] * e, 6722 - u[0] * e]; for (let t = 1; t < 24; t += 1.2) box(a[0] + u[0] * t, a[1] + u[1] * t, u, 0.9, 0.24, heightAt(...a), heightAt(...a) + 0.14, plain(Math.round(t) % 2 ? 0x2f5f9e : 0xf4f4f0)); } }
    for (const q of [[17527, 6733], [17533, 6740], [17546, 6722], [17552, 6728], [17523, 6714], [17556, 6743]] as P[]) shade(q, SEA, "round", WHITE, 6200 + q[0]);
    for (const [i, q] of ([[17587, 6601], [17601, 6614], [17618, 6611], [17585, 6578], [17594, 6566], [17626, 6590], [17632, 6572], [17612, 6553], [17597, 6594], [17613, 6594], [17592, 6577], [17617, 6573], [17624, 6560], [17582, 6594]] as P[]).entries()) tree(q, i % 3 ? 1.1 : 2, i % 3 ? "cypress" : "bush", 6210 + i);
    fountain([17603.5, 6584.5], 2.6);
    // the swim-up rooms' curved pool west of the court block, loungers along it
    for (const [x, y] of [[17509, 6702], [17513.5, 6699.5], [17514, 6694], [17509, 6690], [17515.5, 6689]]) shade([x, y], [-0.8, 0.6], "bare", WHITE, 6220 + x);
    // ---- the Historical Museum: red brick with white mouldings, four towers with pale tents, a grey roof covered in panels
    { const p = s.outline(163290541), z = heightAt(17680, 6720), top = z + 21;
      prism(p, z - 2, z + 6, { wall: Wall.ARCHES, wc: BRICK, rc: 0x8d949a, floor: 5 }); prism(p, z + 6, top, { wall: Wall.PALACE, wc: BRICK, rc: 0x9aa0a6, floor: 3.7 });
      for (const h of [6, 13.5, 21]) walk([...p, p[0]], 2, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.1, 0.7, z + h - 0.25, z + h + 0.35, plain(WHITE)));
      solar([[17650, 6752], [17672, 6766], [17708, 6700], [17679, 6686]], top, ALONG, 2.7); plant([[17686, 6752], [17694, 6757], [17718, 6706], [17708, 6702]], top, 14, 6300);
      // the steep grey roof behind the sea front, its stepped gables of brick
      box(17695.5, 6688.5, ALONG, 30, 12, top, top + 5, { roof: Roof.HIP, slope: 0.95, wc: BRICK, rc: 0x8796a0 });
      for (const [a, w, h] of [[0, 11, 7], [-12.5, 6.5, 4.6], [12.5, 6.5, 4.6]] as const) { const q = at([17698.2, 6684.4], a, 1); for (let k = 0; k < 3; k++) box(...q, ALONG, w * (1 - k * 0.28), 1.6, top + (h * k) / 3, top + (h * (k + 1)) / 3, plain(BRICK, WHITE)); turn(...q, [[top + h, 0.8], [top + h + 3.4, 0.08]], WHITE); }
      for (let t = -12; t <= 12; t += 8) rod(at([17698.5, 6683], t, 1.4), z + 6, at([17698.5, 6683], t, 1.4), top, 0.22, WHITE);
      // the arched porch of the sea side
      block(rect([17700.2, 6680], ALONG, 14, 7), 7.6, BRICK, 0x8d949a, { wall: Wall.ARCHES, floor: 6 }); box(17700.2, 6680, ALONG, 15, 8, z + 7.6, z + 8.2, plain(WHITE, 0xb6583f));
      // little white pinnacles along the parapet
      walk([...p, p[0]], 9, 4, (x, y) => { turn(x, y, [[top, 0.7], [top + 1.4, 0.65], [top + 3.4, 0.06]], WHITE); });
      for (const [i, q] of ([[17678, 6683], [17717.5, 6700.5], [17642, 6751], [17685, 6771]] as P[]).entries()) {
        const h = i < 2 ? top + 13 : top + 10;
        lathe(...q, [[z - 2, 4.4], [h, 4.2]], BRICK, undefined, Tex.STONE);
        for (const t of [z + 6, z + 13.5, top, h - 0.6]) lathe(...q, [[t, 4.75], [t + 0.7, 4.75]], WHITE);
        for (let k = 0; k < 8; k++) { const a = k * 0.7854 + 0.4, v: P = [q[0] + Math.cos(a) * 3.9, q[1] + Math.sin(a) * 3.9]; turn(...v, [[h - 2.4, 0.55], [h + 1.4, 0.55], [h + 3.4, 0.05]], WHITE); }
        lathe(...q, [[h + 0.1, 3.1], [h + 4, 2.9]], DARKBRICK, undefined, Tex.STONE); lathe(...q, [[h + 4, 3.5], [h + 4.7, 3.4], [h + 12, 0.5]], 0xe9e4da, undefined, Tex.TILES);
        lathe(...q, [[h + 12, 0.7], [h + 12.8, 0.8], [h + 13.4, 0.15]], GOLD); rod(q, h + 13, q, h + 15.6, 0.14, GOLD); box(...q, [1, 0], 1.7, 0.2, h + 14.8, h + 15.6, plain(GOLD));
      }
      for (const a of [-7, 7]) { const q = at([17698.5, 6684], a, -0.5); lathe(...q, [[top, 1.7], [top + 6.4, 1.6]], BRICK, undefined, Tex.STONE); lathe(...q, [[top + 6.4, 2.1], [top + 7, 2], [top + 12, 0.1]], 0xe9e4da); }
      board(17702.2, 6675.6, z + 8.4, "KREMLIN PALACE", 1.4, GOLD, DARKBRICK); }
    // its lower annex under red tiles, the terrace of tables on the pool side
    block(ccw([[17697, 6753], [17704, 6756], [17716, 6716], [17708, 6711]]), 8, 0xc9705a, 0xa8645a, { wall: Wall.PALACE, roof: Roof.HIP, slope: 0.22 });
    for (let k = 0; k < 14; k++) { const q = at([17678, 6662], (k % 7) * 4.6, Math.floor(k / 7) * 5); table(q, 0xf6f3ec, 0.55); if (k % 3 === 1) parasol(q, 0xf6f2e8, 1.9); }
    // ---- the front: the island's fountain, two white gate towers under teal hats, the brick wall with its swallow-tailed teeth
    fountain([17640, 6790.5], 2.2); flags([[17652, 6782], [17662, 6778]], 3);
    { const z = heightAt(17624, 6826);
      for (const q of [[17616.5, 6821], [17632.5, 6830]] as P[]) { box(...q, ALONG, 6.4, 7, z - 1, z + 8, { wall: Wall.PALACE, wc: WHITE, rc: EAVE, floor: 3.5 }); box(...q, ALONG, 7, 7.6, z + 8, z + 8.6, plain(EAVE, GREEN)); lathe(...q, [[z + 8.6, 2.6], [z + 11, 2.4]], WHITE); cone(q, z + 11, 2.7, 6.4); }
      box(17624.5, 6825.5, ALONG, 11, 3.4, z + 5, z + 7.6, { wall: Wall.PALACE, wc: WHITE, rc: GREEN, floor: 2.6 }); }
    for (const l of [[[17465, 6759], [17583, 6826], [17610, 6841]], [[17640, 6846], [17657, 6864]]] as P[][]) walk(l, 2.4, 1.2, (x, y, dx, dy, d) => { if (!on([x, y])) return; const z = heightAt(x, y); box(x, y, [dx, dy], 2.46, 0.8, z - 0.6, z + 3, plain(BRICK, 0xc25a40)); box(x, y, [dx, dy], 1.1, 0.8, z + 3, z + 3.9, plain(BRICK, 0xd9c4b4)); if (Math.round(d / 2.4) % 14 === 0) { box(x, y, [dx, dy], 3, 3, z - 0.6, z + 5.4, plain(BRICK, WHITE)); turn(x, y, [[z + 5.4, 1.9], [z + 9, 0.1]], TEAL); } });
    for (const [q, w, d] of [[[17656, 6845], 9, 5], [[17660, 6834], 6, 4], [[17648, 6860], 7, 4]] as [P, number, number][]) block(rect(q, SEA, w, d), 3, 0xd9d4ca, 0x9aa0a2);
    // ---- the spa under its panels, the swimming hall under a white vault, the cats' house
    { const p = s.outline(429315897), z = block(p, 7.6, CREAM, GREEN, { wall: Wall.PALACE }); solar([[17602, 6680], [17613, 6657], [17629, 6665], [17618, 6687]], z + 7.6, unit([17600, 6680], [17613, 6653]), 2.2); }
    { const p = ccw([[17626, 6675], [17643, 6642.5], [17658, 6650], [17641, 6683]]), z = block(p, 4.6, CREAM, 0xeef0ee, { wall: Wall.GLASS }); prism(offset(p, -0.5), z + 4.6, z + 5, { roof: Roof.VAULT, slope: 0.5, wc: CREAM, rc: 0xe4e9ea }); }
    block(rect([17642, 6700], ALONG, 12, 8), 2.8, 0xe9dcc2, 0xb5654a, { roof: Roof.HIP, slope: 0.4 });
    for (const l of ARCADES) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = heightAt(...m); box(...m, u, d + 0.6, 3.6, z + 3.2, z + 3.6, plain(0xf1ede2, 0xf7f4ec, { airy: true })); for (let t = 0.5; t < d; t += 4) for (const e of [-1.5, 1.5]) rod([a[0] + u[0] * t - u[1] * e, a[1] + u[1] * t + u[0] * e], z - 0.3, [a[0] + u[0] * t - u[1] * e, a[1] + u[1] * t + u[0] * e], z + 3.3, 0.14, WHITE); }
    // ---- the pools: the white bridge between its cypresses, the little domed kiosk on its island, the marks on the floor of the round one
    footbridge([17673, 6645], [17702, 6590], 5.4, 1.5, 0xe3d5bf, WHITE);
    for (let k = 0; k < 8; k++) for (const e of [-5.2, 5.2]) { const t = k / 8 + 0.06, u = unit([17673, 6645], [17702, 6590]), q: P = [17673 + 29 * t - u[1] * e, 6645 - 55 * t + u[0] * e]; if (!inside(LAKE, ...q)) tree(q, 1, "cypress", 6400 + k * 2 + (e > 0 ? 1 : 0), 5.6); }
    { const q: P = [17708.5, 6634], z = heightAt(...q); lathe(...q, [[z - 0.2, 3.6], [z + 0.5, 3.4]], 0xd9d0c0); box(...q, ALONG, 3.6, 3.6, z + 0.5, z + 2.4, { wall: Wall.ARCHES, wc: DARKBRICK, rc: WHITE, floor: 2 }); box(...q, ALONG, 4.6, 4.6, z + 2.4, z + 2.9, plain(WHITE, GREEN)); lathe(...q, [[z + 2.9, 1.1], [z + 4, 1.1]], WHITE); lathe(...q, [[z + 4, 0.8], [z + 4.5, 1.4], [z + 5.1, 1.45], [z + 5.9, 0.7], [z + 6.8, 0.1]], 0x3f8f62); turn(...q, [[z + 6.8, 0.12], [z + 7.8, 0.08]], GOLD); }
    for (const r of [5.4, 3.4, 1.4]) walk([...rect([17677, 6564.3], ALONG, r, r), rect([17677, 6564.3], ALONG, r, r)[0]], 0.8, 0.4, (x, y, dx, dy) => box(x, y, [dx, dy], 0.82, 0.3, heightAt(x, y), heightAt(x, y) + 0.04, plain(0x6fa8c8)));
    // the pergola bar beside the pools with its orange awning, white tents along the plaza
    { const p = ccw([[17668, 6652], [17681, 6630], [17699, 6640], [17687, 6663]]); slats(p, 3.4, 0x9a7a5c, 1.6); slats(ccw([[17668, 6652], [17687, 6663], [17693, 6651], [17675, 6640]]), 3.7, 0xb59a74, 2.2);
      for (let k = 0; k < 6; k++) { const a = k * 1.047, q: P = [17673 + Math.cos(a) * 3.3, 6654 + Math.sin(a) * 3.3]; lathe(...q, [[heightAt(...q) + 3.9, 2.4], [heightAt(...q) + 4.9, 0.1]], k % 2 ? 0xd9704a : 0xe08a5c); } }
    for (const q of [[17733, 6673], [17737, 6665], [17741, 6657]] as P[]) { canopy(ccw(rect(q, SEA, 7, 6)), 2.8, WHITE, { roof: Roof.TENT, slope: 0.5 }); }
    for (let k = 0; k < 24; k++) { const x = 17696 + (k % 8) * 4.2 + (k > 15 ? 6 : 0), y = 6668 - Math.floor(k / 8) * 6 + (k % 8) * 0.6; if (!inside(LAKE, x, y) && on([x, y])) table([x, y], 0xf6f3ec, hash(k, 6410) * 3); }
    block(rect([17697, 6558], [1, 0], 3, 3), 2.6, WHITE, 0x9a8a6a, { roof: Roof.HIP, slope: 0.6 });
    // ---- St Basil's: a white arcaded house with green roofs, nine brick towers, each dome its own pattern
    { const p = s.outline(163290542), z = heightAt(17762, 6583), mid: P = [17761.5, 6583.5];
      prism(p, z - 1.5, z + 4.2, { wall: Wall.ARCHES, wc: WHITE, rc: GREEN, floor: 4.2 });
      prism(offset(p, -3), z + 4.2, z + 8.4, { wall: Wall.PALACE, wc: WHITE, rc: GREEN, floor: 3.8, roof: Roof.HIP, slope: 0.32 });
      for (const q of [[17745, 6570], [17748, 6603], [17776, 6567], [17781, 6597]] as P[]) { lathe(...q, [[z - 1, 2.2], [z + 9, 2.1]], BRICK, undefined, Tex.STONE); lathe(...q, [[z + 9, 2.6], [z + 9.6, 2.5]], WHITE); cone(q, z + 9.6, 2.1, 5.4, GREEN); }
      for (let k = 0; k < 9; k++) box(17775 + k * 1.1, 6577 - k * 0.6, [0.87, -0.5], 1.2, 4, z - 0.5, z + 4.6 - k * 0.55, plain(BRICK, 0xc25a40));
      /** A drum of brick ringed with white, an onion on it: its strips coloured in turn, twisting as they rise when `twist` says so. */
      const onion = ([x, y]: P, h: number, r: number, cols: number[], twist: number) => {
        lathe(x, y, [[z + 4, r * 0.95], [h, r * 0.86]], BRICK, undefined, Tex.STONE);
        for (const t of [z + 9, h - 3.6, h - 0.8]) lathe(x, y, [[t, r * 1.1], [t + 0.6, r * 1.08]], WHITE);
        for (let k = 0; k < 8; k++) { const a = k * 0.7854; turn(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, [[h - 3, 0.32], [h - 1.4, 0.3], [h - 0.6, 0.05]], k % 2 ? GREEN : WHITE); }
        const shape: P[] = [[0, 0.8], [0.35, 1.14], [0.75, 1.3], [1.15, 1.22], [1.5, 0.98], [1.85, 0.66], [2.2, 0.34], [2.55, 0.12]];
        for (let i = 0; i + 1 < shape.length; i++) { const shift = ((i * twist) % cols.length + cols.length) % cols.length; lathe(x, y, [[h + shape[i][0] * r, shape[i][1] * r], [h + shape[i + 1][0] * r, shape[i + 1][1] * r]], cols[0], [...cols.slice(shift), ...cols.slice(0, shift)]); }
        rod([x, y], h + 2.5 * r, [x, y], h + 2.5 * r + 2.2, 0.16, GOLD); box(x, y, [1, 0], 1.1, 0.18, h + 2.5 * r + 1.4, h + 2.5 * r + 1.8, plain(GOLD));
      };
      const two = (a: number, b: number, n = 14) => Array.from({ length: n }, (_, k) => (k % 2 ? b : a));
      onion([17757, 6594.5], z + 17, 2.7, two(0x3f9a8a, 0x2f7a72), 1); onion([17764, 6597.5], z + 19, 3.9, two(0xf1eee4, 0x4fa89a), 1);
      onion([17751, 6588.5], z + 16, 3, two(0xc9584a, 0xf1eee4), 1); onion([17769, 6590], z + 15, 2.5, two(GOLD, 0x3f8f5a), 0);
      onion([17772.5, 6582.5], z + 19, 4, two(0x3f8f5a, 0xf1eee4), 1); onion([17754, 6580], z + 14, 2.6, two(0x3f8f5a, 0x8ac09a), 0);
      onion([17766, 6577], z + 15.5, 2.7, two(0xe0b040, 0x3f8f5a), 1); onion([17758, 6572.5], z + 18, 3.6, [0xb8433a, 0xf1eee4, 0x3f7a62, 0xf1eee4, 0xb8433a, 0xf1eee4, 0x3f7a62, 0xf1eee4, 0xb8433a, 0xf1eee4, 0x3f7a62, 0xf1eee4], 2);
      // the tall tent over the middle, its little gilt onion at the top
      lathe(...mid, [[z + 4, 4.8], [z + 32, 4.2]], BRICK, undefined, Tex.STONE);
      for (const t of [z + 14, z + 24, z + 31.4]) lathe(...mid, [[t, 5.1], [t + 0.8, 5]], WHITE);
      for (let k = 0; k < 8; k++) { const a = k * 0.7854 + 0.39; turn(mid[0] + Math.cos(a) * 4.2, mid[1] + Math.sin(a) * 4.2, [[z + 30, 0.7], [z + 33.4, 0.65], [z + 36.6, 0.05]], k % 2 ? GREEN : WHITE); }
      lathe(...mid, [[z + 32.2, 4], [z + 47, 1.2]], 0xd9a67c, [0xd9a67c, 0xc9845c, 0xe6c8a0, 0x7fa88a, 0xd9a67c, 0xc9845c, 0xe6c8a0, 0x7fa88a], Tex.TILES);
      lathe(...mid, [[z + 47, 1.3], [z + 49, 1.2]], WHITE); lathe(...mid, [[z + 49, 0.8], [z + 49.8, 1.6], [z + 50.8, 1.65], [z + 51.8, 0.8], [z + 53, 0.1]], GOLD); rod(mid, z + 52.8, mid, z + 56, 0.16, GOLD); box(...mid, [1, 0], 1.4, 0.2, z + 54.6, z + 55.1, plain(GOLD)); }
    // the white tents of the restaurant behind it
    for (const [x, y, n] of [[17750, 6566.5, 5], [17752, 6561, 4], [17776, 6571, 3], [17778, 6576.5, 3]]) for (let k = 0; k < n; k++) { const q: P = [x + k * 4.6, y - k * 0.3 + (x > 17770 ? k * 0.6 : 0)]; if (on(q)) canopy(rect(q, [1, 0], 4.2, 4.2), 2.7 + (x > 17770 ? 0.4 : 0), WHITE, { roof: Roof.TENT, slope: 0.55 }); }
    // ---- the rotunda: a yellow drum of arched windows under a green-grey dome, a low wing at either side
    { const q: P = [17774, 6538.5], z = heightAt(...q);
      prism(ccw(arc(q, 12.4, 0, 345, 24)), z - 1, z + 7.6, { wall: Wall.PALACE, wc: 0xf0e0b0, rc: EAVE, floor: 6.6 }); lathe(...q, [[z + 7.6, 12.9], [z + 8.4, 12.8]], EAVE);
      lathe(...q, [[z + 8.4, 11.4], [z + 10.4, 10.4], [z + 12.2, 8.4], [z + 13.6, 5.6], [z + 14.5, 2.4], [z + 14.8, 0.6]], 0x7f9a86, undefined, Tex.LEAD); turn(...q, [[z + 14.8, 0.3], [z + 16.8, 0.08]], GOLD);
      for (const e of [-13.6, 13.6]) block(rect([q[0] + e * 0.97, q[1] - e * 0.24], [0.97, -0.24], 5.4, 12), 4.4, 0xf0e0b0, 0xd9cdb0, { wall: Wall.PALACE }); }
    // ---- the amphitheatre: white stepped seats, a green-roofed stage behind a white wall with teeth
    { const q: P = [17699, 6507], z = heightAt(...q);
      seats(q, 11, 31, -8, 112, 10, 0xe8cdb8, 0.45);
      for (let k = 0; k <= 16; k++) { const a = (-12 + k * 8) * 0.017453, p: P = [q[0] + Math.cos(a) * 32.6, q[1] + Math.sin(a) * 32.6]; box(...p, [-Math.sin(a), Math.cos(a)], 4.6, 1.4, z - 0.5, z + 6, plain(WHITE)); if (k % 2 === 0) box(...p, [-Math.sin(a), Math.cos(a)], 1.6, 1.5, z + 6, z + 7.2, plain(WHITE)); }
      prism(ccw(arc(q, 8.6, 130, 320, 14)), z - 0.5, z + 1.2, plain(0x8d6a52, 0xb59a7c));
      { const o = arc(q, 14.5, 135, 315, 14), i = arc(q, 7.6, 135, 315, 14); for (let k = 0; k < 14; k++) prism(ccw([o[k], o[k + 1], i[k + 1], i[k]]), z + 6.6, z + 7.2, plain(EAVE, GREEN, { airy: true })); for (let k = 0; k <= 14; k += 2) rod(o[k], z - 0.5, o[k], z + 6.6, 0.3, WHITE); }
      for (const a of [135, 315]) { const p: P = [q[0] + Math.cos(a * 0.017453) * 13, q[1] + Math.sin(a * 0.017453) * 13]; block(rect(p, ALONG, 6, 6), 6, WHITE, 0xb8433a, { wall: Wall.PALACE, roof: Roof.HIP, slope: 0.6 }); } }
    // the Pushkin café, the white tent of the Tsar, the eight-sided white marquee on the lawn
    block(s.outline(429293740), 4, 0xf0e6d2, 0x8d8a7c, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3 });
    for (const [q, r, h] of [[[17744.5, 6456.5], 10, 5.5], [[17780, 6486], 4.2, 3.6]] as [P, number, number][]) { const z = heightAt(...q); prism(ccw(arc(q, r, 22, 337, 7)), z - 0.5, z + 3, { wall: Wall.GLASS, wc: WHITE, rc: WHITE }); lathe(...q, [[z + 3, r + 0.6], [z + 3.5, r], [z + 3 + h * 0.6, r * 0.45], [z + 3 + h, 0.3]], WHITE, [WHITE, 0xeae6da, WHITE, 0xeae6da, WHITE, 0xeae6da, WHITE, 0xeae6da]); turn(...q, [[z + 3 + h, 0.2], [z + 5 + h, 0.08]], 0xc8372d); }
    // the Avrora beach bar: a green roof with a small dome, square white shades round it
    { const p = s.outline(429291619), z = block(p, 3.4, WHITE, GREEN, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.4 }); lathe(17791.5, 6457, [[z + 3.8, 2], [z + 4.8, 2.2], [z + 5.8, 1.4], [z + 7, 0.1]], TEAL); }
    for (const q of [[17783, 6449], [17788, 6445], [17794, 6443.5], [17800, 6447], [17802, 6453]] as P[]) canopy(rect(q, ALONG, 4.6, 4.6), 2.8, WHITE, { roof: Roof.TENT, slope: 0.4 });
    // ---- the slide pool: a tower on brown drums, blue-and-white flumes into three basins
    { const q: P = [17634, 6483], z = heightAt(...q);
      for (const p of [q, [17628, 6495], [17643, 6478]] as P[]) lathe(...p, [[heightAt(...p) - 0.5, 2.4], [heightAt(...p) + (p === q ? 9.4 : 4), 2.3]], 0xb5705a, undefined, Tex.STONE);
      box(...q, SEA, 6.4, 6.4, z + 9.4, z + 9.8, plain(0xd9d4ca)); for (const e of [-2.8, 2.8]) for (const f of [-2.8, 2.8]) rod(at(q, e, f), z + 9.8, at(q, e, f), z + 12.4, 0.12, WHITE); box(...q, SEA, 7, 7, z + 12.4, z + 12.8, { roof: Roof.HIP, slope: 0.6, wc: 0x2f8fc0, rc: 0x2f8fc0 });
      slide([[17634, 6484, 9.4], [17627, 6489, 8], ...coil([17630, 6497], 4.6, 200, -1.4, 7, 3), [17640, 6503, 1.6], [17646, 6517, 0.3]], SLIDE, 1.6, true);
      slide([[17636, 6482, 9.4], [17641, 6490, 7], [17648, 6501, 3.4], [17655, 6511, 0.3]], 0xf2f4f4, 1.5); slide([[17637.5, 6481, 9.4], [17643, 6489, 7], [17650, 6500, 3.4], [17657.5, 6509, 0.3]], SLIDE, 1.5);
      slide([[17636, 6480, 9.4], [17642, 6477, 8.4], ...coil([17649, 6486], 6, 250, 0.75, 7.4, 4.6), ...coil([17658, 6493], 5, 180, -1.1, 4.4, 1.8), [17668, 6500, 1], [17673, 6512, 0.3]], SLIDE, 1.7);
      for (const [a, b] of [[[17666, 6494], [17674, 6515]]] as P[][]) slide([[a[0], a[1], 3.4], [17671, 6505, 1.6], [b[0], b[1], 0.3]], 0xf2f4f4, 1.5); }
    // ---- the children's water park: two striped towers, twisting chutes in blue, green and red, white parasols round the pool
    { const z = heightAt(17712, 6420);
      for (const [q, h, c] of [[[17711, 6420], 8.6, 0x2f6fc0], [[17719, 6424.5], 5.6, 0x3f9a4f]] as [P, number, number][]) { for (const e of [-1.6, 1.6]) for (const f of [-1.6, 1.6]) rod(at(q, e, f), z - 0.3, at(q, e, f), z + h, 0.16, 0xe0662c); for (const t of [h * 0.5, h - 2.4]) box(...q, ALONG, 3.8, 3.8, z + t, z + t + 0.3, plain(0xe0662c, 0xf0b23c)); lathe(...q, [[z + h, 2.6], [z + h + 0.5, 2.7], [z + h + 1.3, 1.8], [z + h + 1.6, 0.6]], WHITE, [c, WHITE, c, WHITE, c, WHITE, c, WHITE]); lathe(...q, [[z + h + 1.6, 0.5], [z + h + 2.1, 1.1], [z + h + 2.7, 0.9], [z + h + 3.6, 0.08]], c, [c, WHITE, c, WHITE, c, WHITE, c, WHITE]); }
      rod([17708, 6425], z, [17708, 6425], z + 13, 0.14, 0xc8372d); box(17709, 6425, [1, 0], 1.8, 0.1, z + 11.6, z + 12.8, plain(0xd23b2e));
      slide([[17710, 6419, 7], ...coil([17705, 6415], 3, 40, 1.8, 6, 0.6), [17702, 6418, 0.3]], 0x2f6fc0, 1.3); slide([[17710, 6422, 6], ...coil([17707, 6429], 3.2, 260, -1.5, 4.8, 0.5), [17712, 6431, 0.3]], 0x3f9a4f, 1.3);
      slide([[17714, 6418, 5], [17718, 6413, 2.6], [17716, 6408, 0.3]], 0xd9482f, 1.3); slide([[17720, 6423, 4], ...coil([17725, 6420], 2.6, 100, -1.2, 3, 0.4)], 0x3f9a4f, 1.2); slide([[17718, 6427, 3], [17723, 6429, 1.4], [17726, 6427, 0.3]], 0xf0b23c, 1.2);
      for (const [p, r, h, c] of [[[17706, 6423], 1.4, 2.6, 0xe58fa8], [[17727, 6416], 1.1, 2, 0xf0c33c], [[17714, 6412], 0.9, 1.6, 0x8a4fa8]] as [P, number, number, number][]) { turn(...p, [[z, 0.25], [z + h, 0.25]], WHITE); turn(...p, [[z + h, r], [z + h + 0.4, r * 0.9], [z + h + 0.9, 0.1]], c); } }
    // the park's buildings in sweet colours, its gate and fence
    for (const [p, h, rc, wc] of [[[[17673, 6460], [17679, 6464], [17686, 6450], [17680, 6447]], 3.6, 0xd9e6a0, 0xf0e8b0], [[[17679, 6447], [17685, 6450], [17695, 6431], [17690, 6428]], 3.8, 0xe8a6b8, 0x9fd0c0], [[[17689, 6429], [17701, 6436], [17705, 6428], [17694, 6421]], 4, 0xf0d44a, 0xd6d860], [[[17680, 6465], [17690, 6470], [17693, 6464], [17683, 6458]], 3.4, 0xc9d4e4, 0x8fb0e0], [[[17694, 6468], [17705, 6473], [17709, 6464], [17699, 6459]], 4.4, 0xd9a0c0, 0xe8c0d8], [[[17703, 6478], [17710, 6481], [17716, 6468], [17709, 6465]], 4, 0xf2d870, 0xe89a50], [[[17710, 6468], [17716, 6470], [17721, 6458], [17715, 6456]], 3.2, 0xb8b0a8, 0x9a7ab0]] as [P[], number, number, number][]) block(ccw(p), h, wc, rc, { wall: Wall.CUBES, roof: Roof.METAL });
    // swings and climbing frames on the black rubber
    playground([17697, 6452], 6, 6450); playground([17713, 6455], 5, 6451);
    walk([[17692, 6416], [17716, 6396], [17743, 6413], [17727, 6447]], 2.2, 1.1, (x, y, dx, dy, d) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2, 0.16, z - 0.2, z + 1.1, plain([0xf0b23c, 0x6fc0e4, 0xe58fa8, 0x8ac06a][Math.round(d / 2.2) % 4])); });
    // ---- the dark-roofed hall by the courts, the loungers' lawn's shed, the sports hall by the tables and the rows of chairs before its stage
    block(ccw([[17653, 6430], [17666, 6436], [17678, 6412], [17665, 6405]]), 5.4, 0x8d6a5c, 0x565c66, { roof: Roof.HIP, slope: 0.35, wall: Wall.PLAIN });
    { const p = ccw([[17818, 6488], [17840, 6501], [17855, 6477], [17832, 6463]]), z = block(p, 5.6, 0xd9d2c4, 0x6f7276, { wall: Wall.GLASS }); plant(p, z + 5.6, 5, 6500); }
    { const u = unit([17818, 6488], [17789, 6532]), v: P = [u[1], -u[0]];
      for (let r = 0; r < 22; r++) for (let k = 0; k < 14; k++) { if (k === 5 || k === 9) continue; const q: P = [17816 + u[0] * (4 + r * 1.75) + v[0] * (2.6 + k * 1.55), 6492 + u[1] * (4 + r * 1.75) + v[1] * (2.6 + k * 1.55)]; if (!on(q)) continue; const z = heightAt(...q); box(...q, u, 0.8, 0.8, z, z + 0.6 + (r % 3) * 0.05, plain(0x6d4a38, 0x9a6a4e)); if (hash(r, k, 6501) < 0.03) person(q[0], q[1] + 0.4, r * 30 + k); } }
    block(rect([17801, 6538], unit([17789, 6532], [17813, 6545]), 13, 7), 4, 0x7a5a48, 0x5e4a40, { roof: Roof.METAL });
    // ---- the courts' fences, the beach: the marine bar under white roof and pergola, pavilions on the second pier, huts and boats
    { const p = ccw([[17689, 6377], [17697, 6362], [17716, 6372], [17708, 6388]]); slats(p, 3.2, 0xe9e4da, 1.3); block(rect([17696, 6366], ALONG, 14, 7), 3.6, WHITE, 0xf4f1ea, { wall: Wall.GLASS }); }
    for (let k = 0; k < 4; k++) { const q: P = [17751 + k * 6.4, 6340 - k * 11.1], u = unit([17746, 6352], [17772, 6307]); if (!on(q)) continue; const z = floor(q); for (const e of [-1.9, 1.9]) for (const f of [-1.9, 1.9]) rod([q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], z, [q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], z + 2.6, 0.12, WHITE); box(...q, u, 4.4, 4.4, z + 2.6, z + 2.9, { roof: Roof.HIP, slope: 0.55, wc: 0xb59468, rc: 0xb59468 }); box(...q, u, 2, 1.8, z, z + 0.6, plain(0xd9cdb8, 0xf8f6f0)); }
    walk([[17719, 6311], [17736, 6340], [17746, 6356]], 5, 1, (x, y) => { if (on([x, y])) turn(x, y, [[-0.5, 0.2], [0.8, 0.2]], 0x7a5a3c); });
    for (const q of [[17793, 6419], [17835, 6448], [17843, 6450], [17868, 6438]] as P[]) if (on(q)) canopy(rect(q, ALONG, 5, 5), 2.8, WHITE, { roof: Roof.TENT, slope: 0.5 });
    block(rect([17857, 6432], ALONG, 10, 6), 2.6, 0x9a7a5c, 0x8a6a52, { roof: Roof.HIP, slope: 0.3 });
    for (const [x, y, c] of [[17852, 6461, 0xf4f4f0], [17861, 6456, 0x2f6fae], [17868, 6450, 0xd9482f]]) if (on([x, y])) { const z = heightAt(x, y); box(x, y, [0.3, 0.95], 4.6, 1.6, z, z + 0.8, plain(0xf4f1ea, c)); }
    // ---- people: round the pools, on the walks, the beach and the pier
    crowd(ccw(POOLSIDE), 60, 61); crowd(ccw([[17692, 6571], [17741, 6590], [17750, 6561], [17740, 6530], [17702, 6548]]), 22, 62); crowd(ccw([[17718, 6372], [17786, 6418], [17796, 6410], [17728, 6362]]), 24, 63); crowd(ccw([[17797, 6418], [17850, 6452], [17862, 6440], [17806, 6406]]), 18, 64);
    crowd(PIER, 14, 65); crowd(ccw([[17692, 6418], [17716, 6398], [17742, 6413], [17726, 6444]]), 14, 66); crowd(ccw([[17612, 6780], [17640, 6766], [17660, 6772], [17630, 6776]]), 6, 67);
    for (const q of [[17724, 6582], [17716, 6566], [17733, 6550], [17742, 6536], [17712, 6596]] as P[]) { table(q, 0xf6f3ec, q[0]); bush(q[0] + 2.4, q[1] + 1.6, 1, q[1]); }
    // ranks of loungers on the open paving round the pools, every few with a closed parasol
    for (const [[x, y], u, n, m] of [[[17649, 6624], [0.45, 0.89], 8, 2], [[17719, 6581], [0.87, 0.5], 4, 4], [[17700, 6660], [0.87, 0.5], 6, 2], [[17682, 6574], [0.87, -0.5], 4, 2], [[17727, 6600], [0.5, -0.87], 6, 2], [[17668, 6630], [0.45, 0.89], 4, 2]] as [P, P, number, number][]) {
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q: P = [x + u[0] * i * 2.4 + u[1] * j * 3.2, y + u[1] * i * 2.4 - u[0] * j * 3.2]; if (inside(LAKE, ...q) || !on(q)) continue; shade(q, [-u[1], u[0]], "bare", WHITE, 6600 + i * 7 + j); if (i % 3 === 1 && !j) { const z = heightAt(...q); turn(q[0] + 1.1, q[1], [[z, 0.08], [z + 1, 0.08]], WHITE); turn(q[0] + 1.1, q[1], [[z + 1, 0.42], [z + 2.6, 0.06]], 0xf6f2e8); } }
    }
  },
};
