// The lane between Mardan Palace and Trendy, with its stalls, minibuses and cars, and the bank of the Aksu at its mouth: the dusty road along the
// river, parked cars, sheds and fenced yards in the brush, landing stages with tour boats, fishermen's huts, Trendy's river jetty and the rocks
// where the breakwater starts. Satellite images of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f5f3, WOOD = 0x8a6a4c, PLANK = 0xb4946e;
/** The lane, from the western junction down to where it meets the river. */
const LANE: P[] = ccw([[17957, 7459], [17998, 7428], [18035, 7398], [18064, 7362], [18080, 7334], [18095, 7305], [18114, 7270], [18147, 7210], [18183, 7140], [18212, 7080], [18252, 6998], [18278, 6958], [18300, 6936], [18311, 6912],
  [18322, 6934], [18312, 6950], [18292, 6966], [18263, 7004], [18222, 7090], [18197, 7150], [18187, 7172], [18159, 7226], [18118, 7300], [18098, 7346], [18080, 7363], [18052, 7398], [18012, 7436], [17968, 7469]]);
/** The road along the river, and the earth track that runs beside it through the brush. */
const RIVER_ROAD: P[] = [[18320, 7568], [18321, 7430], [18322, 7280], [18320, 7180], [18317, 7090], [18317, 7000], [18317, 6900], [18317, 6830], [18318, 6775], [18324, 6752], [18329, 6732], [18336, 6714]];
const TRACK: P[] = [[18300, 7440], [18305, 7390], [18305, 7300], [18306, 7210], [18306, 7140], [18304, 7095], [18293, 7078], [18270, 7080], [18244, 7066], [18232, 7052]];
const LOT: P[] = ccw([[18192.5, 7152.5], [18217, 7164], [18237, 7101], [18208, 7093]]);
/** Where the water begins, from the satellite: the river as mapped starts a few metres further out. */
const BANK: P[] = [[18331, 6775], [18335, 6800], [18336, 6900], [18336.5, 6970], [18339, 7040], [18338, 7090], [18340, 7130], [18342, 7200], [18342, 7300], [18345, 7350], [18345, 7430], [18342, 7500], [18342, 7568]];
/** Planks and quays along the water: centre, length along the bank, width. */
const STAGES: [number, number, number, number][] = [[18333.5, 6822, 15, 7], [18331, 6853.5, 11, 10], [18331, 6867.5, 15, 8], [18331, 6898, 6, 8], [18333.5, 6922, 40, 5.5], [18333, 6958, 30, 6], [18333.5, 6980, 20, 5.5],
  [18335, 7035, 36, 5.5], [18330.5, 7056, 16, 11], [18340, 7117, 9, 6], [18343, 7192, 49, 10], [18344, 7239.5, 7, 4.5], [18340.5, 7258, 10, 14], [18342.5, 7280, 21, 9], [18343, 7296, 12, 6], [18345.5, 7336.5, 7, 3.5],
  [18343.5, 7368, 8, 6], [18344, 7384, 6, 5], [18345.5, 7398.5, 15, 3.5], [18346, 7420, 20, 3], [18343.5, 7493, 15, 3.5], [18338, 7543, 9, 10], [18343, 7558, 18, 3.5]];
/** Parked cars: where, and which way they point. */
const EAST_PARKED = [7151, 7157, 7174, 7189, 7209, 7217, 7223.5, 7229, 7236, 7245, 7262, 7276, 7286, 7328, 7336, 7342, 7347.6, 7353.5, 7361, 7371, 7382, 7390, 7396];

