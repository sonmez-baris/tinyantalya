// Trendy Lara by the Aksu: three white blocks under curved dark roofs, the villas on their winding pool, the big pools under orange parasols,
// the slides beside the cupcake house, the village of green-roofed restaurants round its fountains. Satellite of 2026, photographs of 2023-2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf5f3ee, DARK = 0x59605f, GREEN = 0x5d6a63, ORANGE = 0xe8742c, FRAME = 0xf1efe9;
const MAIN: P[] = ccw([[18190.6, 7431.7], [18195.6, 7432.2], [18201.1, 7431.1], [18206.7, 7433.1], [18210, 7432.4], [18210.2, 7429.4], [18207.8, 7423.3], [18205.8, 7417.8], [18206.4, 7411.1], [18209.8, 7403.3], [18208.4, 7401.3], [18205.3, 7400.2], [18203, 7396.1], [18203, 7389.4], [18206.4, 7383.9], [18205.8, 7379.4], [18202.8, 7375.8], [18195.6, 7373.9], [18190.6, 7373.7], [18185.6, 7373], [18180.6, 7371.7], [18176.1, 7367.8], [18173.6, 7363.3], [18172.8, 7355.6], [18172, 7350], [18167.8, 7345], [18163.1, 7342.4], [18160.6, 7345.6], [18159.1, 7352.2], [18155, 7360.6], [18148.3, 7371.1], [18142.8, 7382.2], [18138.9, 7389.4], [18138.3, 7395.6], [18140, 7398], [18144.4, 7398], [18146.7, 7395], [18148, 7388.3], [18150.2, 7384.7], [18155.6, 7382.2], [18155.8, 7375.6], [18157.8, 7371.1], [18162.2, 7368.7], [18167.8, 7369.8], [18169.4, 7373.9], [18168.7, 7378.3], [18166.9, 7381.6], [18168.9, 7384.4], [18174.4, 7383.8], [18182.2, 7384.7], [18187.8, 7389.4], [18190.6, 7394.4], [18191.4, 7401.1], [18190.9, 7406.7], [18192, 7412.2], [18190, 7415.6], [18186.1, 7417.8], [18185.3, 7421.1], [18188.3, 7425], [18190, 7430]]);
const LOWER: P[] = ccw([[18196.7, 7352.2], [18199.4, 7352.2], [18201.1, 7348.9], [18202.2, 7343.3], [18201.7, 7340], [18200, 7336.1], [18201.1, 7330], [18200, 7324.4], [18196.7, 7322.8], [18190, 7323.3], [18183.3, 7322.2], [18180, 7317.8], [18176.1, 7313.3], [18172.8, 7314.4], [18171.7, 7317.8], [18174.4, 7320.6], [18181.1, 7325.6], [18185.6, 7330], [18187.8, 7335.6], [18190.6, 7340], [18192.2, 7345.6], [18194.4, 7349.4]]);
const HEATED = curve([[18203, 7350], [18209, 7356], [18216, 7365], [18222, 7366], [18223, 7361], [18217, 7355], [18212, 7348], [18206, 7346.5]], 4);
/** The villas' pool in two reaches, a little bridge between them. */
const VILLA_A: P[] = ccw([[18059.5, 7417.3], [18064, 7420.5], [18070.5, 7421], [18072, 7423], [18075, 7424], [18082, 7423.6], [18085.5, 7420.5], [18088, 7415.5], [18091, 7412.7], [18098, 7413.6], [18100.5, 7410], [18100, 7404.5], [18098.6, 7400], [18095, 7397], [18093, 7398.6], [18090, 7402], [18087, 7405.5], [18083, 7409], [18078, 7411], [18073, 7413], [18069.5, 7410], [18066, 7411], [18062, 7413.6]]);
const VILLA_B: P[] = ccw([[18095, 7396.4], [18093, 7392.7], [18098.6, 7397], [18104, 7392.7], [18107, 7387], [18110.5, 7384.5], [18116, 7382], [18123, 7382.3], [18128.6, 7382], [18130.5, 7380], [18122, 7371], [18114, 7372], [18108, 7374.5], [18104, 7377], [18100, 7381], [18099, 7385.5], [18095, 7391]]);
const KIDS: P[] = curve([[18112, 7336.5], [18123, 7342.5], [18130, 7335.5], [18139.6, 7322], [18138, 7317.5], [18129, 7313.5], [18119, 7313.5], [18112, 7325], [18110, 7331]], 4);
const SPLASH: P[] = ccw([[18144.3, 7307.9], [18157.3, 7313.8], [18161.2, 7305.2], [18148.2, 7299.4]]);
const POND: P[] = ccw([[18176, 7283], [18183, 7292], [18193, 7292], [18193, 7283], [18188.5, 7280], [18187.5, 7256], [18196, 7254], [18207, 7252], [18207, 7236], [18199.5, 7236.5], [18196, 7247], [18181, 7247], [18170, 7246], [18168, 7253], [18176, 7258], [18186, 7268], [18183, 7276]]);
/** The wings of the three blocks, each quadrilateral from its outer eave to the ridge: [outer north, ridge north, ridge south, outer south]. */
const WINGS: P[][] = [
  [[18062, 7561], [18076, 7561], [18084, 7482], [18069, 7486]], [[18098, 7561], [18084, 7561], [18084, 7474], [18098.5, 7474]],
  [[18125, 7561], [18137.5, 7561], [18138.5, 7514], [18125.8, 7514]], [[18159, 7560], [18146, 7560], [18141.5, 7505], [18154, 7505]],
  [[18197, 7531], [18204.5, 7531], [18205.5, 7466], [18197, 7466]], [[18222, 7553], [18208.5, 7553], [18209, 7460], [18222.5, 7460]],
];
const SHAFTS: [P, number, number][] = [[[18080.5, 7486], 7, 9], [[18141.2, 7514], 7.6, 7], [[18206.8, 7466], 5, 7]];
/** The restaurant village: outlines under hipped green roofs, and how high their eaves are. */
const VILLAGE: [P[], number][] = [
  [[[18160.3, 7292.3], [18175.7, 7299.6], [18183, 7286.8], [18167, 7279.1]], 5], [[[18144.8, 7283.4], [18161.6, 7290.4], [18167.4, 7279.2], [18150.7, 7272.4]], 5], [[[18139.4, 7279], [18150.7, 7284], [18163, 7255.9], [18153.5, 7251.4]], 5],
  [[[18160.3, 7266.8], [18169.8, 7271.4], [18176.2, 7259.5], [18166.2, 7254]], 5.4], [[[18153, 7251], [18160.7, 7255], [18164.4, 7249.5], [18156.2, 7246.8]], 3.6],
  [[[18214.5, 7255], [18224.5, 7255], [18224.5, 7233], [18214.5, 7233]], 4.6], [[[18211.5, 7232.6], [18224, 7232.6], [18224, 7216], [18211.5, 7216]], 4.2],
  [[[18161.8, 7234], [18169.4, 7237.8], [18174.6, 7226], [18167.5, 7221.8]], 4.4], [[[18171, 7231], [18193.5, 7231.4], [18194, 7222], [18171, 7222]], 4.4], [[[18190.7, 7225.9], [18199.8, 7229.8], [18209, 7207.7], [18199, 7204]], 4.4],
  [[[18206.5, 7324], [18206.5, 7301], [18219.5, 7301], [18219.5, 7324]], 3.8],
];
/** The villas of the garden rooms: white, two floors, flat gravel roofs. */
const VILLAS: P[][] = [
  [[18039, 7414.5], [18059.5, 7433.6], [18066.4, 7427], [18047.7, 7407]], [[18066, 7439], [18078, 7440.5], [18080.5, 7430.5], [18069, 7428]], [[18079.5, 7441], [18085, 7441], [18087.7, 7427], [18082, 7427]],
  [[18087.5, 7429.5], [18098.6, 7431.4], [18100, 7428], [18109.5, 7430.5], [18112, 7426.8], [18120, 7428.6], [18123.6, 7420.5], [18115, 7417.7], [18112, 7421.8], [18101.4, 7421.8], [18100.5, 7423], [18089.5, 7420.5]],
  [[18054.5, 7400], [18060.5, 7405.5], [18072, 7404], [18076, 7396.5], [18095.5, 7376.4], [18088, 7368], [18068, 7386], [18062, 7391]],
  [[18087.7, 7368], [18099.5, 7378.6], [18108, 7370], [18096.5, 7359.5]], [[18107.5, 7371.5], [18119, 7368.5], [18115.5, 7352.5], [18104, 7355]], [[18120, 7368.6], [18135, 7376], [18142.7, 7362], [18127, 7353.6]],
];
const PALMS: P[] = [[18186.8, 7378.9], [18191, 7357.5], [18186.7, 7359], [18182, 7357.5], [18177.5, 7356], [18180, 7349], [18186.5, 7366], [18196, 7367], [18203, 7368], [18209, 7370.5], [18196.5, 7361], [18179, 7343], [18170, 7334], [18177, 7337.5], [18167, 7327], [18158, 7336], [18151.5, 7348], [18146, 7358], [18141.5, 7367], [18137, 7377], [18134, 7387], [18150, 7391], [18162.5, 7375], [18206, 7321], [18196, 7318], [18186, 7314], [18212, 7333], [18208, 7340]];
const PATH: P[] = [[18226, 7456], [18225, 7393], [18218.5, 7386], [18228, 7362], [18229.5, 7300], [18230, 7227], [18237, 7206], [18248, 7184]];
/** Where no tree stands: the pitches, each by its middle, its direction, length and width. */
const COURTS = [[18259.5, 7270.5, 0.45, -0.89, 40, 22], [18256.5, 7227.8, 0.44, -0.9, 40, 22], [18256.8, 7326, 0, 1, 56, 41], [18185.3, 7192.6, 0.46, -0.89, 36, 18], [18253, 7443.5, 1, 0, 28, 27]];
/** The edges of the two big pools, a little outside them, for the sunshades. */
const AROUND: P[][] = [MAIN, LOWER].map(p => { const q = offset(p, 0.4); return [...q, q[0]]; });