export const riverbank: Resort = {
  name: "riverbank", zone: ZONES.riverbank,
  edges: [{ l: [[18281, 7487], [18313.5, 7487], [18314, 7568]], kind: "wall", h: 1.8, c: 0x6f6a62 }],
  // nothing on the lane's paving; tamarisk and pine along the water
  tree: (x, y, r, k) => (inside(LANE, x, y) || inside(LOT, x, y) ? null : r < 1.4 ? "bush" : k < 0.6 ? "leaf" : "pine"),

  ground({ paint, way }) {
    paint(ccw(riverbank.zone), C.DUNE);
    // the green bank between the road and the water, stones at its foot
    paint(ccw([[18322, 7568], [18323, 7280], [18320, 7090], [18321, 6900], [18321, 6775], [18332, 6740], [18338, 6722], [18340, 6750], [18334, 6800], [18336, 7000], [18339, 7090], [18342, 7180], [18343, 7568]]), C.GROVE);
    paint(ccw([[18296, 6745], [18314, 6736], [18314, 6808], [18315, 6872], [18300, 6876], [18298, 6832], [18295, 6790]]), C.LOOSE);
    paint(ccw([[18281, 7488], [18312, 7488], [18312, 7568], [18281, 7568]]), C.LOOSE);
    way(TRACK, 7, C.LOOSE);
    way([[18285, 7120], [18288, 7170], [18284, 7215], [18282, 7260]], 2.6, C.PATH);
    way(RIVER_ROAD, 7.6, C.TARMAC);
    paint(LANE, C.SHOULDER);
    paint(ccw([[18296, 6946], [18300, 6922], [18315, 6926], [18314, 6972], [18300, 6972]]), C.SHOULDER);
    paint(ccw([...BANK, [18352, 7568], [18352, 6775]]), C.RIVER);
    paint(LOT, C.CONCRETE);
    // the depot's yard, the earth round it
    paint(ccw([[18232, 7040], [18250, 7062], [18262, 7074], [18290, 7074], [18292, 7036], [18268, 7030], [18250, 7024]]), C.CONCRETE);
    paint(ccw([[18196, 7092], [18240, 7100], [18244, 7078], [18262, 7074], [18232, 7040], [18220, 7066]]), C.LOOSE);
  },

  shapes(s) {
    const { box, prism, turn, rod, car, coach, lorry, block, shade, table, boulder, plain, person, palm, tree, flags, outline, heightAt, on, clear } = s;
    const park = (l: [number, number, number, number, number?][], seed: number) => { for (const [i, [x, y, a, b, c]] of l.entries()) car(x, y, unit([0, 0], [a, b]), seed + i, c); };
    /** A river boat: white hull with a pointed bow, a deckhouse, an awning over the stern. */
    const boat = (x: number, y: number, u: P, l: number, trim = 0xd9dcdb, awning?: number) => {
      if (!on([x, y])) return;
      const at = (a: number): P => [x + u[0] * a, y + u[1] * a], w = l * 0.28;
      box(x, y, u, l * 0.8, w, 0, 1, plain(WHITE, trim)); box(...at(l * 0.46), u, l * 0.14, w * 0.68, 0, 1, plain(WHITE, trim)); box(...at(l * 0.56), u, l * 0.08, w * 0.3, 0, 1, plain(WHITE, trim));
      box(...at(-l * 0.05), u, l * 0.34, w * 0.72, 1, 2, plain(0x39434f, WHITE));
      if (awning) { for (const a of [-0.38, -0.22]) rod(at(l * a), 1, at(l * a), 2.6, 0.08, 0x8d979c); box(...at(-l * 0.22), u, l * 0.4, w * 0.95, 2.6, 2.8, plain(awning)); }
    };
    // ---- the lane: the long row against Trendy's wall, the minibuses, cars under the trees at its western end
    walk([[18136, 7253], [18178, 7176]], 2.7, 1.4, (x, y, dx, dy, at) => { const k = Math.round(at); if (hash(k, 8100) < 0.9) car(x, y, [-dy, dx], 8110 + k); });
    coach(18114.5, 7298.5, [0.93, -0.37], 7, WHITE); coach(18114.8, 7293, [0.93, -0.37], 9, WHITE); coach(18126, 7271.5, [0.98, -0.2], 8, WHITE); coach(18122, 7255, [0.45, -0.9], 6.4, WHITE); coach(18144, 7219.5, [0.55, 0.83], 8, WHITE); coach(18156, 7191.5, [0.45, -0.9], 6.4, WHITE);
    park([[18153.5, 7194, 0.45, -0.9, WHITE], [18162, 7178.5, 0.45, -0.9, WHITE], [18165.6, 7171.5, 0.45, -0.9, 0x3a4350], [18174, 7154, 0.45, -0.9, WHITE], [18178.5, 7147, 0.45, -0.9, 0x3a4350], [18092, 7305, 1, 0.3, WHITE], [18140, 7229, 0.5, -0.87, WHITE],
      [17983, 7447, 0.8, -0.6, WHITE], [17991, 7438, 0.6, 0.8, 0x3a4350], [18000, 7424, 0.6, 0.8, WHITE], [18006, 7418.5, 0.6, 0.8], [18013, 7413, 0.6, 0.8, 0xb23a34], [18214.5, 7153.5, 1, 0.3, 0x3a4350]], 8200);
    // stalls of the street sellers along the Mardan wall: parasols, tables
    for (const [i, [x, y]] of [[18122, 7249], [18125.5, 7242], [18129, 7235.5], [18132.5, 7229], [18151, 7201], [18154, 7196]].entries()) { shade([x, y], [0.87, 0.49], "round", [0xe98a44, 0xf8f6f0, 0x2f6fae][i % 3], 8300 + i); table([x + 2, y + 1], 0xf4f1ea, i); }
    // ---- the depot by the lane: a long shed with a red edge, a white cabin, pallets and pipes
    { const q = outline(657958063); if (q.length) { block(q, 4.6, 0xd9d4ca, 0xe9ebea, { wall: Wall.PLAIN, roof: Roof.METAL }); prism(ccw([[18264.6, 7063], [18276.8, 7066.5], [18275.6, 7070.5], [18263.4, 7067]]), heightAt(18270, 7067) + 4.6, heightAt(18270, 7067) + 5, plain(0x9a4a44, 0xb0605a)); } }
    block(ccw([[18241.6, 7056.4], [18252.4, 7059], [18255, 7049], [18244, 7046.6]]), 3, WHITE, 0xf4f2ea, { wall: Wall.PLAIN });
    for (let k = 0; k < 34; k++) { const x = 18264 + hash(k, 8400) * 26, y = 7032 + hash(k, 8401) * 17; if (on([x, y])) { const z = heightAt(x, y); box(x, y, [Math.cos(k * 0.4), Math.sin(k * 0.4)], 1 + hash(k, 8402) * 2.4, 0.5 + hash(k, 8403), z, z + 0.3 + hash(k, 8404), plain([0x8a6a48, 0xc9c4b8, 0x6d7378, 0x2f6fae][k % 4])); } }
    // ---- the fenced yard at the north end: two white houses, a water tank, cars
    for (const [q, h] of [[[[18297.6, 7509], [18309, 7509], [18309, 7521.5], [18297.6, 7521.5]], 4], [[[18300, 7523], [18305, 7523], [18305, 7538], [18300, 7538]], 3]] as [P[], number][]) block(ccw(q), h, 0xf4f1ea, WHITE, { wall: Wall.PLAIN });
    if (on([18306, 7531])) { const z = heightAt(18306, 7531); turn(18306, 7531, [[z, 1.7], [z + 2.6, 1.7], [z + 3.2, 0.2]], 0x8a5a4a); }
    block(rect([18301.5, 7479], [1, 0], 6.4, 3.4), 2.6, WHITE, 0xd9dcdb, { wall: Wall.PLAIN });
    park([[18298.5, 7496.5, 1, 0.05, WHITE], [18298.5, 7493.4, 1, 0.05, WHITE], [18309, 7475, 1, 0.1, WHITE], [18312.5, 7452, 0.2, 1, 0x3a4350]], 8450);
    // ---- cars on the earth track and along the river road, vans and coaches waiting by the water
    park([[18304.5, 7163.5, 0, 1, WHITE], [18311, 7157, 0.1, 1, 0x8a2f2c], [18305.3, 7143, 0, 1, WHITE], [18304.6, 7095, 0.1, 1], [18313, 7185, 0, 1, WHITE], [18316.5, 7160, 0, -1, WHITE], [18320.5, 7120, 0, -1, WHITE], [18322, 7084, 0, 1, WHITE], [18322, 7057, 0, 1], [18322, 7050.6, 0, 1, 0x3a4350], [18320, 6989, 0, -1, WHITE], [18327.5, 6751, -0.4, 1, WHITE], [18332.6, 6737, -0.4, 1, WHITE]], 8500);
    for (const [i, y] of EAST_PARKED.entries()) car(18324.6, y, [0, hash(i, 8520) < 0.7 ? 1 : -1], 8530 + i);
    for (const [x, y, l, c] of [[18321, 6955.5, 7.4, WHITE], [18321, 6931, 6.4, WHITE], [18312.8, 6918, 11, WHITE], [18321, 6905.5, 6.4, WHITE], [18321, 6894, 6.8, WHITE], [18313.2, 6956, 6.4, WHITE], [18304.7, 6797.4, 6.2, WHITE], [18305.3, 6793.8, 6.2, WHITE]]) coach(x, y, [0.03, -1], l, c);
    for (const [x, y] of [[18303.5, 6869.6], [18303.5, 6866], [18305, 6862.2], [18308.4, 6857.6], [18308, 6847.5], [18307.8, 6843.6], [18306.6, 6894]]) coach(x, y, [1, 0.08], 5.4, WHITE);
    coach(18306, 6807, [0.05, -1], 6, 0xf0b92c); lorry(18309.6, 6838, [0, 1], 3.4, 0x2f6fae);
    // ---- the rack of timber and the clutter on the sandy lot by the beach end
    for (let k = 0; k < 7; k++) { const y = 6743 + k * 3; if (!on([18296, y])) continue; const z = heightAt(18296, y); for (const e of [-2, 2]) rod([18296 + e, y], z, [18296 + e, y], z + 2.2, 0.12, WOOD); rod([18294, y], z + 2.2, [18298, y], z + 2.2, 0.1, WOOD); }
    for (let k = 0; k < 26; k++) { const x = 18300 + hash(k, 8600) * 13, y = 6756 + hash(k, 8601) * 48; if (on([x, y]) && clear(x, y, 1)) { const z = heightAt(x, y); box(x, y, [Math.cos(k), Math.sin(k)], 0.8 + hash(k, 8602) * 2, 0.4 + hash(k, 8603) * 0.8, z, z + 0.3 + hash(k, 8604) * 0.8, plain([0xc9b9a0, 0x8a7a66, 0xd9dcdb, 0x7a5a3c][k % 4])); } }
    // ---- landing stages on posts, huts on some of them
    for (const [x, y, l, w] of STAGES) if (on([x, y])) { prism(rect([x, y], [0, 1], l, w), 0.3, 0.8, plain(WOOD, hash(Math.round(y), 9000) < 0.5 ? PLANK : 0xc9bda8)); walk([[x + w / 2 - 0.3, y - l / 2 + 0.4], [x + w / 2 - 0.3, y + l / 2 - 0.3]], 4, 0, (px, py) => rod([px, py], -0.5, [px, py], 1.2, 0.18, 0x5a4632)); }
    const hut = (x: number, y: number, l: number, w: number, roof: number, h = 3) => { if (!on([x, y])) return; prism(rect([x, y], [0, 1], l, w), 0.8, h, { wall: Wall.PLAIN, wc: 0xd9cdb8, rc: roof }); prism(rect([x, y], [0, 1], l + 0.8, w + 0.8), h, h + 0.25, { roof: Roof.HIP, slope: 0.3, wc: roof, rc: roof }); };
    hut(18340, 7117.5, 8, 5, WHITE, 3.4); hut(18340, 7258, 8, 11, 0xa59884); hut(18337.5, 7356.5, 12, 14, 0xc9bda8, 3.2); hut(18343.5, 7315, 17, 7, 0x9a4a44, 3.2); hut(18336, 7543.5, 8, 9, 0x6d625a); hut(18330, 7469, 5.6, 5.6, WHITE, 3.6); hut(18338.5, 7467.5, 6, 6, 0xa59884); hut(18330, 6868, 9, 6.5, 0x4b4b50, 3.2);
    // the flat-roofed fish restaurant with its terrace over the water
    { const p = rect([18333, 7517.5], [0, 1], 40, 15.5); if (on(p[0])) { prism(p, 0.8, 4.2, { wall: Wall.GLASS, wc: 0xd9cdb8, rc: 0xcfc3ac }); box(18329.5, 7508, [0, 1], 8, 1.8, 4.2, 4.5, plain(WHITE)); box(18340, 7517, [1, 0], 9, 2, 4.2, 4.4, plain(0x4a3f38)); } }
    // the white dome of the quay
    { const x = 18337, y = 7181; if (on([x, y])) turn(x, y, [[0.8, 4], [2.6, 3.9], [3.9, 3], [4.6, 1.4], [4.9, 0.1]], 0xf4f4f0); }
    // the two red floating platforms further down
    for (const q of [[[18324.5, 6791], [18330, 6790.6], [18340, 6796], [18339, 6799.6], [18331, 6798]], [[18334.6, 6745], [18342, 6747], [18344, 6744], [18346.6, 6745.5], [18343, 6752], [18335, 6749.4]]] as P[][]) if (on(q[0])) { prism(ccw(q), 0.2, 1.1, plain(0xa9352c, 0xc8473c)); }
    // tour boats and fishing boats moored along the stages
    boat(18338.5, 6881, [0, 1], 18, 0x8a4a3a, 0xc8473c); boat(18340, 7039.5, [0, 1], 13, 0x8d979c, WHITE); boat(18340, 7021.5, [0, -1], 13, 0x39434f, WHITE);
    for (const [x, y, l] of [[18339.5, 7085.5, 8], [18340, 7070, 6], [18347, 7209, 14], [18345.5, 7166, 5], [18347.5, 7354.5, 11], [18347, 7314, 9], [18346, 7328, 6], [18345.5, 7296, 7], [18346.5, 7415, 9], [18346, 7541, 10], [18346, 7522, 10], [18345.5, 7508, 7], [18343, 7262.5, 4]]) boat(x, y, [0, hash(y, 9100) < 0.5 ? 1 : -1], l, 0x4a6a8a);
    // Trendy's river jetty: the zigzag ramp down from the road, its kiosk
    for (const [a, b] of [[[18325, 7464], [18327, 7455]], [[18327, 7455], [18329.5, 7462]], [[18329.5, 7462], [18331.5, 7455]], [[18331.5, 7455], [18334, 7464]]] as [P, P][]) { if (!on(a)) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), l, 1.8, 0.5, heightAt(...a) + 0.4, plain(0x6d625a, 0xa59884)); }
    flags([[18322.5, 7466], [18322.5, 7470]], 2);
    // ---- the rocks where the breakwater starts
    for (let k = 0; k < 320; k++) { const t = hash(k, 9200), x = 18321 + t * 19 + (hash(k, 9201) - 0.5) * 11, y = 6718 - t * 56 + (hash(k, 9202) - 0.5) * 9; if (x < 18346 && on([x, y])) boulder(x, y, 0.8 + hash(k, 9203) * 1.3, 9210 + k, [0xd9d4ca, 0xb9b2a6, 0xc9c4b8, 0xa59f93]); }
    walk([[18336, 7090], [18337, 6975]], 2.2, 1, (x, y) => { if (on([x + 2, y])) boulder(x + hash(Math.round(y), 9600) * 1.4, y, 0.5 + hash(Math.round(y), 9601) * 0.7, 9610 + Math.round(y), [0xd9d4ca, 0xbcb3a2]); });
    for (const [i, q] of ([[18334, 6925], [18333, 6961], [18343, 7188], [18342, 7201], [18335, 7052], [18306, 7232], [18159, 7199], [18125, 7245], [18134, 7231], [18310, 6920], [18331, 7512], [18334, 6822]] as P[]).entries()) person(...q, 9300 + i);
    for (const q of [[18323.5, 7472], [18323.5, 7456]] as P[]) if (on(q) && clear(...q, 1)) palm(q, 6.5);
    // ---- low scrub in the brush between lane, track and road, and on the bank, wherever nothing stands
    for (let k = 0; k < 520; k++) { const east = k % 4 === 0, x = east ? 18309.5 + hash(k, 8700) * 3 : 18278 + hash(k, 8700) * 23, y = 7088 + hash(k, 8701) * 396; if (inside(riverbank.zone, x, y) && on([x, y]) && clear(x, y, 0.8)) tree([x, y], 0.6 + hash(k, 8702) * 1.1, "bush", 8710 + k); }
    for (let k = 0; k < 150; k++) { const x = 18325 + hash(k, 8900) * 7, y = 6760 + hash(k, 8901) * 800; if (on([x, y]) && clear(x, y, 1) && !STAGES.some(([a, b, l, w]) => Math.abs(x - a) < w / 2 + 1 && Math.abs(y - b) < l / 2 + 1)) tree([x, y], 0.9 + hash(k, 8902) * 1.3, k % 3 ? "leaf" : "bush", 8910 + k); }
  },
};