export const trendy: Resort = {
  name: "Trendy Lara", zone: ZONES.trendy,
  decks: [{ p: ccw([[18040, 7345], [18140, 7292], [18232, 7300], [18232, 7440], [18120, 7460], [18040, 7445]]) }],
  pools: [
    { p: MAIN, rim: 0.5 }, { p: LOWER, rim: 0.5 }, { p: HEATED, rim: 0.5 }, { p: VILLA_A, rim: 0.5 }, { p: VILLA_B, rim: 0.5 }, { p: KIDS, c: C.AZURE, rim: 1 }, { p: SPLASH, rim: 0.8 }, { p: POND, c: C.POND, rim: 0.6 },
  ],
  courts: [
    { kind: "football", at: [18256.8, 7326], u: [0, 1], l: 52, w: 37.5, round: C.PITCH, fence: 4 },
    { kind: "tennis", at: [18259.5, 7270.5], u: [0.45, -0.89], l: 36, w: 18, round: C.PITCH, inner: C.PITCH }, { kind: "tennis", at: [18256.5, 7227.8], u: [0.44, -0.9], l: 36, w: 18, round: C.PITCH, inner: C.PITCH },
    { kind: "basket", at: [18185.3, 7192.6], u: [0.46, -0.89], l: 34, w: 16, round: C.CLAY, fence: 3.4 }, { kind: "volley", at: [18253, 7443.5], u: [1, 0], l: 26, w: 25 },
  ],
  lots: [{ l: [[17968, 7481], [17978, 7491]], full: 0.6 }, { l: [[17981, 7481], [17995, 7497]], full: 0.8 }, { l: [[17984, 7502], [17994, 7511]], full: 0.7 }],
  edges: [
    { l: [[17964, 7472], [17950, 7480], [17941, 7500], [17940, 7563], [18060, 7566], [18226, 7568], [18275, 7566]], kind: "wall", h: 1.8, c: 0xe9e4da },
    { l: [[18275, 7566], [18275.5, 7460], [18276.5, 7300], [18277.5, 7092], [18246, 7082], [18219, 7163], [18206, 7168]], kind: "fence", h: 2.2 },
    { l: [[18189, 7172], [18160, 7226], [18120, 7299], [18087, 7351], [18047, 7394], [18010, 7428], [17979, 7452]], kind: "wall", h: 2, c: 0xeeeae0 }, { l: [[18188, 7178], [18158, 7232], [18119, 7303], [18086, 7355], [18048, 7398], [18012, 7431], [17982, 7455]], kind: "hedge", h: 2.6, w: 2.4 },
    { l: [[18222, 7200], [18222.5, 7300], [18222, 7350]], kind: "hedge", h: 1.3 }, { l: [[18233.5, 7210], [18233, 7300], [18232, 7356]], kind: "fence", h: 1.4 },
    { l: [[17993, 7486], [18012, 7505], [18028, 7507], [18036, 7503], [18036, 7495], [18012, 7472], [17996, 7469], [17986, 7471], [17993, 7486]], kind: "wall", h: 1, c: 0xf1eee6 },
  ],
  rows: [
    ...AROUND.map(l => ({ l, side: -1 as const, step: 3.3, c: ORANGE })), { l: [[18207, 7346], [18213, 7349], [18220, 7356], [18224, 7361]], side: -1, step: 3.2, c: ORANGE }, { l: [[18202, 7354], [18209, 7360], [18215, 7368]], side: 1, step: 3.2, c: ORANGE },
    { l: [[18109, 7338], [18118, 7344], [18123, 7346]], side: 1, step: 3, c: ORANGE }, { l: [[18134, 7334], [18142, 7321], [18143, 7316]], side: 1, step: 3, rows: 2, c: ORANGE }, { l: [[18147, 7297], [18160, 7302.5], [18163.5, 7308]], side: -1, step: 3, c: ORANGE },
    { l: [[18108, 7328], [18112, 7316], [18119, 7309]], side: -1, step: 3.2, c: ORANGE }, { l: [[18084, 7425.5], [18092, 7416], [18098, 7416]], step: 3.2, c: ORANGE }, { l: [[18117, 7385.5], [18126, 7385.5]], side: 1, step: 3, c: ORANGE },
  ],
  fields: [
    { p: ccw([[18178, 7364], [18190, 7370], [18205, 7372], [18212, 7371], [18206, 7361], [18196, 7353], [18188, 7342], [18182, 7331], [18174, 7324], [18168, 7336], [18175, 7348]]), u: [0.85, 0.53], dx: 3.4, dy: 4.2, c: ORANGE, full: 0.9 },
    { p: ccw([[18150, 7396], [18156, 7389], [18172, 7387], [18186, 7392], [18178, 7401], [18158, 7403]]), u: [1, 0], dx: 3.4, dy: 4, c: ORANGE, full: 0.8 },
    { p: ccw([[18252, 7362], [18270, 7362], [18270, 7390], [18252, 7390]]), u: [1, 0], dx: 5.5, dy: 7, kind: "bare", full: 0.6 },
  ],
  lamps: [PATH, [[17970, 7466], [17990, 7488], [18006, 7503], [18040, 7512]], [[18062, 7448], [18045, 7440], [18038, 7420], [18050, 7398], [18080, 7362], [18100, 7340], [18104, 7316], [18125, 7290]], [[18213, 7440], [18217, 7390], [18214, 7345], [18222, 7310], [18212, 7294]]],
  palmRows: [[[18134, 7388], [18137, 7396], [18133, 7404]], [[18160, 7338], [18143, 7370]], [[18200, 7310], [18178, 7306]], [[18213, 7444], [18188, 7444], [18172, 7446]]],
  palms: [...PALMS, [18078, 7417.7], [18074, 7409.5], [18090, 7398], [18163, 7375.6], [18184, 7295], [18196, 7296], [18212, 7250], [18212, 7204]],
  tree: (x, y, r, k) => (COURTS.some(([cx, cy, ux, uy, l, w]) => Math.abs((x - cx) * ux + (y - cy) * uy) < l / 2 && Math.abs((y - cy) * ux - (x - cx) * uy) < w / 2) || (x > 18240 && x < 18272 && y > 7360 && y < 7402 && k < 0.85) || (x > 18238 && x < 18272 && y < 7140 && k < 0.6) ? null : x > 18134 && x < 18214 && y > 7312 && y < 7442 ? (y > 7404 && x < 18185 ? "pine" : r < 2.4 ? "palm" : "pine") : x > 18221 && x < 18236 && y < 7356 ? "leaf" : x > 18230 && y < 7146 ? "leaf" : y > 7425 || k < 0.45 ? "pine" : k < 0.55 ? "palm" : "leaf"),

  ground({ paint, way, ring }) {
    paint(ccw([[18189, 7160], [18217, 7165], [18244, 7082], [18279, 7092], [18276, 7568], [17940, 7566], [17946, 7480], [17964, 7471], [18087, 7349]]), C.LAWN);
    // ---- the entrance: the drive up from the gate, under the hall's colonnade and back round the planted island; the car park
    paint(ccw([[17960, 7479], [17975, 7477], [18000, 7503], [17999, 7513], [17980, 7513], [17959, 7490]]), C.KORDON);
    way([[17948, 7462], [17962, 7466], [17974, 7469], [17983, 7477], [17993, 7489], [18005, 7502], [18015, 7509.5], [18030, 7510.5], [18041, 7508], [18045, 7501], [18041, 7490], [18030, 7481], [18016, 7471], [18000, 7466], [17986, 7466], [17974, 7469]], 6.4, C.PAVERS);
    paint(ccw([[17990, 7473], [17997, 7470], [18012, 7473], [18033, 7495], [18033, 7504], [18028, 7505], [18013, 7503], [17993, 7483]]), C.LAWN);
    way([[17940, 7564], [18100, 7564], [18225, 7563]], 4.6, C.TARMAC); paint(ccw([[17946, 7505], [17960, 7512], [17962, 7524], [17946, 7528]]), C.CONCRETE);
    paint(ccw([[18019, 7524], [18062, 7524], [18062, 7561], [18019, 7561]]), C.PLAZA); paint(rect([18047.5, 7546], [1, 0], 16, 16), C.SLATE); paint(rect([18027, 7546], [1, 0], 9, 10), C.LAWN);
    paint(ccw([[18097, 7488], [18196, 7486], [18197, 7560], [18097, 7561]]), C.PLAZA); paint(ccw([[18159, 7540], [18178, 7540], [18178, 7560], [18159, 7560]]), C.BRICKS);
    // ---- the grove between the drive and the villas, the walks among the villas
    way([[18062, 7447], [18045, 7440], [18037, 7420], [18050, 7398], [18080, 7362], [18100, 7340], [18103, 7318], [18122, 7292], [18137, 7268], [18150, 7244], [18170, 7206]], 3, C.KORDON);
    way([[18010, 7462], [18030, 7456], [18048, 7458], [18062, 7447], [18084, 7446], [18106, 7450], [18120, 7446], [18134, 7438]], 2.4, C.KORDON);
    way([[18103, 7440], [18128, 7422], [18133, 7404], [18134, 7388], [18142, 7372], [18158, 7340], [18167, 7314], [18172, 7306]], 3, C.KORDON);
    for (const p of VILLAS) paint(ccw(offset(ccw(p), 1.6)), C.KORDON);
    paint(ccw([[18060, 7424], [18068, 7429], [18086, 7426], [18100, 7421], [18100, 7413], [18086, 7421], [18070, 7422]]), C.BOARDS); paint(ccw([[18092, 7397], [18106, 7402], [18106, 7390], [18100, 7394]]), C.BOARDS);
    // ---- the round chequered square where towels are handed out, the steps up to the blocks
    const plaza: P = [18141, 7433]; paint(arc(plaza, 8.6, 0, 350, 28), C.KORDON); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if ((i + j) % 2 === 0 && i * i + j * j < 17) paint(rect([plaza[0] + i * 1.7, plaza[1] + j * 1.7], [1, 0], 1.7, 1.7), C.SLATE);
    paint(ccw([[18160, 7444], [18196, 7444], [18197, 7459], [18162, 7459]]), C.KORDON); way([[18212, 7452], [18213, 7420], [18216, 7390], [18213, 7345], [18222, 7312], [18213, 7296], [18196, 7296]], 3, C.KORDON);
    // ---- the terraces round the pools, in pale paving with a dark coping
    paint(ccw([[18133, 7396], [18137, 7404], [18150, 7405], [18162, 7404], [18178, 7402], [18184, 7412], [18181, 7422], [18184, 7436], [18196, 7440], [18212, 7440], [18217, 7428], [18212, 7417], [18216, 7402], [18211, 7390], [18212, 7378], [18222, 7370], [18226, 7361], [18219, 7350], [18208, 7343], [18209, 7322], [18200, 7317], [18186, 7316], [18178, 7308], [18166, 7316], [18168, 7326], [18162, 7336], [18151, 7352], [18140, 7374], [18135, 7386]]), C.KORDON);
    for (const p of [MAIN, LOWER, HEATED, VILLA_A, VILLA_B]) ring(p, 1.8, C.PAVERS);
    way([[18196, 7354], [18203, 7346]], 4, C.WOOD); way([[18208, 7373], [18218, 7366]], 3, C.KORDON);
    paint(curve([[18168, 7412], [18177, 7416], [18180, 7410], [18175, 7405]], 4), C.PAVE);
    // ---- the aquapark's yard
    paint(ccw([[18105, 7340], [18118, 7348], [18127, 7347], [18150, 7332], [18163, 7316], [18168, 7304], [18158, 7296], [18142, 7286], [18132, 7282], [18122, 7290], [18106, 7316]]), C.PLAZA);
    paint(ccw([[18148, 7332], [18158, 7326], [18152, 7319], [18143, 7325]]), C.DECK);
    // ---- the village: dark setts, the board deck before the stage, lawn along its back
    paint(ccw([[18138, 7280], [18158, 7296], [18178, 7303], [18197, 7308], [18208, 7298], [18226, 7294], [18227, 7214], [18212, 7204], [18198, 7200], [18186, 7218], [18166, 7218], [18150, 7248], [18137, 7272]]), C.SETTS);
    paint(ccw([[18175, 7248], [18196, 7248], [18197, 7258], [18188, 7259], [18186, 7268], [18177, 7258]]), C.SLATE); paint(ccw([[18209, 7214], [18203, 7208], [18208, 7204], [18222, 7202], [18222, 7214]]), C.LAWN);
    // ---- the side of the river: the service path, the way to the boats that cross to the beach, sports ground and south garden
    way(PATH, 3.6, C.CONCRETE); way([[18224, 7457], [18250, 7461], [18279, 7462]], 3, C.CONCRETE); way([[18229, 7357], [18240, 7356], [18276, 7355]], 2.4, C.KORDON);
    paint(ccw([[18236, 7358], [18272, 7356], [18272, 7416], [18237, 7418]]), C.LAWN);
    paint(ccw([[18233, 7196], [18238, 7150], [18246, 7092], [18275, 7097], [18274, 7204], [18244, 7206]]), C.LAWN); paint(ccw([[18190, 7170], [18224, 7173], [18230, 7188], [18196, 7183]]), C.DUNE);
    way([[18196, 7176], [18218, 7177], [18232, 7192], [18237, 7206]], 3, C.CONCRETE);
    // ---- the garden beside the eastern block, its winding walks
    way([[18229, 7458], [18240, 7476], [18258, 7482], [18266, 7496], [18262, 7516], [18268, 7532], [18262, 7548], [18250, 7560]], 3, C.KORDON); way([[18240, 7476], [18236, 7492], [18246, 7508], [18246, 7522], [18258, 7532], [18262, 7548]], 2.2, C.KORDON);
    way([[18226, 7458], [18227, 7555], [18228, 7563]], 3.4, C.CONCRETE);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, board, dome, heightAt, slide, coil, footbridge, fountain, flags, playground, crowd, plain, add, person, car, coach, lounger, shade, plant, on } = s;
    const g = heightAt(18140, 7505), lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], eave = g + 23.5, RISE = 5.2;
    // ---- the three blocks: seven floors, each wing under a quarter of a vault that climbs to the middle, glass in the gables
    for (const [i, [on_, rn, rs, os]] of WINGS.entries()) {
      const p = ccw([on_, rn, rs, os]);
      prism(p, g - 2, eave, { wall: Wall.RIBBON, wc: FRAME, rc: 0xd9d5cc, floor: 3.3 });
      for (let k = 0; k < 5; k++) {
        const t0 = k / 5, t1 = (k + 1) / 5, h0 = eave + 0.5 + RISE * Math.sin(t0 * Math.PI / 2), h1 = eave + 0.5 + RISE * Math.sin(t1 * Math.PI / 2);
        const a = lerp(on_, rn, t0), b = lerp(os, rs, t0), d = lerp(on_, rn, t1), c = lerp(os, rs, t1), det = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
        const px = (-(b[1] - a[1]) * (h1 - h0)) / det, py = ((b[0] - a[0]) * (h1 - h0)) / det;
        prism(ccw([a, b, c, d]), eave, h1, { wall: Wall.GLASS, wc: 0xbfcdd2, rc: DARK, roof: Roof.SEAM, plane: [px, py, h0 - px * a[0] - py * a[1]] });
        rod([b[0], b[1]], h0 + 0.1, [c[0], c[1]], h1 + 0.1, 0.34, FRAME);
      }
      const u = unit(on_, os);
      for (let k = 2; k < Math.hypot(os[0] - on_[0], os[1] - on_[1]) - 2; k += 4.2) { const q = lerp(lerp(on_, rn, 0.16), lerp(os, rs, 0.16), k / Math.hypot(os[0] - on_[0], os[1] - on_[1])); box(q[0], q[1], u, 1.6, 1.4, eave + 1, eave + 2.4, plain(WHITE, 0xe9ecec)); }   // the little dormers in a row
      // the tiles of orange and brick on the long faces, in their white frames
      if (i === 0 || i === 3) { const e = i === 0 ? u : unit(os, on_), n: P = [e[1], -e[0]], a = i === 0 ? on_ : os, l = Math.hypot(os[0] - on_[0], os[1] - on_[1]); for (let f = 0; f < 5; f++) for (let k = 0; k < 9; k++) { const t = l * 0.22 + k * l * 0.066 + (f % 2) * 1.2; box(a[0] + e[0] * t + n[0] * 0.3, a[1] + e[1] * t + n[1] * 0.3, e, 2.8, 0.5, g + 7 + f * 3.3, g + 9.6 + f * 3.3, plain([0xd9642c, 0xb9462a, 0xe88a3a][(f + k) % 3])); } }
      // the south gable: white frame, a balcony slab at every floor
      for (let f = 1; f < 8; f++) { const a = lerp(os, rs, 0.06), b = lerp(os, rs, 0.94), v = unit(a, b); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.5, v, Math.hypot(b[0] - a[0], b[1] - a[1]), 1, g + f * 3.3 - 0.15, g + f * 3.3 + 0.15, plain(WHITE)); }
      for (const t of [0.04, 0.5, 0.96]) { const q = lerp(os, rs, t); box(q[0], q[1] - 0.6, [1, 0], 0.8, 1.2, g, g + 24, plain(WHITE)); }
    }
    // the cores between the wings, their machines, the grey shafts that split the gables
    for (const q of [[[18076, 7486], [18084, 7486], [18084, 7558], [18076, 7558]], [[18137.5, 7514], [18146, 7514], [18146, 7557], [18137.5, 7557]], [[18204.5, 7466], [18209, 7466], [18209, 7531], [18204.5, 7531]]] as P[][]) { prism(ccw(q), g - 2, eave + 1, { wall: Wall.RIBBON, wc: 0xcfd3d4, rc: 0xbdb9b0, floor: 3.3 }); plant(q, eave + 1, 6, Math.round(q[0][0])); }
    for (const [q, w, d] of SHAFTS) { const z = eave + RISE + 2.4; box(q[0], q[1] + d / 2 - 2.6, [1, 0], w * 0.62, d, g - 1, z, plain(0x868d92, 0x6b7175)); box(q[0], q[1] - 2.7, [1, 0], 1.3, 0.3, g + 4, z - 1.2, plain(0x3c4a55)); }
    for (const [x, y] of [[18081, 7553], [18142, 7552]] as P[]) { box(x, y, [1, 0], 8, 9, eave, eave + 4.4, plain(0xd9d5cc, 0xbdb9b0)); for (const [a, b] of [[-2, 1], [2, -2], [0, 3]]) turn(x + a, y + b, [[eave + 4.4, 1.2], [eave + 5.4, 1.2]], 0xc3cacd); }
    // ---- the low houses between the blocks: two floors, flat roofs with light wells, white pergolas over the terraces
    for (const [p, h] of [[[[18096, 7500], [18126, 7500], [18126, 7540], [18096, 7540]], 7.4], [[[18099, 7540], [18126, 7540], [18126, 7559], [18099, 7559]], 4.2], [[[18157, 7500], [18197, 7500], [18197, 7516], [18157, 7516]], 7.4], [[[18162, 7516], [18197, 7516], [18197, 7551], [18178, 7551], [18178, 7540], [18162, 7540]], 7], [[[18222, 7540], [18228, 7540], [18228, 7561], [18208, 7561], [18208, 7553], [18222, 7553]], 4]] as [P[], number][]) block(ccw(p), h, WHITE, 0xbab6ae, { wall: Wall.GLASS });
    for (const [x, y, w, h] of [[18173, 7532, 7, 9], [18190, 7537, 8, 11], [18190, 7510, 8, 9]]) box(x, y, [1, 0], w, h, g + 7.2, g + 7.6, plain(0x56646e, 0x46525a));
    for (const [x, y] of [[18108, 7508], [18116, 7525], [18180, 7509], [18168, 7525]] as P[]) plant(rect([x, y], [1, 0], 9, 9), g + 7.8, 3, Math.round(x + y));
    for (const [x, y, w, h] of [[18105, 7497, 10, 7], [18119, 7497, 10, 7], [18145, 7496, 9, 15], [18165, 7495, 9, 8], [18176, 7495, 9, 8], [18189, 7494, 12, 8]]) { canopy(rect([x, y], [1, 0], w, h), 4, 0x9aa09a, { roof: Roof.PANEL }, WHITE); for (let k = 0; k < 3; k++) table([x - w / 3 + (k * w) / 3, y - 1], 0xf8f6f0, k); }
    for (const [x, y] of [[18132, 7492], [18155, 7488], [18170, 7486], [18186, 7483]] as P[]) shade([x, y], [0, -1], "square", 0xf8f6f0, Math.round(x));
    // ---- the hall of congresses: a tall white box under panels, the long porch before it with panels on its roof
    { const hall = ccw([[17951, 7524], [18019, 7524], [18019, 7560], [17951, 7560]]), z = block(hall, 13, 0xebe8e0, 0xc9c5bc, { wall: Wall.SLOTS }); prism(offset(hall, 0.5), z + 12.6, z + 13.4, plain(0x56705c, 0xa9aca6, { airy: true }));
      prism(ccw([[17965, 7525], [18018, 7525], [18018, 7559], [17965, 7559]]), z + 13.4, z + 13.6, { roof: Roof.SOLAR, rc: 0x8d949a, wc: 0x5a636e }); prism(ccw([[17952, 7525], [17964, 7525], [17964, 7534], [17952, 7534]]), z + 13.4, z + 13.6, { roof: Roof.SOLAR, rc: 0x8d949a, wc: 0x5a636e }); plant([[17952, 7535], [17964, 7535], [17964, 7558], [17952, 7558]], z + 13.4, 12, 71);
      const porch = ccw([[17964, 7514], [18060, 7514], [18060, 7524], [17964, 7524]]), y = block(porch, 7, WHITE, 0xd9d4ca, { wall: Wall.PIERS }); prism(ccw([[17965, 7515.5], [18044, 7515.5], [18044, 7523], [17965, 7523]]), y + 7.8, y + 8, { roof: Roof.SOLAR, rc: 0x9a9f9c, wc: 0x5a636e });
      for (let x = 17968; x <= 18042; x += 6.2) rod([x, 7511.5], y, [x, 7511.5], y + 4.2, 0.3, WHITE); prism(ccw([[17965, 7511], [18044, 7511], [18044, 7514], [17965, 7514]]), y + 4.2, y + 4.8, plain(WHITE, 0xf4f1ea, { airy: true })); board(18004, 7510.8, y + 4.9, "TRENDY LARA", 2, 0xc8372d, WHITE); }
    for (const [x, y] of [[18018, 7511.5], [18032, 7510.5]]) coach(x, y, [1, 0], 3, 0xf4f5f3);
    car(17994, 7469, [1, -0.2], 4101); car(18041, 7495, [0.2, -1], 4102);
    // the gate: a white portal under a green brim over the drive, the guards' house, the red awning of the car park
    { const z = heightAt(17972, 7468), u = unit([17964, 7474], [17980, 7460]); for (const e of [-7, 0.5, 7]) box(17972 + u[0] * e, 7468 + u[1] * e, u, 1, 2.6, z, z + 5.6, plain(WHITE)); box(17972, 7468, u, 17, 4.6, z + 5.6, z + 6.4, plain(WHITE, 0x4f6a56)); box(17972, 7468, u, 17.6, 5, z + 6.4, z + 6.7, plain(0x4f6a56, 0x5d7a64)); board(17972, 7465, z + 6.8, "TRENDY", 1.4, 0xc8372d, WHITE);
      block(rect([17975.5, 7458], u, 6, 4.4), 3.2, 0xe9e4da, GREEN, { roof: Roof.HIP, slope: 0.4 }); canopy(rect([17976, 7495], [0.7, 0.7], 26, 3.4), 3, 0xb5433a, { roof: Roof.PANEL }); }
    flags([[17990, 7466], [17997, 7465]], 3);
    // ---- the indoor pool and spa under the western block: rounded to the south, a square of panels on its roof
    { const spa = ccw([[18083.5, 7477], [18083.5, 7446], [18087, 7441], [18093, 7439], [18100, 7440.5], [18104, 7445], [18104, 7477]]), z = block(spa, 6, WHITE, 0x8c8a86, { wall: Wall.CURTAIN }); prism(rect([18091, 7460], [1, 0], 11, 10), z + 6.2, z + 6.4, { roof: Roof.SOLAR, rc: 0x9a9f9c, wc: 0x5a636e }); }
    // ---- the villas on their pool: white, two floors, gravel roofs, wooden sunshades over the balconies
    for (const [i, p] of VILLAS.entries()) {
      const q = ccw(p), z = block(q, 6.6, 0xf6f4ee, 0xd5cfc3, { wall: Wall.CUBES, floor: 3.2 });
      for (let e = 0; e < q.length; e++) { const a = q[e], b = q[(e + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (b[0] - a[0] < 3 || l < 7) continue; const v = unit(a, b), n: P = [v[1], -v[0]]; for (let t = 2.8; t < l - 2; t += 5.2) { const w: P = [a[0] + v[0] * t + n[0] * 0.8, a[1] + v[1] * t + n[1] * 0.8]; box(w[0], w[1], v, 3.4, 1.6, z + 6.1, z + 6.3, plain(0x8a5f3e, 0x9a7050, { airy: true })); box(w[0], w[1], v, 3.6, 1.6, z + 3.1, z + 3.3, plain(0xf4f1ea)); box(w[0] + n[0] * 0.7, w[1] + n[1] * 0.7, v, 3.6, 0.1, z + 3.3, z + 4.1, plain(0x8a5f3e, 0x8a5f3e, { airy: true })); } }
      if (i < 7) box(...(q.reduce((m, w) => [m[0] + w[0] / q.length, m[1] + w[1] / q.length], [0, 0]) as P), [0.8, 0.6], 2.2, 1.4, z + 6.6, z + 7.2, plain(0xd9dcdb));
    }
    // the villa bar by the water: a white roof with a green glass lean-to, loungers before it
    { const p = ccw([[18116, 7395.5], [18123.6, 7395.5], [18126, 7385.5], [18116, 7385.5]]), z = block(p, 3.4, WHITE, WHITE, { wall: Wall.GLASS }); prism(ccw([[18116, 7395.5], [18123.6, 7395.5], [18123.6, 7405], [18117, 7405]]), z + 3.2, z + 3.6, plain(WHITE, 0x7fa38c)); for (const x of [18117.5, 18122.5]) rod([x, 7404], z, [x, 7404], z + 3.2, 0.14, WHITE); }
    footbridge([18092, 7398.5], [18100, 7391.5], 2.4, 0.9, 0xf1efe9);
    for (const [x, y, r] of [[18078, 7417.7, 2.3], [18074, 7409.5, 2]]) turn(x, y, [[heightAt(x, y), r + 0.4], [heightAt(x, y) + 0.45, r]], 0xd9cdb8);
    // ---- the big pools: the crossing bridge with its square stage, the planters, the pool bar under its green roof among the pines
    { const z = heightAt(18186, 7380); box(18186.3, 7380.3, [0.55, -0.83], 8, 7.4, z - 0.4, z + 0.45, plain(0x8f8780, 0xd8c6b4)); for (const [a, b] of [[[18182, 7388], [18184.4, 7383.5]], [[18188.4, 7377], [18191.6, 7372]]] as P[][]) { const v = unit(a, b); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, v, Math.hypot(b[0] - a[0], b[1] - a[1]) + 1, 3, z - 0.4, z + 0.4, plain(0x8f8780, 0xcbb9a8)); } }
    for (const [x, y] of PALMS) if (on([x, y])) turn(x, y, [[heightAt(x, y), 1.3], [heightAt(x, y) + 0.45, 1.3]], 0xf1eee6);
    turn(18163, 7375.6, [[heightAt(18163, 7375), 3.4], [heightAt(18163, 7375) + 0.6, 3.1]], 0xb5654a); turn(18163, 7375.6, [[heightAt(18163, 7375) + 0.6, 2.6], [heightAt(18163, 7375) + 1.4, 1.2]], 0x4f7a3a);
    { const p = ccw([[18165.5, 7398.5], [18178, 7404.5], [18183.5, 7396], [18171, 7389]]), z = heightAt(18174, 7397); prism(offset(p, -1.6), z - 0.5, z + 3, { wall: Wall.GLASS, wc: 0x4a4038, rc: 0x4a4038 }); canopy(p, 3.6, 0x3f5e48, { roof: Roof.HIP, slope: 0.28 }, 0x6d5a48); board(18174, 7390.5, z + 3, "POOL BAR", 0.8, 0xf4f0e4, 0x3a342e); }
    canopy(rect([18150.5, 7404], [0.9, -0.45], 6, 5.4), 3, 0xf1e8d8, { roof: Roof.TENT, slope: 0.45 });
    { const q: P = [18169, 7409], z = heightAt(...q); turn(...q, [[z, 3.6], [z + 0.6, 3.6]], 0xe9e4da); for (let k = 0; k < 8; k++) rod([q[0] + Math.cos(k * 0.785) * 3.2, q[1] + Math.sin(k * 0.785) * 3.2], z, [q[0] + Math.cos(k * 0.785) * 3.2, q[1] + Math.sin(k * 0.785) * 3.2], z + 3.2, 0.14, WHITE); turn(...q, [[z + 3.2, 4], [z + 3.6, 3.6], [z + 5.2, 0.3]], WHITE); }
    for (const [x, y] of [[18152, 7397], [18158, 7393], [18164, 7397], [18157, 7401], [18150, 7392]] as P[]) table([x, y], 0xd9a066, x);
    // the pool towel hut and the white tent at the head of the western arm
    block(rect([18145, 7434.5], [0.8, 0.6], 6, 4), 3, 0xe9e4da, GREEN, { roof: Roof.HIP, slope: 0.4 });
    canopy(rect([18152, 7404], [1, 0.3], 0.5, 0.5), 3, 0xf1e8d8); canopy(rect([18216, 7372], [0.8, 0.6], 5, 5), 2.8, WHITE, { roof: Roof.TENT, slope: 0.5 });
    // ---- the cupcake house of the children's water park: white arched walls, a crowd of iced domes
    { const p = ccw([[18125, 7347], [18142.5, 7358.5], [18155.5, 7338], [18143, 7332], [18138, 7335], [18128, 7337.5]]), z = block(p, 5, 0xf6f1e8, 0xece4d6, { wall: Wall.ARCHES, floor: 4.6 }); prism(offset(p, 0.4), z + 5, z + 5.6, plain(0xf2d9d9, 0xf1ebe0, { airy: true }));
      for (const [x, y, r, c] of [[18131.5, 7346.5, 3, 0xf2c7cf], [18137, 7352, 2.6, 0xf4ead0], [18143, 7353.5, 2.7, 0xbfe0d6], [18148, 7346, 3.3, 0xf0d9a8], [18140, 7343.5, 3.6, 0xf4ead0], [18132.5, 7340.5, 2, 0xd9c8e6], [18151.5, 7339.5, 2, 0xf2c7cf], [18145, 7337, 1.6, 0xbfe0d6]]) { dome(x, y, z + 5.4, r, c, Tex.PLAIN); turn(x, y, [[z + 5.6, r * 1.16], [z + 6.2, r * 1.16]], 0xf8f4ea); turn(x, y, [[z + 5.4 + r * 1.3, 0.5], [z + 5.9 + r * 1.3, 0.55], [z + 6.4 + r * 1.3, 0.1]], 0xd9556a); }
      board(18139, 7332.5, z + 3.4, "TRENDY", 0.8, 0xd23b6e, 0xfdf6ee); }
    // ---- the little ones' water fort: coloured decks, the tipping bucket, orange umbrella, mushroom shower, yellow and green flumes
    { const z = heightAt(18124, 7327);
      for (const [x, y, h, c, r] of [[18122, 7326, 3.2, 0x2f7fc4, 0xf08a2c], [18128, 7323, 2.6, 0xd9482f, 0x3f9a4f], [18119, 7333, 2.4, 0x7a4fa8, 0xd9482f]]) { box(x, y, [0.8, 0.6], 4, 4, z + h - 0.35, z + h, plain(c, 0x8fc0dc)); for (const [a, b] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) rod([x + a, y + b], z, [x + a, y + b], z + h + 2.4, 0.16, c); turn(x, y, [[z + h + 2.3, 2.7], [z + h + 2.6, 2.4], [z + h + 3.6, 0.2]], r); }
      for (const [a, b] of [[[18122, 7326], [18128, 7323]], [[18122, 7326], [18119, 7333]]] as P[][]) rod(a, z + 2.6, b, z + 2.4, 0.5, 0xf0c33c);
      for (const a of [-1.2, 1.2]) rod([18122 + a, 7330], z, [18122 + a, 7330], z + 8.6, 0.18, 0x2f6fae); rod([18120.8, 7330], z + 8.6, [18123.2, 7330], z + 8.6, 0.16, 0x2f6fae); turn(18122, 7330, [[z + 6.6, 0.7], [z + 8.2, 1.3], [z + 8.4, 1.1]], 0xf4f4f0);
      turn(18116.5, 7326.5, [[z, 0.2], [z + 2.4, 0.2]], 0xe9e4da); turn(18116.5, 7326.5, [[z + 2.4, 1.8], [z + 2.8, 1.5], [z + 3.3, 0.2]], 0xf8f4f0);
      slide([[18128, 7323, 2.6], [18132, 7327, 1.8], [18133, 7331, 1.2], [18129.5, 7333.5, 0.5]], 0xf2c230, 1.6);
      slide([[18122, 7326, 3.2], ...coil([18124, 7335], 3, 270, 1.3, 2.8, 0.5)], 0x6fbf6a, 1.1, true);
      slide([[18128, 7322, 2.6], [18127, 7317, 1.2], [18124, 7315.5, 0.4]], 0xd9482f, 1.3); slide([[18120, 7332, 2.4], [18115.5, 7334, 1], [18114, 7331, 0.3]], 0x2f8fc0, 1.2);
      for (const [x, y] of [[18114, 7321], [18134, 7320]] as P[]) fountain([x, y], 1.4); }
    canopy(rect([18153, 7326.5], [0.85, -0.53], 8, 6), 3, 0xe9d9b8, {}, 0x3f8a5a); box(18153, 7326.5, [0.85, -0.53], 6, 4, heightAt(18153, 7326), heightAt(18153, 7326) + 0.5, plain(0x2f5f9e, 0x34444f));
    // ---- the great slides: a steel stair tower, the striped racer and the pink boomerang, the red and white bowl, coloured pipes
    { const z = heightAt(18132, 7300), STEEL = 0xb9bec1;
      for (const [x, y] of [[18125.5, 7299], [18131, 7296], [18134, 7303], [18128.5, 7306]] as P[]) rod([x, y], z, [x, y], z + 11.6, 0.24, STEEL);
      for (const h of [4, 7.6, 10.8]) { box(18129.8, 7301, [0.86, 0.5], 8, 8, z + h, z + h + 0.3, plain(0x9aa0a4, 0xd5cdbb, { airy: true })); box(18129.8, 7297, [0.86, 0.5], 8, 0.15, z + h + 0.3, z + h + 1.3, plain(STEEL, STEEL, { airy: true })); }
      canopy(rect([18129.8, 7301], [0.86, 0.5], 8, 7), 13.2, 0xd9b888, {}, STEEL);
      const segments = (p: [number, number, number][], colours: number[], w: number, tube: boolean) => { const l = s.bend(p, 8); for (let k = 0; k * 4 < l.length - 1; k++) slide(l.slice(k * 4, k * 4 + 5), colours[k % colours.length], w, tube); };
      for (let e = 0; e < 3; e++) segments([[18130 + e * 1.1, 7306 - e * 1.9, 9], [18137 + e * 1.1, 7309.5 - e * 1.9, 6], [18142 + e, 7310.5 - e * 1.9, 2.4], [18147 + e, 7312 - e * 2.2, 0.4]], [0xf4f4f0, 0x26282c], 1.5, false);
      segments([[18128, 7307.5, 11], [18134, 7311.5, 5], [18140, 7314.5, 1.4], [18146, 7317.5, 1.6], [18151, 7320, 6.4]], [0xd9357a, 0xf4f4f0, 0x2f56b8, 0xf4f4f0], 4, false);
      slide([[18132, 7298, 8], [18138, 7301, 4], [18142, 7303, 1.6], [18146.5, 7304.5, 0.4]], 0xf2c230, 1.5);
      slide([[18127, 7297, 7.6], [18131, 7289, 5.5], [18141, 7286, 3], [18150, 7289, 1.4], [18156, 7297, 1], [18157, 7303, 0.3]], 0x2f56b8, 1.4);
      segments([[18132, 7300, 11], [18142, 7301, 9], ...coil([18148.5, 7295.5], 3.6, 90, -1, 7, 4.6)], [0xc8302a, 0xf4f4f0], 1.7, true);
      if (on([18148.5, 7295.5])) { add({ k: "lathe", x: 18148.5, y: 7295.5, prof: [[z + 2.8, 0.8], [z + 3.4, 3.2], [z + 4.8, 4.3], [z + 5.2, 4.3], [z + 5.4, 0.4]], tex: Tex.PLAIN, c: 0xf4f4f0, gores: [0xc8302a, 0xf4f4f0], seed: 7 }); turn(18148.5, 7295.5, [[z, 0.3], [z + 2.8, 0.3]], STEEL); }
      segments([[18148.5, 7293, 3], [18143, 7289, 2.2], [18139, 7297, 1.4], [18146, 7301, 0.4]], [0xc8302a, 0xf4f4f0], 1.5, true);
      segments([[18127, 7303, 10.8], ...coil([18139, 7292], 5, 140, 1.5, 9, 2), [18141, 7300, 0.8]], [0x3f9a4f, 0x8a3f9a, 0x2f56b8, 0xd9357a], 1.5, true);
      board(18137, 7309.5, z + 8.6, "TRENDY", 1.3, 0xc8372d, 0xfdfbf6); }
    // ---- the village of restaurants: white walls, hipped roofs of dark green tin, open porches with tables
    for (const [p, h] of VILLAGE) block(ccw(p), h, 0xefe8da, GREEN, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.46, floor: h - 0.6 });
    { const p = ccw([[18200.5, 7289], [18221.5, 7289], [18221.5, 7265], [18200.5, 7265]]), z = block(p, 5, 0xefe8da, GREEN, { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.48, floor: 4.4 }); block(rect([18211, 7278], [1, 0], 8, 8), 10, 0x8a5f42, GREEN, { roof: Roof.HIP, slope: 0.6, wall: Wall.GLASS });
      canopy(ccw([[18196.5, 7289], [18200.5, 7289], [18200.5, 7260], [18196.5, 7260]]), 4, GREEN, { roof: Roof.PLAIN }, 0x6d5a48); canopy(ccw([[18200.5, 7265], [18222, 7265], [18222, 7260], [18200.5, 7260]]), 4, GREEN, { roof: Roof.METAL }, 0x6d5a48); for (const x of [18203, 18208, 18213, 18218]) table([x, 7258], 0xf8f6f0, x); box(18224, 7277, [0, 1], 16, 2.6, z, z + 3.2, { wall: Wall.PLAIN, wc: 0xd9d2c2, rc: GREEN }); }
    for (const [x, y] of [[18199, 7262], [18199, 7268], [18199, 7274], [18199, 7280], [18199, 7286]] as P[]) table([x, y], 0xf8f6f0, 1.57);
    // the amphitheatre's white steps, the stage under its green roof on the water, red chairs before it and white ones along the porch
    for (let k = 0; k < 4; k++) { const x = 18189 + k * 1.7; box(x, 7268, [0, 1], 24 - k, 0.6, heightAt(x, 7268) - 0.3, heightAt(x, 7268) + 0.3 + k * 0.32, plain(0xd9d5cc, 0xefece4)); }
    { const q: P = [18180.6, 7268], z = heightAt(...q), u: P = [0.89, 0.46]; box(...q, u, 10, 9, z - 0.3, z + 1, plain(0x4a4038, 0x3f4a56)); for (const [a, b] of [[-4.6, -4], [4.6, -4], [4.6, 4], [-4.6, 4]]) rod([q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b], z, [q[0] + u[0] * a - u[1] * b, q[1] + u[1] * a + u[0] * b], z + 6, 0.2, 0x34343a); prism(rect(q, u, 11.4, 10), z + 6, z + 6.6, { roof: Roof.HIP, slope: 0.18, wc: 0x6d8a70, rc: 0x6a8a6c }); box(q[0] - u[1] * 4.2, q[1] + u[0] * 4.2, u, 9.4, 0.4, z + 1, z + 5.8, plain(0x34343a)); }
    for (let r = 0; r < 5; r++) for (let k = 0; k < 11; k++) { const q: P = [18178.5 + k * 1.15 + r * 0.7, 7256 - r * 1.8 + k * 0.1]; box(q[0], q[1], [1, 0], 0.65, 0.65, heightAt(...q), heightAt(...q) + 0.8, plain(0x8a2f2a, 0xb9433a)); if (hash(r, k, 4103) < 0.12) person(q[0], q[1], 4200 + r * 11 + k); }
    for (const [x, y] of [[18196, 7258], [18196, 7251], [18201, 7255.5], [18206, 7256], [18210, 7254], [18209, 7246], [18209, 7240]] as P[]) table([x, y], 0xf8f6f0, x + y, 0xf4f1ea);
    // the red pergolas, the small red kiosk, the white one behind the south wing
    for (const [p, h] of [[[[18180.5, 7244.5], [18180.5, 7236], [18195, 7236], [18195, 7244.5]], 3.6], [[[18195.5, 7305.5], [18195.5, 7298.5], [18204.5, 7298.5], [18204.5, 7305.5]], 3.4]] as [P[], number][]) { canopy(ccw(p), h, 0xc2463c, { roof: Roof.PANEL }, 0x6d3a32); slats(ccw(offset(ccw(p), 0.6)), h + 0.5, 0xa8382f, 2.2); for (let k = 0; k < 3; k++) table([p[0][0] + 2.5 + k * 3.4, (p[0][1] + p[1][1]) / 2], 0xf8f6f0, k); }
    block(rect([18163, 7242], [0.8, -0.55], 5.4, 4), 3, 0x8a5f42, 0xc2463c, { roof: Roof.HIP, slope: 0.5 });
    slats(ccw([[18214, 7215], [18224.5, 7215], [18224.5, 7207.5], [18214, 7207.5]]), 3.2, 0xefece4, 1.1);
    canopy(rect([18157.5, 7229], [0.45, -0.9], 8, 5), 3, 0x2f5fa8, { roof: Roof.PANEL });
    for (const [x, y] of [[18170.5, 7249.5], [18172.5, 7245.5], [18175.5, 7242], [18178, 7237], [18196, 7236], [18201, 7232], [18204, 7229]] as P[]) shade([x, y], [0, -1], "round", ORANGE, Math.round(x + y));
    footbridge([18180.5, 7290], [18193, 7289.5], 2.4, 0.7, 0x8a5f42, 0x6d3a32);
    for (const q of [[18180, 7287], [18185, 7288], [18190.5, 7287.5], [18201, 7246], [18204.5, 7242], [18201, 7239], [18173, 7249.5], [18179, 7275], [18182.5, 7259]] as P[]) fountain(q, 1.6);
    for (const [x, y] of [[18247.8, 7366], [18247.8, 7370.5], [18247.8, 7375], [18248, 7392]]) canopy(rect([x, y], [1, 0], 3.6, 4), 2.6, 0xc4dbe6, { roof: Roof.TENT, slope: 0.4 });
    for (const [x, y] of [[18254, 7396.8], [18270.5, 7396]]) canopy(rect([x, y], [1, 0], 3.2, 3.2), 2.6, WHITE, { roof: Roof.TENT, slope: 0.45 });
    // ---- the sports side: hoops over the green courts, the net posts round the grass pitch, two tunnels of the tennis school
    for (const [at, u] of [[[18259.5, 7270.5], [0.45, -0.89]], [[18256.5, 7227.8], [0.44, -0.9]]] as [P, P][]) for (const e of [-1, 1]) { const q: P = [at[0] + u[0] * e * 15, at[1] + u[1] * e * 15], z = heightAt(...q); rod(q, z, q, z + 3.6, 0.14, 0x3a4350); box(q[0] - u[0] * e * 0.5, q[1] - u[1] * e * 0.5, [-u[1], u[0]], 1.8, 0.14, z + 2.8, z + 4, plain(0xf4f4f0)); }
    for (const [x, y] of [[18268.5, 7240], [18272.5, 7228]]) box(x, y, [0.44, -0.9], 10.5, 5.6, heightAt(x, y), heightAt(x, y) + 1.8, { wall: Wall.PLAIN, wc: 0x9aa0a4, rc: 0x8d949a, roof: Roof.VAULT, slope: 0.7 });
    block(rect([18276, 7281], [0.44, -0.9], 7, 3), 2.6, 0xf4f1ea, 0xf4f4f0);
    // the octagonal pavilion, the boat house and the stores of the south garden, stacks of loungers laid by
    { const q: P = [18251, 7191], z = heightAt(...q); prism(ccw(arc(q, 7.6, 22.5, 337.5, 7)), z - 0.5, z + 0.5, plain(0xcab29a, 0xe3cdb4)); for (let k = 0; k < 8; k++) rod([q[0] + Math.cos(k * 0.785 + 0.39) * 4.4, q[1] + Math.sin(k * 0.785 + 0.39) * 4.4], z, [q[0] + Math.cos(k * 0.785 + 0.39) * 4.4, q[1] + Math.sin(k * 0.785 + 0.39) * 4.4], z + 3.4, 0.14, 0x6d5a48); prism(ccw(arc(q, 5, 22.5, 337.5, 7)), z + 3.4, z + 3.7, { roof: Roof.HIP, slope: 0.45, wc: 0x6a6a66, rc: 0x74746f }); }
    { block(rect([18257, 7176], [0.89, 0.45], 22, 8), 3.4, 0xe9e4da, 0xd9d4ca, { roof: Roof.METAL }); slats(rect([18255, 7181], [0.89, 0.45], 20, 3.4), 3, 0xf4f1ea, 1.2); block(rect([18264.5, 7166], [0.89, 0.45], 18, 7), 3.4, 0xd9d4ca, 0x80807a, { roof: Roof.HIP, slope: 0.3 }); }
    for (let k = 0; k < 26; k++) { const x = 18232 + (k % 9) * 2.3 + hash(k, 4104), y = 7163 - (k % 9) * 1.4 - Math.floor(k / 9) * 2.6; box(x, y, [0.85, -0.53], 1.9, 0.8, heightAt(x, y), heightAt(x, y) + 0.5 + hash(k, 4105) * 0.9, plain(0xe3ddd0, 0xf8f6f0)); }
    for (let k = 0; k < 9; k++) lounger([18240 + (k % 3) * 10, 7130 - Math.floor(k / 3) * 9 + (k % 3) * 2], [0, -1]);
    playground([18262, 7150], 6, 4106);
    // ---- beside the eastern block: a red-roofed house and the grey stores in the garden
    block(rect([18240, 7522], [1, 0], 13, 9), 3.8, 0xf1eadc, 0xb5483c, { roof: Roof.HIP, slope: 0.5 }); block(rect([18243, 7516], [1, 0], 6, 5), 3.4, 0xf1eadc, 0xb5483c, { roof: Roof.HIP, slope: 0.5 });
    block(rect([18238, 7549], [0, 1], 22, 9), 3.4, 0xd5d8d8, 0xc3c7c8, { roof: Roof.METAL });
    for (let k = 0; k < 8; k++) box(18168 + k * 3.4, 7565.5, [1, 0], 3, 2.4, heightAt(18180, 7565), heightAt(18180, 7565) + 2.4, plain(0x8d949a, 0xbfc3c4));
    for (const [x, y] of [[18064, 7446], [18060, 7440]] as P[]) block(rect([x, y], [0.8, -0.6], 5, 4), 3, 0xd9d4ca, 0x8a9094);
    // ---- the people
    crowd(ccw([[18176, 7340], [18212, 7362], [18212, 7374], [18180, 7370], [18168, 7336]]), 30, 4111); crowd(ccw([[18146, 7398], [18180, 7388], [18186, 7398], [18160, 7406]]), 10, 4112); crowd(ccw([[18106, 7340], [18150, 7335], [18165, 7306], [18122, 7290]]), 26, 4113);
    crowd(ccw([[18196, 7256], [18212, 7256], [18212, 7236], [18198, 7236]]), 10, 4114); crowd(ccw([[17990, 7510], [18044, 7508], [18044, 7513], [17990, 7513]]), 6, 4115); walk(PATH, 26, 12, (x, y) => { if (on([x, y])) person(x + 0.8, y, Math.round(x + y)); });
  },
};
