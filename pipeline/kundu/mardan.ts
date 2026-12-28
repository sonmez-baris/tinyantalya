// Mardan Palace (Titanic Mardan Palace until 2025): an Ottoman palace of cream and gold round Turkey's great pool, the Maiden's Tower on its
// island, the Galata bridge over the water, a fountain cascade at the door, fifteen lake houses and a scorpion of a pier.
// Read off satellite images of 2026; looks from photographs of 2019 to 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, lengthOf, offset, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xffedc6, WHITE = 0xfffaf0, GOLD = 0xf0c25e, TILE = 0xd07f58, SLATE = 0x666a74, DARK = 0x524248, STONE = 0xf6dcb2, TRIM = 0x7a4a3c, THATCH = 0x9c8262;
/** Along the shore, and towards the sea. */
const ALONG: P = [0.866, 0.5], SEA: P = [0.5, -0.866];
/** The palace across the head of the pool: its middle, its long side (a) and the way to the door (b). */
const HUB: P = [18061.5, 7171.6], PU: P = [0.974, 0.228], at = (a: number, b: number): P => [HUB[0] + PU[0] * a - PU[1] * b, HUB[1] + PU[1] * a + PU[0] * b];
const span = (a0: number, a1: number, b0: number, b1: number): P[] => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];

// ---- water ---------------------------------------------------------------------------------------------------------------------------------
/** The canal round the pool garden, under the swim-up terraces: its outer bank and its inner one. */
const CANAL: P[] = [[18191, 6858], [18182, 6853], [18162, 6847], [18153, 6847], [18147, 6850], [18142, 6857], [18126, 6886], [18118, 6895], [18101, 6910], [18092, 6922], [18089, 6934], [18045, 7118], [18059, 7124], [18084, 7126], [18107, 7135], [18123, 7138], [18147, 7039], [18151, 7031], [18156, 7027], [18175, 7000], [18188, 6974], [18189, 6919], [18196, 6872], [18196, 6864]];
const BANK: P[] = [[18181, 6860], [18168, 6855], [18156, 6855], [18147, 6860], [18130, 6891], [18119, 6902], [18100, 6922], [18094, 6943], [18056, 7094], [18058, 7105], [18066, 7113], [18092, 7120], [18108, 7123], [18119, 7117], [18125, 7107], [18141, 7039], [18146, 7028], [18160, 7013], [18178, 6984], [18183, 6972], [18184, 6919], [18190, 6873], [18187, 6865]];
/** The long pool before the palace, above the bridge. */
const UPPER: P[] = [[18087, 7020], [18069, 7094], [18069, 7098], [18075.5, 7104], [18103.5, 7110.5], [18110, 7108.5], [18114.5, 7096], [18123.5, 7056.5], [18119.5, 7036], [18122.5, 7029], [18134, 7018.5], [18130, 7012.5], [18124, 7012.5], [18121.5, 7004], [18125, 6999.5], [18124.5, 6996], [18114, 6988.5], [18113, 6984], [18115.5, 6979.5], [18122.5, 6978.5], [18126.5, 6980], [18130, 6974.5], [18123, 6974], [18116, 6970], [18112, 6963.5], [18111.5, 6957.5], [18115.5, 6953], [18114.5, 6949.5], [18107, 6946.5], [18102.5, 6948], [18100.5, 6959], [18110, 6968.5], [18111.5, 6977], [18109.5, 6982.5], [18099, 6991.5], [18093.5, 6999.5], [18088, 7012]];
/** The lagoon that goes round the Maiden's Tower. */
const LAGOON: P[] = [[18165, 6944], [18161, 6954], [18163, 6957], [18145, 6973], [18142.5, 6970.5], [18138.5, 6970], [18133.5, 6973.5], [18129.5, 6980], [18140.5, 6983.5], [18143.5, 6987], [18142.5, 6993.5], [18138, 6996.5], [18129, 6993.5], [18128, 6995.5], [18131.5, 7003.5], [18140.5, 7011], [18135, 7014.5], [18138.5, 7018.5], [18153, 7006.5], [18157.5, 7000.5], [18170, 6971.5], [18172, 6915.5], [18177, 6874], [18174.5, 6870], [18164, 6866.5], [18157, 6867.5], [18142, 6895], [18121, 6916.5], [18119.5, 6922], [18115, 6923.5], [18108.5, 6932], [18107, 6938.5], [18109, 6944], [18116, 6947], [18117, 6940.5], [18135, 6925], [18149, 6927], [18149.5, 6924], [18161, 6929], [18166, 6940]];
/** The dark mosaic on the pool floors: the straits of Istanbul. */
const MOSAIC: P[][] = [
  [[18084, 7094], [18093, 7090], [18099, 7093], [18097, 7084], [18105, 7078], [18100, 7070], [18103, 7061], [18098, 7055], [18101, 7046], [18097, 7039], [18093, 7050], [18089, 7058], [18094, 7066], [18087, 7074], [18091, 7083]],
  [[18098, 7024], [18105, 7025], [18102, 7012], [18109, 7006], [18107, 6996], [18111, 6988], [18103, 6991], [18101, 7001], [18095, 7009], [18100, 7016]],
  [[18124, 6913], [18133, 6916], [18141, 6912], [18151, 6917], [18163, 6920], [18164, 6912], [18153, 6908], [18151, 6896], [18158, 6884], [18159, 6876], [18150, 6882], [18144, 6892], [18139, 6903], [18129, 6906]],
];
/** The fountain pond at the foot of the cascade, and the white-floored fountain basin that runs down to the beach. */
const POND: P[] = [[18042, 7251], [18062, 7251], ...arc([0, 0], 1, -56, 236, 30).map(([x, y]): P => [18048.5 + x * 23, 7272 + y * 13.5])];
const BASIN: P[] = [[18155.5, 6840.5], [18158.5, 6842], [18163.5, 6827.5], [18169, 6829], [18172, 6826.5], [18178, 6827], [18181, 6830.5], [18181, 6832.5], [18187, 6835.5], [18183, 6849.5], [18186.5, 6851], [18220.5, 6748.5], [18220, 6746], [18217.5, 6745], [18208.5, 6759.5], [18206, 6761.5], [18200.5, 6762.5], [18196, 6760.5], [18193, 6753.5], [18196, 6738.5], [18193.5, 6736.5], [18190, 6738.5]];
/** The pools among the lake houses, the children's splash pool, the spa's outdoor pool and the crescent before the domed mansion. */
const ROUND = curve([[18031, 6893], [18023, 6901], [18021, 6909], [18027, 6916], [18037, 6919], [18045, 6916], [18048, 6909], [18044, 6901], [18038, 6896]], 4);
const EIGHT: P[] = [[18226, 6943], [18231, 6944], [18234, 6950], [18232, 6954], [18228, 6960], [18228, 6971], [18225, 6975], [18220, 6974], [18218, 6970], [18220, 6966], [18226, 6961], [18224, 6956], [18220, 6951], [18222, 6945]];
const ELL: P[] = [[18084, 6834], [18092, 6842], [18097.5, 6841], [18108.5, 6848], [18114, 6837.5], [18094, 6826]];
const PLUNGE: P[][] = [[[18050, 6852], [18057, 6862], [18063, 6857], [18056, 6848]], [[18078, 6877], [18086, 6885], [18090, 6881], [18082, 6873]], [[18140, 6816], [18147, 6821], [18152, 6815], [18145, 6810]], [[18102, 6793], [18110, 6798], [18113, 6793], [18105, 6788]]];
const SPLASH: P[] = [[18160, 6695.5], [18187.5, 6710], [18206, 6679.5], [18178, 6663]];
const SPA: P[] = [[18187, 7076], [18196, 7079], [18203, 7058], [18194, 7056]];
const CRESCENT: P[] = [[18231, 6870], [18237, 6866], [18247, 6865], [18253, 6867], [18256, 6871], [18250, 6875], [18243, 6874], [18236, 6875]];

// ---- ground and timber ---------------------------------------------------------------------------------------------------------------------
/** The pier, a scorpion seen from above: gangway, raised tail, body, six legs and two claws. */
const PIER: P[] = [[18224, 6634], [18228, 6636], [18252, 6593], [18257, 6596], [18267, 6591], [18271, 6585], [18269, 6583], [18276, 6583], [18274, 6574], [18268, 6576], [18261, 6578], [18255, 6578], [18262, 6582], [18266, 6583], [18263, 6587], [18257, 6589], [18248, 6584], [18250, 6577], [18251, 6574], [18256, 6572], [18262, 6561], [18269, 6565], [18272, 6569], [18273, 6567], [18272, 6563], [18264, 6558], [18266, 6555], [18276, 6561], [18278, 6558], [18268, 6552], [18270, 6548], [18282, 6555], [18286, 6554], [18287, 6550], [18283, 6552], [18271, 6545], [18273, 6541], [18281, 6546], [18292, 6541], [18298, 6529], [18289, 6523], [18286, 6526], [18288, 6530], [18281, 6539], [18271, 6533], [18259, 6526], [18272, 6522], [18272, 6514], [18262, 6508], [18258, 6515], [18252, 6521], [18256, 6531], [18262, 6535], [18260, 6538], [18253, 6535], [18251, 6527], [18247, 6528], [18249, 6536], [18258, 6541], [18254, 6545], [18245, 6539], [18242, 6541], [18253, 6549], [18250, 6553], [18243, 6549], [18237, 6551], [18238, 6547], [18242, 6546], [18251, 6550], [18247, 6560], [18243, 6568], [18239, 6578], [18241, 6587], [18247, 6594]];
/** Where the pool garden ends and the north terrace begins, the porch before the door, the rim of the pond. */
const HEAD: P[] = [[18057, 7099], [18064, 7112], [18105, 7121], [18111, 7116], [18108, 7162], [18046, 7148]];
const VILLAS = [344690190, 344690191, 344690192, 344690193, 344690194, 344690195, 344690196, 344690197, 344690198, 344690199, 344690201, 344690202, 344690203, 344690204, 344690205];
const EAST_VILLAS = [344691918, 344691920, 344691921, 344691922, 344691923, 344690700];
/** The roof of the low hall on the west, red with three white rings. */
const RINGS: P[] = [[17998, 7062], [18026, 7064], [18034, 7000], [18042, 6962], [18018, 6956]];
/** Thatched pavilions on the west beach, by the hour. */
const CABANAS: P[] = [[18167, 6645], [18173, 6648], [18179, 6652], [18185.5, 6655], [18192, 6658], [18198, 6661], [18204, 6664.5], [18174.5, 6637.7], [18181, 6641], [18188, 6644], [18194, 6647], [18200, 6650.5], [18205.5, 6654.5], [18183, 6629.5], [18189, 6633], [18195, 6636], [18201, 6640], [18208, 6643], [18214, 6646], [18178, 6624.5], [18184, 6620], [18190, 6624.5], [18196, 6628], [18202, 6631], [18208, 6634], [18214.5, 6637.7], [18217, 6652]];
/** The walk from the fountain basin to the pier. */
const PROMENADE: P[] = [[18195, 6735], [18199, 6718], [18207, 6690], [18216, 6660], [18225, 6636]];
const FENCE: P[] = [[17957, 7381], [17961, 7320], [17966, 7302]], FENCE2: P[] = [[17975, 7281], [17972, 7262], [17967, 7245], [17974, 7170], [17979, 7100], [17983, 7046]];

export const mardan: Resort = {
  name: "mardan", zone: ZONES.mardan,
  pools: [
    { p: UPPER }, { p: LAGOON }, { p: arc([18100, 6981.5], 2.6, 0, 340, 16), c: C.AZURE },
    { p: POND, c: C.AZURE, rim: 1, bathers: false }, { p: BASIN, c: C.AZURE, rim: 0.9, bathers: false },
    { p: ROUND }, { p: arc([18026.5, 6899], 2.6, 0, 340, 16), c: C.AZURE }, { p: EIGHT }, { p: arc([18219.5, 6960], 3, 0, 340, 16), c: C.AZURE }, { p: ELL }, ...PLUNGE.map(p => ({ p })),
    { p: SPLASH, c: C.POND }, { p: SPA }, { p: CRESCENT, bathers: false }, { p: arc([18243.5, 6859], 5, 0, 340, 18), c: C.AZURE, bathers: false },
  ],
  courts: [
    { kind: "tennis", at: [17980, 7407], u: [0.84, -0.54], l: 29, w: 15, round: C.CLAY, inner: C.CLAY }, { kind: "tennis", at: [18005, 7390], u: [0.84, -0.54], l: 29, w: 15, round: C.CLAY, inner: C.CLAY },
    { kind: "football", at: [18246, 6797], u: [-0.27, 0.96], l: 42, w: 24, round: C.LAWN }, { kind: "volley", at: [18277.5, 6786], u: [0.1, 1], l: 22, w: 13 },
  ],
  lots: [
    { l: [[17983, 7316], [18035, 7329]], full: 0.25 }, { l: [[17988, 7305], [18028, 7315]], full: 0.15 }, { l: [[17993, 7423], [18033, 7388]], full: 0.6 },
    { l: [[18000, 7108], [17995, 7072]], full: 0.8 }, { l: [[17984, 7127], [17983, 7108]], full: 0.6 }, { l: [[18014, 7180], [18037, 7187]], full: 0.6 },
    { l: [[17993, 6990], [17998, 6962]], full: 0.3 },
  ],
  edges: [
    // the boundary along the road behind, the west wall, the sea side of the lake houses, the beach's ends
    { l: [[17958, 7445], [17991, 7419], [18045, 7367], [18074, 7332], [18103, 7277], [18147, 7190], [18193, 7104], [18250, 6996], [18292, 6915]], kind: "wall", h: 2.4, c: 0xe9e2d2 },
    { l: [[18289, 6914], [18293, 6840], [18292, 6760], [18296, 6700], [18308, 6664], [18316, 6645]], kind: "fence", h: 2.2 },
    { l: [[17984, 6998], [17987, 6935], [17986, 6875], [18087, 6787], [18140, 6700], [18172, 6613]], kind: "wall", h: 2.2, c: 0xe4dccb },
    { l: [[18196, 7118], [18150, 7205], [18113, 7277], [18085, 7330], [18060, 7362]], kind: "hedge", h: 1.8 },
    { l: [[18218, 6823], [18270, 6838]], kind: "wall", h: 1.3, c: 0xcfc8b8 }, { l: [[18268, 6739], [18300, 6757]], kind: "fence", h: 3 },
    // the white palace fences to the west road
    { l: FENCE, kind: "fence", h: 2.2, c: 0xf4f2ec }, { l: FENCE2, kind: "fence", h: 2.2, c: 0xf4f2ec },
    // clipped hedges of the formal garden on both sides of the cascade
    { l: [[17987, 7228], [18033, 7240]], kind: "hedge", h: 0.9 }, { l: [[17990, 7216], [18036, 7227]], kind: "hedge", h: 0.9 }, { l: [[17996, 7204], [18039, 7214]], kind: "hedge", h: 0.9 },
    { l: [[17987, 7228], [17991, 7204]], kind: "hedge", h: 0.9 }, { l: [[18008, 7223], [18011, 7208]], kind: "hedge", h: 0.9 }, { l: [[18023, 7236], [18028, 7214]], kind: "hedge", h: 0.9 },
    { l: [[18012, 7238], [18015, 7247], [18022, 7252], [18031, 7253]], kind: "hedge", h: 1 }, { l: [[18018, 7237], [18021, 7243], [18027, 7247], [18035, 7247]], kind: "hedge", h: 1 },
    { l: [[18070, 7260], [18084, 7262]], kind: "hedge", h: 0.9 }, { l: [[18071, 7248], [18090, 7252]], kind: "hedge", h: 0.9 }, { l: [[18079, 7234], [18092, 7236], [18089, 7218], [18081, 7212]], kind: "hedge", h: 0.9 }, { l: [[18074, 7232], [18078, 7214]], kind: "hedge", h: 0.9 },
    // the planting between the canal and the pool decks
    { l: [[18061, 7094], [18084, 6998], [18097, 6950], [18103, 6925]], kind: "hedge", h: 0.8 }, { l: [[18104, 6922], [18122, 6904], [18133, 6893], [18150, 6863]], kind: "hedge", h: 0.8 },
    { l: [[18180, 6876], [18178, 6972], [18158, 7010], [18142, 7028], [18136, 7040], [18122, 7104]], kind: "hedge", h: 0.8 },
    // round the children's water park
    { l: [[18153.6, 6698], [18188, 6716], [18211, 6676], [18176, 6656], [18153.6, 6698]], kind: "fence", h: 1.2, c: 0xf4f2ec },
  ],
  rows: [
    // loungers round the pools
    { l: [[18068, 7092], [18084, 7026]], side: -1, step: 2.7, kind: "bare" }, { l: [[18076, 7106], [18104, 7113]], side: 1, step: 3 }, { l: [[18090, 7010], [18100, 6990], [18108, 6981]], side: -1, step: 3.2 },
    { l: [[18105, 6975], [18095, 6962], [18097, 6947]], side: -1, step: 2.8, kind: "bare" }, { l: [[18105, 6930], [18112, 6918], [18120, 6910], [18140, 6892], [18155, 6866]], side: -1, step: 3 },
    { l: [[18177, 6878], [18173, 6918], [18171, 6970]], side: -1, step: 2.8, kind: "bare" }, { l: [[18168, 6978], [18155, 7003]], side: -1, step: 3 },
    { l: [[18031, 6892], [18047, 6902], [18050, 6914]], side: -1, step: 3.4 }, { l: [[18040, 6921], [18024, 6918], [18018, 6906]], side: -1, step: 3.4 },
    { l: [[18186, 7072], [18192, 7055]], side: -1, step: 3, kind: "bare" },
  ],
  fields: [
    // thatched parasols on the white sand, and along the water
    { p: [[18256, 6728], [18277, 6740], [18290, 6731], [18304, 6736], [18317, 6700], [18304, 6690], [18276, 6684], [18266, 6690]], u: [0.88, 0.47], dx: 4.1, dy: 4.4, kind: "thatch", c: 0x8f7a60 },
    { p: [[18225, 6647], [18231, 6660], [18224, 6676], [18236, 6682], [18250, 6689], [18262, 6676], [18276, 6683], [18304, 6689], [18322, 6697], [18318, 6684], [18285, 6668], [18250, 6651], [18232, 6642]], u: [0.88, 0.47], dx: 3.7, dy: 3.9, kind: "thatch", c: THATCH },
  ],
  piers: [{ p: PIER }],
  lamps: [
    [[17981, 7283], [17976, 7250], [17977, 7190], [17982, 7130], [17986, 7060]], [[18066, 7298], [18081, 7276], [18093, 7246], [18092, 7218]], [[18000, 6946], [17993, 6925], [17992, 6885], [18030, 6850], [18085, 6800]],
    [[18064, 7090], [18088, 6990], [18100, 6935]], [[18200, 6715], [18214, 6670]], [[18206, 7022], [18196, 6990], [18193, 6940], [18200, 6920]],
  ],
  palmRows: [
    [[18192, 6738], [18198, 6712], [18206, 6682], [18214, 6656], [18219, 6644]], [[18200, 6736], [18206, 6712], [18214, 6684], [18222, 6658]],
    [[18153, 6858], [18182, 6742]], [[18190, 6846], [18216, 6776]], [[18060, 7080], [18076, 7020]], [[18124, 7100], [18136, 7046]],
  ],
  palms: [[18103, 6958], [18106, 6990], [18158, 6961], [18168, 6934], [18112, 7118], [18060, 7118], [18166, 7012], [18180, 6995], [18222, 6730], [18258, 6696], [18168, 6664], [18212, 6673], [18133, 6660], [18232, 6676], [18262, 6668]],
  tree: (x, y, r, k) => {
    if (x > 18033 && x < 18081 && y > 7204 && y < 7264) return null;
    if (y < 6728 && x > 18140) return x > 18286 && y > 6690 ? "pine" : null;
    if (x > 18180 && y < 6870) return k < 0.8 ? "pine" : "leaf";
    if (y > 7195 && x < 18040 && x > 17982 && y < 7252) return k < 0.45 ? "cypress" : null;
    if (y > 7195 && x < 18100 && x > 17982) return r < 2 ? "cypress" : "citrus";
    if (y > 7300) return k < 0.55 ? "pine" : "leaf";
    if (x > 18055 && x < 18185 && y > 6850 && y < 7110) return "palm";
    return k < 0.12 ? "palm" : k < 0.2 ? "cypress" : k < 0.45 ? "pine" : "leaf";
  },

  ground({ paint, way, ring }) {
    // ---- the gardens before the door: drives, the court of the gate, the car parks
    paint(ccw([[17984, 7192], [18040, 7206], [18046, 7188], [18080, 7196], [18094, 7216], [18096, 7240], [18084, 7272], [18068, 7300], [18040, 7303], [18000, 7298], [17980, 7270], [17977, 7240]]), C.LAWN);
    paint(ccw([[17982, 7299], [18040, 7312], [18042, 7334], [17979, 7320]]), C.TARMAC);
    way([[17972, 7292], [17990, 7297], [18012, 7303], [18040, 7304], [18062, 7306], [18076, 7330]], 8, C.PAVERS);
    way([[17983, 7292], [17981, 7262], [17975, 7243], [17979, 7180], [17983, 7120], [17990, 7060], [17994, 7010], [17993, 6975]], 7, C.PAVERS);
    way([[18064, 7304], [18078, 7284], [18089, 7260], [18095, 7236], [18092, 7218], [18084, 7206], [18072, 7200]], 7.5, C.PAVERS);
    way([[17979, 7188], [17992, 7188], [18008, 7194], [18044, 7204]], 7, C.PAVERS);
    paint(ccw([[17995, 7170], [18042, 7180], [18040, 7197], [18006, 7190]]), C.TARMAC);
    paint(ccw([[17979, 7066], [18006, 7070], [18007, 7122], [17984, 7120]]), C.PAVERS);
    // the service yard behind: the plant, the lawn for games, the lane with the staff's cars
    paint(ccw([[17960, 7322], [17977, 7324], [18012, 7340], [18005, 7372], [17962, 7420]]), C.LAWN);
    way([[17963, 7446], [17990, 7426], [18012, 7405], [18034, 7386], [18052, 7364], [18066, 7340], [18070, 7315]], 7, C.TARMAC);
    paint(ccw([[18010, 7340], [18038, 7330], [18068, 7334], [18050, 7362], [18030, 7380], [18006, 7356]]), C.CONCRETE);
    // the walks of the formal garden
    for (const l of [[[17993, 7248], [18034, 7258]], [[18000, 7198], [18004, 7240]], [[18030, 7206], [18037, 7250]], [[18072, 7240], [18092, 7240]], [[18080, 7262], [18076, 7210]]] as P[][]) way(l, 2.2, C.KORDON);
    ring(POND, 6, C.MARBLE);
    // ---- the pool garden: pale paving inside the canal, the swim-up terraces outside it, the terrace under the palace
    paint(ccw([[18040, 7122], [18052, 7146], [18112, 7163], [18131, 7137], [18159, 7036], [18200, 6972], [18201, 6862], [18162, 6838], [18138, 6850], [18082, 6925], [18066, 6958], [18048, 6958]]), C.KORDON);
    ring(CANAL, 1.2, C.RIM); paint(ccw(CANAL), C.WATER); ring(BANK, 1.2, C.RIM); paint(ccw(BANK), C.PLAZA);
    paint(ccw(HEAD), C.PLAZA);
    // the little terraces of the swim-up rooms along the canal
    paint(ccw([[18045, 7118], [18089, 6934], [18081.5, 6933], [18037.5, 7117]]), C.TERRACE); paint(ccw([[18123, 7130], [18147, 7039], [18154, 7040], [18130, 7131]]), C.TERRACE);
    for (const l of [[[18063, 7093], [18086, 6998], [18099, 6950], [18105, 6928]], [[18178, 6878], [18176, 6970], [18156, 7008], [18140, 7027], [18133, 7044], [18119, 7104]], [[18108, 6919], [18124, 6903], [18149, 6866]]] as P[][]) way(l, 2.4, C.BEDS);
    paint(ccw([[18146, 6866], [18157, 6848], [18188, 6852], [18194, 6866], [18182, 6876], [18160, 6868]]), C.TERRACE);
    // the Maiden's Tower's island and the round sun deck beside it
    paint(ccw([[18116, 6970], [18123, 6975], [18133, 6974], [18145, 6974], [18163, 6958], [18162, 6953], [18167, 6943], [18161, 6928], [18149, 6926], [18137, 6927], [18135, 6924], [18116, 6941], [18117, 6948], [18111, 6957], [18112, 6964]]), C.PLAZA);
    paint(arc([18126, 6987], 9, 90, 290, 16), C.TERRACE);
    // ---- the lake houses: their lanes and gardens
    paint(ccw([[17993, 6945], [18066, 6952], [18092, 6934], [18125, 6888], [18150, 6848], [18158, 6838], [18178, 6785], [18150, 6788], [18102, 6800], [18086, 6793], [17995, 6873]]), C.LAWN);
    way([[18000, 6955], [17995, 6938], [17993, 6880], [18006, 6866], [18086, 6797], [18098, 6782], [18108, 6766]], 7, C.PAVERS);
    for (const l of [[[18000, 6950], [18030, 6952], [18052, 6945], [18064, 6922], [18062, 6900], [18050, 6886], [18034, 6866], [18028, 6862]], [[18050, 6886], [18080, 6868], [18104, 6873], [18130, 6860], [18137, 6838], [18124, 6826], [18106, 6824], [18086, 6808], [18080, 6800]], [[18042, 6838], [18066, 6866], [18062, 6886]]] as P[][]) way(l, 2.6, C.KORDON);
    for (const p of [ROUND, ELL, ...PLUNGE]) ring(p, p === ROUND ? 6 : 4, C.TERRACE);
    paint(ccw([[18176, 6993], [18196, 6996], [18200, 7010], [18232, 7012], [18265, 6950], [18262, 6932], [18196, 6928], [18190, 6950], [18190, 6975]]), C.LAWN);
    ring(EIGHT, 6, C.KORDON); way([[18198, 7032], [18196, 6998], [18192, 6975], [18193, 6935], [18200, 6926]], 3.4, C.KORDON);
    // ---- the spa's garden and the court behind the east wing
    paint(ccw([[18150, 7110], [18176, 7110], [18192, 7080], [18210, 7045], [18200, 7040], [18188, 7052], [18170, 7048], [18160, 7050]]), C.PLAZA);
    paint(ccw([[18150, 7012], [18170, 7046], [18200, 7034], [18190, 7006], [18180, 6992]]), C.KORDON);
    way([[18120, 7185], [18146, 7150], [18172, 7115], [18200, 7052], [18208, 7030]], 5, C.PAVERS);
    // ---- the domed mansion: its drive, lawn and the meadow behind the beach
    paint(ccw([[18194, 6852], [18196, 6920], [18206, 6931], [18268, 6930], [18284, 6912], [18290, 6840], [18284, 6760], [18296, 6736], [18270, 6738], [18255, 6728], [18222, 6733], [18218, 6790]]), C.LAWN);
    way([[18196, 6927], [18212, 6919], [18258, 6919], [18268, 6926], [18276, 6915]], 4.6, C.PAVERS); way([[18258, 6919], [18266, 6896], [18256, 6890]], 4, C.PAVERS); way([[18268, 6924], [18274, 6900], [18268, 6884], [18250, 6884]], 3, C.KORDON);
    paint(arc([18242, 6872], 21, 190, 350, 20), C.MARBLE); way([[18238, 6736], [18244, 6760], [18256, 6780], [18264, 6800], [18262, 6824]], 1.4, C.KORDON);
    // ---- restaurants by the sea, the open-air dining deck, the children's club and water park
    paint(ccw([[18094, 6784], [18108, 6798], [18140, 6799], [18172, 6787], [18180, 6757], [18188, 6736], [18183, 6718], [18160, 6722], [18131, 6712], [18103, 6752]]), C.KORDON);
    paint(ccw([[18126, 6770], [18140, 6745], [18162, 6757], [18153, 6774], [18136, 6783]]), C.DECK);
    paint(ccw([[18127, 6714], [18160, 6728], [18185, 6714], [18176, 6656], [18162, 6638], [18150, 6648], [18135, 6684]]), C.PLAZA);
    paint(ccw([[18153.6, 6698], [18188, 6715.5], [18211, 6676], [18176, 6656]]), C.DECK);
    paint(ccw([[18160, 6724], [18186, 6718], [18192, 6733], [18172, 6745], [18162, 6740]]), C.LAWN);
    // ---- the beach: lawns under the palms, the white sand, the walk to the pier
    paint(ccw([[18156, 6650], [18176, 6664], [18211, 6674], [18222, 6655], [18214, 6645], [18188, 6636], [18170, 6640]]), C.LAWN);
    paint(ccw([[18192, 6718], [18196, 6728], [18222, 6730], [18227, 6716], [18224, 6700], [18240, 6686], [18230, 6664], [18222, 6658], [18212, 6678]]), C.LAWN);
    paint(ccw([[18228, 6723], [18236, 6732], [18256, 6728], [18266, 6690], [18258, 6678], [18240, 6686], [18224, 6700]]), C.KORDON);
    paint(ccw([[18254, 6728], [18277, 6742], [18290, 6732], [18305, 6737], [18319, 6699], [18302, 6690], [18276, 6682], [18265, 6689]]), C.MARBLE);
    way(PROMENADE, 5.6, C.PLAZA);
  },

  shapes(s) {
    const { outline, prism, turn, box, rod, block, canopy, slats, table, board, dome, heightAt, slide, coil, tower, footbridge, solar, plant, fountain, flags, playground, crowd, plain, shade, cabin, tree, add } = s;
    const g = heightAt(...HUB), air = { airy: true };
    const roof = (p: P[], z: number, rc = TILE, slope = 0.34) => prism(p, z, z + 0.3, { roof: Roof.HIP, slope, wc: rc, rc });
    /** A block of the palace: an arcade below, floors with their windows, bands of gilt, a white cornice. `top`: the roof's colour, 0 for a flat one with a parapet. */
    const palace = (p: P[], h: number, top = TILE, base = g) => {
      const q = ccw(p);
      prism(q, base - 2, base + h, { wall: Wall.PALACE, wc: CREAM, rc: WHITE, floor: 3.5 });
      prism(offset(q, 0.3), base - 2, base + 4.6, { wall: Wall.ARCHES, wc: CREAM, rc: WHITE, floor: 6.6 });
      for (const z of [4.6, h - 7.4]) prism(offset(q, 0.45), base + z, base + z + 0.45, plain(GOLD, WHITE));
      // white pilasters up the faces that look to the sea
      walk([...q, q[0]], 5.4, 2.7, (x, y, dx, dy) => { if (dx > 0.3) box(x + dy * 0.3, y - dx * 0.3, [dx, dy], 0.7, 0.5, base + 4.6, base + h, plain(WHITE, WHITE)); });
      prism(offset(q, 0.8), base + h, base + h + 0.7, plain(WHITE, WHITE));
      if (top) roof(offset(q, 0.2), base + h + 0.7, top); else prism(offset(q, -0.4), base + h + 0.7, base + h + 1.5, plain(WHITE, 0xe9e2d4));
    };
    /** A bulb of a dome on a little drum, a finial over it. */
    const onion = (q: P, z: number, r: number) => { turn(...q, [[z, r * 0.8], [z + r * 0.7, r * 0.8]], CREAM); turn(...q, [[z + r * 0.7, r * 0.85], [z + r * 1.2, r * 1.08], [z + r * 1.7, r], [z + r * 2.3, r * 0.5], [z + r * 2.7, 0.3], [z + r * 3.6, 0.08]], DARK, Tex.LEAD); };
    /** A turret with a tall black cone, as on the east wing. */
    const spire = (q: P, z: number) => { turn(...q, [[z - 4, 2.7], [z + 4, 2.7]], CREAM); turn(...q, [[z + 4, 3.2], [z + 4.6, 3.2]], WHITE); turn(...q, [[z + 4.6, 2.9], [z + 9, 1.3], [z + 15, 0.18], [z + 17, 0.06]], 0x4c3a3a, Tex.LEAD); };

    // ---- the palace: seven floors between two white towers, the glazed vault over the lobby, the terraces stepping down to the pool
    palace(span(-23, 23, -14, 16), 25, 0); palace(span(-37, -23, -18, 19), 26.5); palace(span(23, 37, -18, 19), 26.5);
    roof(span(-23, 23, 6, 16.4), g + 26); roof(span(-23, 23, -14.4, -5), g + 26);
    prism(span(-22, 22, -5, 6), g + 25.6, g + 27.4, { roof: Roof.VAULT, slope: 0.45, wc: WHITE, rc: 0xdfe7ea });
    for (let a = -21; a < 22; a += 3) rod(at(a, -5), g + 27.5, at(a, 6), g + 27.5, 0.08, 0x9fb0b8);
    for (const e of [-43, 43]) {
      palace(span(e - 6, e + 6, -13, 6), 31, 0);
      for (const [a, b] of [[-5.4, -12.4], [5.4, -12.4], [-5.4, 5.4], [5.4, 5.4], [0, -12.4], [0, 5.4]]) turn(...at(e + a, b), [[g + 32.4, 0.55], [g + 34, 0.35], [g + 34.8, 0.6], [g + 35.6, 0.1]], WHITE);
      plant(span(e - 5, e + 5, -11, 4), g + 32.4, 5, 700 + e);
    }
    board(at(0, -1)[0], at(0, -1)[1], g + 28.6, "MARDAN PALACE", 3, 0x9a6f22, WHITE);
    // the two terraces of the lobby towards the pool, their balustrades and the tables on them
    for (const [a, b, h] of [[20, -26, 9.4], [17, -21, 14]]) {
      prism(span(-a, a, b, -14), g - 2, g + h, { wall: Wall.PALACE, wc: CREAM, rc: 0xe9e0cf, floor: 4.7 });
      prism(offset(span(-a, a, b, -14), 0.6), g + h - 0.5, g + h, plain(WHITE, 0xe9e0cf));
      for (let x = -a; x <= a; x += 2.5) rod(at(x, b - 0.5), g + h, at(x, b - 0.5), g + h + 1.1, 0.14, WHITE);
      rod(at(-a, b - 0.5), g + h + 1.1, at(a, b - 0.5), g + h + 1.1, 0.14, WHITE);
      for (let x = -a + 3; x < a - 2; x += 5) turn(...at(x, b + 2), [[g + h, 0.08], [g + h + 2.2, 0.08], [g + h + 2.3, 1.3], [g + h + 2.9, 0.1]], x % 2 ? CREAM : WHITE);
    }
    // white tents on the terrace below, then rows of white pergolas down to the water, two kiosks over the canal's ends
    for (let a = -20; a <= 24; a += 6.6) for (const b of [-30.5, -37]) canopy(rect(at(a + (b < -33 ? 2 : 0), b), PU, 5, 5), 3, 0xf8f5ec, { roof: Roof.TENT, slope: 0.34 });
    for (let a = -18; a <= 28; a += 7.6) for (const b of [-45.5, -53]) { slats(rect(at(a, b), PU, 6, 5.6), 3, 0xf4efe2, 1.1); table(at(a - 1.4, b), WHITE, 0.2); table(at(a + 1.4, b), WHITE, 0.2); }
    for (const q of [[18049, 7122], [18117, 7131]] as P[]) for (const e of [-3.3, 3.3]) { const c: P = [q[0] + e * PU[0], q[1] + e * PU[1]]; for (const p of rect(c, PU, 5, 5)) rod(p, g, p, g + 3.4, 0.14, WHITE); roof(rect(c, PU, 6, 6), g + 3.4, 0x6c6660, 0.75); turn(...c, [[g + 5.7, 0.2], [g + 7, 0.05]], GOLD); }

    // ---- the door: the porch with its roof terrace on columns, the drive up to it, the fountain cascade between two stairs
    const deck = g + 4.6, porch = span(-12, 22, 19, 37);
    prism(span(-14, 24, 19, 41), g - 2, deck, { wall: Wall.PALACE, wc: CREAM, rc: 0xcdbfa8, floor: 4.6 });
    for (let a = -11; a <= 21; a += 5.3) for (const b of [27, 35.5]) turn(...at(a, b), [[deck, 0.75], [deck + 0.8, 0.55], [deck + 6.4, 0.5], [deck + 7, 0.9]], WHITE, Tex.FLUTES);
    prism(porch, deck + 7, deck + 8.4, { wall: Wall.PLAIN, wc: CREAM, rc: 0xe4dccc }); prism(offset(porch, 0.5), deck + 8, deck + 8.4, plain(GOLD, WHITE));
    for (let a = -6.5; a < 20; a += 10.8) for (const [k, c] of [[4.4, 0xb9a58c], [3, 0xede5d4], [1.2, 0xb9a58c]]) prism(rect(at(a + 0.5, 28), PU, k * 2, k * 2), deck + 8.4, deck + 8.45 + (4.4 - k) * 0.03, plain(c, c));
    for (let a = -12; a <= 22; a += 2.4) turn(...at(a, 37), [[deck + 8.4, 0.3], [deck + 9.6, 0.18], [deck + 10, 0.35]], WHITE);
    for (const [a, b] of [[-4, 39], [3, 39.5]]) box(...at(a, b), PU, 4.6, 2, deck, deck + 1.6, plain(0x2b2f36, 0xdfe3e4));
    { // the water goes down six wide steps into the pond, a stair with a white balustrade on either side
      const top: P = [18059.5, 7213], foot: P = [18052.3, 7248], u = unit(foot, top), l = Math.hypot(top[0] - foot[0], top[1] - foot[1]), n: P = [-u[1], u[0]], mid = (t: number, o = 0): P => [foot[0] + u[0] * l * t + n[0] * o, foot[1] + u[1] * l * t + n[1] * o];
      for (let k = 0; k < 7; k++) {
        const z = g + 0.5 + k * 0.68, c = mid((k + 0.5) / 7);
        box(...c, u, l / 7 + 0.1, 19, g - 1, z, plain(WHITE, 0xf1ede2)); box(c[0] + u[0] * 0.6, c[1] + u[1] * 0.6, u, l / 7 - 2, 17.4, z, z + 0.08, plain(0xbfe4e8, 0xa9dbe2));
        for (let o = -7.5; o <= 7.5; o += 3) turn(...mid((k + 0.15) / 7, o), [[z, 0.16], [z + 1, 0.1], [z + 1.2, 0.04]], 0xf2fbfc);
      }
      for (const e of [-1, 1]) {
        for (let k = 0; k < 14; k++) box(...mid((k + 0.5) / 14, e * 13.4), u, l / 14 + 0.1, 6.6, g - 1, g + 0.3 + k * 0.33, plain(0xe4d6c4, k % 3 === 2 ? 0xf1ebdf : 0xc99a84));
        for (const o of [9.9, 17]) for (let k = 0; k < 7; k++) { const a = mid(k / 7, e * o), b = mid((k + 1) / 7, e * o), za = g + 1.1 + k * 0.66, zb = za + 0.66; rod(a, za, b, zb, 0.3, WHITE); rod(a, g, a, za, 0.24, WHITE); turn(...a, [[za, 0.45], [za + 0.7, 0.2], [za + 1.1, 0.4]], WHITE); }
      }
    }
    // the rings laid in the floor of the pond
    { const z = heightAt(18047.5, 7272); for (const [r, from, to] of [[1.8, 0, 360], [3.4, 0, 360], [5, 0, 360], [12.5, 180, 360], [16, 195, 345]]) for (const q of thick(arc([18047.5, 7272], r, from, to, 28), 0.45, false)) prism(q, z - 0.3, z + 0.08, plain(0x4d6a74, 0x5b7a86)); }
    fountain([18047.5, 7272], 6); for (const q of arc([18047.5, 7272], 12.5, 190, 350, 7)) fountain(q, 1.1);
    for (const q of [[18026.5, 7268], [18071, 7276], [18044, 7284.5]] as P[]) { turn(...q, [[g, 1.3], [g + 1, 1.3]], 0xe9e4da); turn(...q, [[g + 1, 0.6], [g + 2, 0.4], [g + 2.7, 0.7], [g + 3.2, 0.2]], WHITE); }
    // two rows of clipped orange trees along the drive before the pond
    for (const l of [[[18031, 7297], [18015, 7295], [18002, 7291], [17993, 7280], [17988, 7268], [17984, 7256], [17984, 7248]], [[18024, 7291], [18009, 7287], [17999, 7279], [17995, 7268], [17990, 7254], [17996, 7249], [18013, 7245]]] as P[][]) walk(l, 4.6, 1, (x, y, _dx, _dy, d) => tree([x, y], 1.7, "citrus", 4100 + Math.round(d * 3)));

    // ---- the gates: two gilded little towers under a white sail on the north, the great arch to the west road
    /** A pier of gilt and white stone with a crest. */
    const gilt = (q: P, w: number, h: number) => { const z = heightAt(...q); box(...q, [1, 0], w, w, z - 1, z + h, { wall: Wall.PALACE, wc: CREAM, rc: WHITE, floor: h }); for (const f of [h * 0.62, h]) box(...q, [1, 0], w + 0.6, w + 0.6, z + f - 0.4, z + f, plain(GOLD, WHITE)); box(...q, [1, 0], w * 0.6, w * 0.6, z + h, z + h + 1.6, plain(CREAM, GOLD)); turn(...q, [[z + h + 1.6, w * 0.3], [z + h + 2.6, w * 0.14], [z + h + 3, w * 0.24], [z + h + 4.2, 0.08]], GOLD); };
    gilt([17973.5, 7284], 4.4, 8); gilt([17971, 7299], 4.4, 8);
    canopy([[17967, 7286], [17978, 7287], [17976, 7297], [17965, 7296]], 6, WHITE, { roof: Roof.TENT, slope: 0.3 });
    for (const [a, b] of [[[17973, 7280], [17969, 7262]], [[17970, 7303], [17963, 7310]]] as P[][]) for (const q of thick([a, b], 1.2, false)) prism(q, heightAt(...a) - 1, heightAt(...a) + 3.6, { wall: Wall.PALACE, wc: CREAM, rc: GOLD, floor: 3.6 });
    { const z = heightAt(17986, 7020);
      for (const y of [7013, 7027]) { box(17986.5, y, [1, 0], 6, 6, z - 1, z + 12, { wall: Wall.PALACE, wc: CREAM, rc: WHITE, floor: 4 }); for (const e of [-2.5, 2.5]) for (const f of [-2.5, 2.5]) turn(17986.5 + e, y + f, [[z + 13, 0.5], [z + 15, 0.25], [z + 15.5, 0.55], [z + 16.6, 0.08]], GOLD); }
      box(17986.5, 7020, [1, 0], 5, 9, z + 8.4, z + 12, plain(CREAM, WHITE)); box(17986.5, 7020, [1, 0], 6.8, 21, z + 12, z + 13, plain(GOLD, WHITE)); box(17986.5, 7020, [1, 0], 3, 7, z + 13, z + 15.6, plain(CREAM, GOLD)); turn(17986.5, 7020, [[z + 15.6, 1.2], [z + 17, 0.5], [z + 18.4, 0.1]], GOLD);
      for (const l of [[[17986, 7030], [17983, 7040], [17979, 7047]], [[17987, 7010], [17986, 7002], [17984, 6998]]] as P[][]) { for (const q of thick(l, 1.6, false)) prism(q, z - 1, z + 6, { wall: Wall.PALACE, wc: CREAM, rc: GOLD, floor: 6 }); for (const q of l) turn(...q, [[z + 6, 0.9], [z + 7.4, 0.3], [z + 8.2, 0.08]], GOLD); } }
    // lanterns on the white posts of the west fence
    for (const l of [FENCE, FENCE2]) walk(l, 9, 3, (x, y) => { const z = heightAt(x, y); box(x, y, [1, 0], 0.9, 0.9, z - 0.3, z + 3, plain(WHITE)); turn(x, y, [[z + 3, 0.25], [z + 3.4, 0.55], [z + 4, 0.15]], 0xe9d9a0); });
    flags([[17990, 7283], [17990, 7295]], 4, [0xf4f4f0, 0xc99a3a, 0xf4f4f0]);

    // ---- the west wing, north to south: its floors along the canal, a white tower with a bulb, slate roofs with two bulbs, the stepped end
    palace(outline(1023905773), 21.5); palace(outline(1023905772), 20, 0); palace(outline(1023905771), 21.5);
    palace(outline(1023905770), 28, 0); onion([18022, 7076], g + 29, 4);
    palace(outline(1023905769), 21); roof(rect([18033, 7052], [0.97, -0.23], 15, 11), g + 22.4, SLATE, 0.5);
    palace(outline(1023905768), 23, SLATE); for (const q of [[18032, 7027], [18046, 7030]] as P[]) onion(q, g + 25.4, 3);
    palace(outline(1023905767), 20, 0); palace(outline(1023905766), 18.5, 0);
    { // five floors that step back one after another towards the sea, each with its terrace and its eave of tiles
      const [x0, y0] = [18048, 7004], u: P = [-0.225, -0.974];
      for (let f = 0; f < 5; f++) {
        const l = 44 - f * 6, c: P = [x0 + (u[0] * l) / 2, y0 + (u[1] * l) / 2], w = 21 - f * 0.8, z = g + f * 3.8;
        box(...c, u, l, w, z - (f ? 0 : 2), z + 3.8, { wall: Wall.PALACE, wc: CREAM, rc: 0xe6ded0, floor: 3.8 });
        box(x0 + u[0] * (l - 0.8), y0 + u[1] * (l - 0.8), u, 2.6, w + 1.4, z + 3.8, z + 4.2, plain(TILE, TILE));
        for (const e of [-w / 2 - 0.3, w / 2 + 0.3]) box(c[0] - u[1] * e, c[1] + u[0] * e, u, l, 1.1, z + 3.4, z + 4, plain(TILE, TILE));
        const t: P = [x0 + u[0] * (l - 3.4), y0 + u[1] * (l - 3.4)]; for (const e of [-6, 0, 6]) turn(t[0] - u[1] * e, t[1] + u[0] * e, [[z + 3.8, 0.07], [z + 5.6, 0.07], [z + 5.7, 1.2], [z + 6.2, 0.1]], WHITE);
      }
      palace(rect([18046, 7000], u, 10, 17), 22.5);
    }
    // ---- the east wing: the long front to the canal, four black spires
    palace(outline(1023905761), 22.5); palace(outline(1023905763), 20, 0); palace(outline(1023905762), 22); palace(outline(1023905764), 24, 0); palace(outline(1023905760), 21.5);
    for (const q of [[18138.5, 7094], [18150.5, 7096.5], [18148, 7047], [18160.5, 7049]] as P[]) spire(q, g + 24);
    plant(outline(1023905764), g + 25.5, 4, 711); plant(outline(1023905772), g + 21.5, 3, 712);
    // the block that steps down beside the canal, its court with parasols, the white pavilion under a grey roof
    { const a: P = [18160.5, 7030], b: P = [18190, 7013], c: P = [18200, 7031], d: P = [18171, 7047], u = unit(a, b), mid: P = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4];
      palace([a, b, c, d], 12.5, 0);
      for (const e of [-9.5, 1, 11.5]) { const q: P = [mid[0] + u[0] * e, mid[1] + u[1] * e]; prism(rect(q, u, 8.4, 19), g + 13.2, g + 15.4, { wall: Wall.PALACE, wc: CREAM, rc: WHITE, floor: 2.4 }); roof(rect(q, u, 9.6, 20), g + 15.4); }
      for (let k = 0; k < 7; k++) shade([18153 + (k % 4) * 6.4 + Math.floor(k / 4) * 2, 7022 - (k % 4) * 6.8 + Math.floor(k / 4) * 3], [-0.8, -0.6], "round", WHITE, 720 + k); }
    { const p = outline(711688949); palace(p, 8.4, 0x767c84); for (const q of p) turn(...q, [[g + 9, 1], [g + 11.5, 1], [g + 12.8, 0.1]], 0x767c84); }
    // ---- the spa: a glass roof in squares over the indoor pool, loungers round the one outside
    { const p = ccw([[18158, 7104], [18176, 7108], [18189, 7055], [18170, 7051]]); block(p, 5.4, WHITE, 0x7d8c96, { wall: Wall.GLASS }); for (let t = 0; t <= 1.001; t += 0.1) { const a: P = [18158 + 12 * t, 7104 - 53 * t], b: P = [18176 + 13 * t, 7108 - 53 * t]; rod(a, heightAt(...a) + 5.7, b, heightAt(...b) + 5.7, 0.14, 0xe9eef0); } for (const e of [0, 0.34, 0.67, 1]) { const a: P = [18158 + 18 * e, 7104 + 4 * e], b: P = [18170 + 19 * e, 7051 + 4 * e]; rod(a, heightAt(...a) + 5.7, b, heightAt(...b) + 5.7, 0.14, 0xe9eef0); } }
    // the plant room by the drive and the air coolers behind the palace
    block(ccw([[18117, 7222], [18128, 7227], [18146, 7194], [18135, 7189]]), 4.6, 0xd9d6cc, 0xb9b8b2); for (let k = 0; k < 4; k++) box(18124.5 + k * 3.9, 7217 - k * 7.4, [0.47, -0.88], 6, 7, heightAt(18130, 7205) + 4.6, heightAt(18130, 7205) + 6, plain(0x9aa0a4, 0xe3e6e6));

    // ---- the west hall: a flat red roof with three white rings and half of a fourth, a house under grass by the gate
    { const p = ccw(RINGS), z = g + 7; prism(p, g - 2, z, { wall: Wall.PALACE, wc: CREAM, rc: 0x87463e, floor: 3.5 }); for (const q of thick([...p, p[0]], 1, false)) prism(q, z, z + 0.8, plain(WHITE, WHITE));
      for (const [x, y, r, from, to] of [[18016.5, 7041, 8, 0, 360], [18022, 7011, 8.4, 0, 360], [18027.5, 6982, 8.4, 0, 360], [18028, 6958, 9, 20, 175]]) for (const q of thick(arc([x, y], r, from, to, 28), 2, false)) prism(q, z, z + 0.25, plain(0xeee8dc, 0xeee8dc)); }
    { const p = ccw([[17986, 7125], [18002, 7124], [18009, 7157], [17993, 7159]]); block(p, 5.4, CREAM, 0x6f8a4c, { wall: Wall.ARCHES, floor: 5.4 }); const z = heightAt(17997, 7141) + 5.4; for (const q of thick([...p, p[0]], 0.8, false)) prism(q, z, z + 0.7, plain(WHITE, WHITE)); plant(p, z, 2, 731); }
    block(rect([18001, 7066.5], [0.98, 0.2], 17, 6), 4, CREAM, 0xe9e2d4, { wall: Wall.GLASS });
    // the two-turreted house between the wing and the lake houses
    { const c: P = [18077, 6943], u: P = [0.96, -0.28], p = rect(c, u, 17, 13), z = heightAt(...c);
      prism(p, z - 2, z + 7.6, { wall: Wall.ARCHES, wc: WHITE, rc: 0xe9e2d4, floor: 3.8 }); prism(offset(p, 0.7), z + 7.6, z + 8, plain(WHITE, WHITE));
      for (const [e, w] of [[-4, 8], [4, 8]]) roof(rect([c[0] + u[0] * e, c[1] + u[1] * e], u, w, 11), z + 8, 0x7a5048, 0.55);
      for (const q of [[18071, 6950], [18078, 6933]] as P[]) { turn(...q, [[z, 3], [z + 12, 2.9]], WHITE); turn(...q, [[z + 10, 3.4], [z + 10.5, 3.4]], 0x8fa6b8); turn(...q, [[z + 12, 3.4], [z + 13.4, 3], [z + 14.8, 1.7], [z + 15.6, 0.15], [z + 17, 0.06]], 0x6e747e, Tex.LEAD); }
      slats(rect([18087, 6938], u, 7, 14), 3.2, WHITE, 1.2); for (let k = 0; k < 8; k++) table([18084 + (k % 3) * 3.4, 6930 + Math.floor(k / 3) * 4.6], 0xf4f0e6, 0.3 * k); }

    // ---- the pools: mosaic on their floors, the island's bridges, white tents along the water
    for (const p of MOSAIC) { const z = heightAt(...p[0]); prism(ccw(p), z - 0.6, z + 0.08, { roof: Roof.PLAIN, wc: 0x2f8fc4, rc: 0x2f94c8 }); }
    // the Galata bridge: an arch of dark timber and iron from bank to bank, forked at its ends under white sails
    { const l: P[] = [[18078, 7027], [18086, 7032], [18096, 7034.5], [18108, 7036], [18118, 7038.5], [18126, 7042.5]], total = lengthOf(l);
      walk(l, 1.4, 0.7, (x, y, dx, dy, d) => { const h = g + 0.4 + Math.sin((d / total) * Math.PI) * 4.6; box(x, y, [dx, dy], 1.7, 6, h, h + 0.55, plain(0x7c3a30, 0xc7a47e)); for (const e of [-3, 3]) { box(x - dy * e, y + dx * e, [dx, dy], 1.55, 0.3, h + 0.55, h + 1.1, plain(0x6d332c, 0x8a5a4a)); box(x - dy * e, y + dx * e, [dx, dy], 0.22, 0.22, h + 0.55, h + 1.9, plain(0x3c3636, 0x3c3636, air)); box(x - dy * e, y + dx * e, [dx, dy], 1.55, 0.12, h + 1.75, h + 1.9, plain(0x3c3636, 0x3c3636, air)); } });
      for (const q of [[18087, 7032.4], [18117, 7038]] as P[]) turn(...q, [[g - 0.5, 1.2], [g + 2, 1.2]], 0x7c3a30);
      for (const t of [[[18072, 7036], [18086, 7030], [18076, 7019]], [[18118, 7044], [18131, 7047], [18127, 7032]]] as P[][]) canopy(ccw(t), 5.2, WHITE, { roof: Roof.TENT, slope: 0.6 }); }
    footbridge([18099, 6940], [18117, 6949], 3, 0.9, 0x9a5a44, 0x4a3a36); footbridge([18160, 6939], [18176, 6939], 3, 0.8, 0x9a5a44, 0x4a3a36);
    for (const [a, b] of [[[18048, 7081], [18063, 7083]], [[18064, 7013], [18080, 7018]], [[18140, 7028], [18153, 7037]], [[18173, 6982], [18187, 6989]]] as P[][]) footbridge(a, b, 2.6, 0.7, 0xf0ebdf);
    // the boardwalk from the island to the north bank, the great white umbrella of the sun deck
    for (const q of thick([[18139, 6966], [18128, 6976], [18125, 6988], [18127, 7002], [18134, 7014], [18141, 7024]], 2.6, false)) prism(q, g - 0.5, g + 0.5, plain(0x8a5a40, 0xb98a68));
    for (const [x, y, w, h] of [[18123.5, 7006, 7.5, 12], [18135, 7005, 7.5, 5.6]]) prism(rect([x, y], [0.93, 0.37], w, h), g - 0.5, g + 0.35, plain(0x8a5a40, 0xc4a283));
    turn(18135.5, 6989, [[g, 0.3], [g + 4.2, 0.25]], 0xd9d4ca); turn(18135.5, 6989, [[g + 3.5, 7.6], [g + 4.1, 7.3], [g + 5.8, 0.2]], WHITE);
    for (let k = 0; k < 6; k++) table([18122 + (k % 3) * 3.4 - Math.floor(k / 3), 6983 + Math.floor(k / 3) * 6], 0xf4f0e6, k);
    { const TO: P = [-0.7, -0.7];
      for (const [i, q] of ([[18121.5, 7010], [18121, 7005.5], [18120.5, 7001], [18133, 7006.5], [18137.5, 7008.5], [18130.5, 7024.5], [18134.5, 7021], [18142, 7018], [18146, 7014.5], [18150, 7011], [18154, 7007], [18157.5, 7003], [18160, 6998.5]] as P[]).entries()) shade(q, TO, "cabana", WHITE, 740 + i);
      // cabanas down the east side of the long pool and on both banks of the lagoon
      walk([[18112.5, 7105], [18127, 7052]], 4.3, 1, (x, y, _dx, _dy, d) => shade([x, y], [-0.97, -0.25], "cabana", WHITE, 760 + Math.round(d)));
      walk([[18112, 6915], [18124, 6907], [18138, 6892], [18148, 6875]], 5.2, 1, (x, y, dx, dy, d) => shade([x - dy * 0.6, y + dx * 0.6], [-dy, dx], "cabana", WHITE, 790 + Math.round(d)));
      walk([[18174.6, 6884], [18170.6, 6916], [18169.4, 6968]], 6, 2, (x, y, _dx, _dy, d) => shade([x, y], [-1, 0], "cabana", WHITE, 820 + Math.round(d))); }
    // the swim-up terraces along the canal under both wings: low hedges between them, loungers on each
    for (const [l, side] of [[[[18045, 7118], [18089, 6934]], 1], [[[18123, 7130], [18147, 7039]], -1]] as [P[], number][]) {
      const u = unit(l[0], l[1]), n: P = [u[1] * side, -u[0] * side];
      walk(l, 6.2, 3, (x, y, _dx, _dy, d) => { if (Math.abs(y - 7081) < 5 || Math.abs(y - 7014) < 5) return; const c: P = [x + n[0] * 3.6, y + n[1] * 3.6], z = heightAt(...c); box(c[0] + u[0] * 3, c[1] + u[1] * 3, n, 4.6, 0.7, z, z + 1, plain(0x4f7a3a, 0x5f8c46)); for (const e of [-1, 1]) s.lounger([c[0] + u[0] * e, c[1] + u[1] * e], [-n[0], -n[1]], hash(Math.round(d), e) < 0.6 ? WHITE : 0xd9c8ae); });
    }
    crowd(ccw([[18068, 7092], [18062, 7060], [18080, 7020], [18070, 7095]]), 8, 76); crowd(ccw([[18094, 6940], [18100, 6965], [18106, 6980], [18092, 6994], [18086, 6980]]), 8, 77); crowd(ccw([[18100, 6910], [18150, 6852], [18190, 6865], [18162, 6862], [18112, 6912]]), 14, 78);

    // ---- the Maiden's Tower, copied from the one in the Bosphorus: a stone shaft, the gallery, the eight-sided room, the dome, the lantern, the spike
    { const c: P = [18123.5, 6950], u: P = [0.81, -0.586], n: P = [0.586, 0.81], z = heightAt(...c), corner = (e: number, f: number, r: number): P => [c[0] + u[0] * e * r + n[0] * f * r, c[1] + u[1] * e * r + n[1] * f * r], ALL: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      // its house with the tiled roof, towards the south-east, and the low wing at the end of it
      const wing = rect([18141.5, 6948], u, 27, 13);
      prism(wing, z - 2, z + 12.5, { wall: Wall.PALACE, wc: STONE, rc: 0xe9e2d4, floor: 4.1 }); prism(offset(wing, 0.5), z + 12.5, z + 13, plain(TRIM, TRIM)); roof(offset(wing, 0.3), z + 13, TILE, 0.3); box(18140, 6949, u, 18, 5.6, z + 14, z + 15.2, plain(WHITE, 0xf1ede2));
      prism(rect([18155, 6938.5], u, 9, 11), z - 2, z + 7, { wall: Wall.PALACE, wc: STONE, rc: 0xe9e2d4, floor: 3.5 }); roof(rect([18155, 6938.5], u, 10, 12), z + 7, TILE, 0.34);
      prism(rect(c, u, 11.4, 11.4), z - 2, z + 29, { wall: Wall.PALACE, wc: STONE, rc: 0xe9dcc4, floor: 4.6 });
      for (const [e, f] of ALL) rod(corner(e, f, 5.8), z, corner(e, f, 5.8), z + 29, 0.45, TRIM);
      for (const h of [14, 29]) prism(rect(c, u, 12.2, 12.2), z + h - 0.6, z + h, plain(TRIM, STONE));
      prism(rect(c, u, 13.4, 13.4), z + 29, z + 29.7, plain(TRIM, 0xcdbfa8));
      for (const [e, f] of ALL) rod(corner(e, f, 6.6), z + 29.7, corner(e, f, 6.6), z + 31, 0.14, DARK);
      for (let k = 0; k < 4; k++) { const [a, b] = [ALL[k], ALL[(k + 1) % 4]]; rod(corner(...a, 6.6), z + 31, corner(...b, 6.6), z + 31, 0.14, DARK); }
      prism(ccw(arc(c, 5, 9, 324, 7)), z + 29.7, z + 36.5, { wall: Wall.PALACE, wc: WHITE, rc: 0xe9e2d4, floor: 5.4 });
      turn(...c, [[z + 36.5, 5.9], [z + 37.2, 5.9]], TRIM);
      turn(...c, [[z + 37.2, 5.4], [z + 39.2, 5.2], [z + 41.4, 4], [z + 42.8, 2.4], [z + 43.4, 1.6]], 0x66524e, Tex.LEAD);
      turn(...c, [[z + 43.4, 3], [z + 43.9, 3]], DARK); turn(...c, [[z + 43.9, 2], [z + 46.6, 2]], CREAM); turn(...c, [[z + 46.6, 2.5], [z + 47.4, 1.9], [z + 48.6, 0.4], [z + 50.2, 0.16], [z + 56, 0.07]], DARK, Tex.LEAD);
      // the white pergola over the water on its south-west side, tables and parasols round it
      slats(rect([18126.5, 6934], u, 24, 7), 3.2, WHITE, 1.1); for (let k = 0; k < 7; k++) table([18118 + k * 3.2, 6940.5 - k * 2.3], 0xf4f0e6, 0.6);
      for (const [i, q] of ([[18151, 6962], [18156, 6957], [18160, 6950], [18162, 6942], [18158, 6934], [18151, 6930], [18143, 6928], [18133, 6972], [18122, 6970]] as P[]).entries()) turn(...q, [[heightAt(...q), 0.09], [z + 2.3, 0.09], [z + 2.4, 1.6], [z + 3.1, 0.1]], i % 2 ? 0xe9dcc0 : 0xd9c8a8);
      for (const q of [[18117.5, 6948], [18147, 6970], [18164, 6946]] as P[]) { box(...q, u, 3, 3, z, z + 1.6, plain(WHITE, WHITE)); box(...q, u, 1.6, 1.6, z + 1.6, z + 1.9, plain(0x3a4248, 0x3a4248)); }
    }

    // ---- the fifteen lake houses: two floors of white balconies under deep tiled roofs; the six villas of the east side, a little higher
    for (const [ids, h] of [[VILLAS, 6.6], [EAST_VILLAS, 7.8]] as [number[], number][]) for (const id of ids) {
      const p = outline(id), m: P = [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length], z = heightAt(...m);
      prism(p, z - 2, z + h, { wall: Wall.BALCONY, wc: WHITE, rc: CREAM, floor: h / 2 });
      prism(offset(p, 0.7), z + h / 2 - 0.2, z + h / 2 + 0.1, plain(WHITE, WHITE));
      prism(offset(p, 1), z + h, z + h + 0.35, plain(WHITE, WHITE)); roof(offset(p, 0.9), z + h + 0.35, TILE, 0.4);
      box(...m, unit(p[0], p[1]), 2.6, 2, z + h + 1.5, z + h + 3, plain(WHITE, 0xe9e2d4));
    }
    // a white garden house between the villas, gazebos, parasols round the pools
    canopy(rect([18067, 6867], [0.8, 0.6], 8, 8), 3.4, WHITE, { roof: Roof.TENT, slope: 0.4 });
    for (const [x, y] of [[18048, 6935], [18214, 6931], [18258, 6928]]) { const p = arc([x, y], 2.6, 0, 300, 5), z = heightAt(x, y); for (const q of p) rod(q, z, q, z + 3, 0.14, WHITE); turn(x, y, [[z + 3, 3.2], [z + 3.4, 3], [z + 5, 0.15]], 0xd9cdb8); }
    for (const [i, q] of ([[18093, 6846], [18106, 6851], [18116, 6843], [18112, 6830], [18102, 6822], [18089, 6826], [18060, 6863], [18066, 6853], [18218, 6948], [18214, 6961], [18232, 6968], [18236, 6948], [18147, 6823], [18114, 6799]] as P[]).entries()) shade(q, SEA, "round", WHITE, 850 + i);

    // ---- the domed mansion: three floors with round balconies, a dark dome, its colonnaded pool, two round kiosks, a store by the road
    { const z = heightAt(18236, 6896), low = outline(711688950), mid = rect([18235, 6900], [1, 0.05], 25, 21), up = rect([18235.5, 6899], [1, 0.05], 17, 14);
      prism(low, z - 2, z + 5.4, { wall: Wall.PALACE, wc: CREAM, rc: 0xd9d4c8, floor: 4.6 }); prism(offset(low, 0.7), z + 5.4, z + 6, plain(WHITE, 0xd9d4c8));
      prism(mid, z + 6, z + 11, { wall: Wall.PALACE, wc: CREAM, rc: 0xc9c6bd, floor: 5 }); prism(offset(mid, 0.8), z + 11, z + 11.6, plain(WHITE, 0xc9c6bd));
      prism(up, z + 11.6, z + 15.4, { wall: Wall.PALACE, wc: CREAM, rc: 0xb9b8b2, floor: 3.8 }); prism(offset(up, 0.6), z + 15.4, z + 16, plain(WHITE, 0xc9c6bd));
      prism(ccw(arc([18235, 6880], 6.4, 180, 360, 14)), z - 2, z + 11, { wall: Wall.PALACE, wc: CREAM, rc: 0xd9d4c8, floor: 5.4 }); for (const h of [5.4, 11]) prism(ccw(arc([18235, 6880], 7.2, 180, 360, 14)), z + h, z + h + 0.6, plain(WHITE, WHITE));
      turn(18235.5, 6897, [[z + 16, 5], [z + 18, 5]], CREAM); dome(18235.5, 6897, z + 18, 4.6, 0x5a5f68);
      for (let a = -12; a <= 12; a += 3) turn(18235 + a, 6889.4, [[z + 11.6, 0.25], [z + 12.8, 0.15], [z + 13, 0.3]], WHITE); }
    for (const q of arc([18243.5, 6871], 17, 215, 325, 8)) { const z = heightAt(...q); turn(...q, [[z, 0.35], [z + 3.2, 0.3]], WHITE, Tex.FLUTES); turn(...q, [[z + 3.2, 0.6], [z + 3.8, 0.5]], WHITE); }
    for (const q of [[18219.5, 6871], [18263.5, 6872]] as P[]) { const z = heightAt(...q); for (const p of arc(q, 2.6, 0, 300, 5)) rod(p, z, p, z + 3.6, 0.2, WHITE); turn(...q, [[z + 3.6, 3.2], [z + 4.2, 3.2]], WHITE); turn(...q, [[z + 4.2, 3], [z + 6, 1.8], [z + 7, 0.2], [z + 8, 0.08]], 0x5a5f68, Tex.LEAD); }
    block(ccw([[18276, 6852], [18286, 6852], [18290, 6877], [18280, 6878]]), 4, 0xd9d6cc, 0x9aa0a4, { roof: Roof.METAL });

    // ---- the head of the fountain basin: a domed kiosk and a two-roofed pavilion; the mosaic on its floor; the tall white sails at its foot
    { const c: P = [18184, 6842.5], z = heightAt(...c); turn(...c, [[z, 5.4], [z + 0.9, 5.4]], 0xe4dccc); for (const q of arc(c, 4.4, 0, 315, 7)) turn(...q, [[z + 0.9, 0.28], [z + 4.6, 0.22]], WHITE); turn(...c, [[z + 4.6, 5.2], [z + 5.3, 5.2]], WHITE); dome(...c, z + 5.3, 4.6, 0x4e4a52); }
    { const c: P = [18170, 6841], u: P = [0.93, 0.37], z = heightAt(...c); prism(rect(c, u, 15, 9), z - 1, z + 1, plain(0xe4dccc, 0xc9a98c)); for (const e of [-3.8, 3.8]) { const q: P = [c[0] + u[0] * e, c[1] + u[1] * e]; for (const p of rect(q, u, 6, 6)) rod(p, z + 1, p, z + 4.4, 0.2, WHITE); roof(rect(q, u, 7, 8), z + 4.4, 0xa9785c, 0.6); } }
    { const z = heightAt(18192, 6794), line = (l: P[]) => { for (const q of thick(l, 0.6, false)) prism(q, z - 0.3, z + 0.08, plain(0x5f7480, 0x6c828c)); };
      const c: P = [18191, 6793]; for (const r of [11.5, 8, 4.5, 1.6]) line(arc(c, r, 0, 360, 30));
      for (const e of [-1, 1]) { const u: P = [-0.345 * e, 0.94 * e]; for (const k of [0, 1]) { const m: P = [c[0] + u[0] * (17 + k * 11), c[1] + u[1] * (17 + k * 11)]; for (const f of [-1, 1]) line(Array.from({ length: 9 }, (_, i): P => { const t = (i / 8) * 2 - 1, w = (1 - t * t) * 3.2 * f; return [m[0] + u[0] * t * 5.5 - u[1] * w, m[1] + u[1] * t * 5.5 + u[0] * w]; })); } }
      for (const q of [[18179, 6798], [18186, 6782], [18200, 6803], [18203, 6788], [18193, 6772], [18181, 6818], [18208, 6766]] as P[]) fountain(q, 1); }
    for (const [x, y, r, h] of [[18203.5, 6752.5, 9, 13], [18209, 6741, 7.5, 9.5]]) { const z = heightAt(x, y); for (const q of arc([x, y], r, 30, 330, 5)) rod(q, z, q, z + 3.6, 0.16, 0xd9d4ca); turn(x, y, [[z + 3.4, r], [z + 4.6, r * 0.62], [z + 7, r * 0.28], [z + h - 1.5, 0.35], [z + h, 0.08]], 0xf6f2e8); }

    // ---- the restaurants behind the beach: tiled and grey roofs, the open-air dining deck, the white tent roof, the show's steel frame
    for (const [id, h, rc, wc] of [[1023908182, 5, 0xc89a72, WHITE], [1023908183, 4.6, 0xc49c7a, WHITE], [1023908184, 7.4, 0x9ea4aa, 0xc8785a], [1023908181, 4.4, 0xc49c7a, WHITE], [1023908180, 4.4, 0x6f5a50, CREAM]]) {
      const p = outline(id), z = heightAt(...p[0]); prism(p, z - 2, z + h, { wall: Wall.ARCHES, wc, rc, floor: h }); prism(offset(p, 0.6), z + h, z + h + 0.4, plain(WHITE, WHITE)); roof(offset(p, 0.4), z + h + 0.4, rc, 0.3);
    }
    { const u: P = [0.87, 0.5], c: P = [18158, 6772]; for (const e of [-5, 5]) for (const f of [-5.6, 0, 5.6]) canopy(rect([c[0] + u[0] * e - u[1] * f, c[1] + u[1] * e + u[0] * f], u, 9.4, 5.4), 4, WHITE, { roof: Roof.TENT, slope: 0.55 }); }
    for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) { const q: P = [18133 + i * 3.6 + j * 2, 6769 - i * 0.6 - j * 3.9 + i * 1.4]; if (s.clear(...q, 1.2)) table(q, (i + j) % 3 ? 0xf1ede4 : 0x6d5a48, 0.5); }
    for (let k = 0; k < 6; k++) { const q: P = [18131 + k * 3.3, 6779.5 + k * 1.5]; box(...q, [0.91, 0.41], 2.6, 2, heightAt(...q), heightAt(...q) + 1.4, plain(WHITE, 0xf4f1ea)); }
    block(ccw([[18142, 6778], [18158, 6786], [18153, 6795], [18137, 6788]]), 1.2, 0x55504c, 0x77706a);
    { const p = rect([18147.5, 6786.5], [0.89, 0.45], 15, 8), z = heightAt(18147, 6787); for (const q of p) rod(q, z, q, z + 9.4, 0.3, 0x8e969c); for (let k = 0; k < 4; k++) for (const h of [8.4, 9.4]) rod(p[k], z + h, p[(k + 1) % 4], z + h, 0.2, 0x8e969c); canopy(p, 9.6, 0xe4e6e6, { roof: Roof.PANEL }); }
    canopy(rect([18167.5, 6714], [0.9, 0.44], 15, 9), 3.6, 0xf4f1ea, { roof: Roof.TENT, slope: 0.3 });

    // ---- the children's club: white and lilac toy castles, sheds of canvas; the water park with its yellow towers and flumes
    { const u: P = [0.48, -0.877], house = (q: P, l: number, w: number, h: number, rc: number, wc = 0xf6f1ea, slope = 0.7) => { const z = heightAt(...q), p = rect(q, u, l, w); prism(p, z - 1, z + h, { wall: Wall.ARCHES, wc, rc, floor: h }); roof(offset(p, 0.4), z + h, rc, slope); };
      const turret = (q: P, h: number, c: number) => { const z = heightAt(...q); turn(...q, [[z, 1.5], [z + h, 1.4]], 0xf6f1ea); turn(...q, [[z + h, 2], [z + h + 3, 0.12], [z + h + 4, 0.05]], c); };
      house([18137, 6704], 11, 9, 4.4, 0xb6a2c8); house([18143, 6694], 7, 10, 3.6, 0xf1ede4, 0xf1d9dc, 0.25); house([18148.5, 6684], 17, 11, 3.6, 0xd9c4a8, 0xf6f1ea, 0.25); house([18155.5, 6673], 6, 10, 3.4, 0xb8704e); house([18160, 6663], 8, 12, 3, 0xf4f2ec, 0xf6f1ea, 0.15); house([18166, 6652], 7, 12, 2.8, 0xf4f2ec, 0xf6f1ea, 0.15);
      turret([18140, 6697], 6, 0x8e6aa8); turret([18151, 6697], 5, 0xd98a9a); turret([18155, 6680], 7, 0x7a5a96); turret([18147, 6710], 5, 0xd98a9a); }
    { const z = heightAt(18181, 6684), Y = 0xf0cf4a, P2 = 0xf2e2a0;
      tower([18181.5, 6684], [0.89, 0.45], 5.4, 6.4, 0xe59a38, Y); tower([18186, 6690], [0.89, 0.45], 3.6, 5, 0, Y); tower([18177, 6679], [0.89, 0.45], 3.2, 3.8, 0, Y);
      for (const [a, b] of [[[18181.5, 6684], [18186, 6690]], [[18181.5, 6684], [18177, 6679]]] as P[][]) rod(a, z + 4.6, b, z + 3.8, 0.4, 0x2f8fc0);
      slide([[18183, 6691, 5], ...coil([18186.5, 6697.5], 3.6, 210, -1.6, 4.6, 0.4)], Y, 1.4, true); slide([[18185, 6686, 5.6], [18190, 6692, 4.4], ...coil([18193.5, 6693.5], 2.8, 90, -0.9, 3.6, 1), [18197, 6684, 0.3]], P2, 1.5);
      slide([[18184, 6682, 5.4], [18190, 6681, 4.4], [18196, 6678, 2], [18200, 6677.5, 0.3]], P2, 1.6); slide([[18179, 6678, 3.6], ...coil([18186, 6673], 3.4, 130, 1.4, 3.2, 0.5), [18194, 6676, 0.3]], Y, 1.4, true);
      slide([[18178, 6684, 6], ...coil([18173, 6686], 5, 20, 1.15, 5, 0.6), [18172, 6674, 0.3]], Y, 1.6, true); slide([[18179, 6687, 6], ...coil([18175.5, 6697], 4, -70, -1.25, 5.4, 0.4)], P2, 1.5);
      turn(18172.5, 6681, [[z + 1.4, 0.8], [z + 3.6, 1.6], [z + 5.4, 2.8]], 0xf4efdc);
      for (const [x, y, c] of [[18190, 6700, 0x3f9a4f], [18167, 6691, 0x8a4fa8], [18196, 6668, 0x3f9a4f]]) { turn(x, y, [[z, 0.25], [z + 2.4, 0.2]], 0xdfe3e4); turn(x, y, [[z + 2.2, 1.6], [z + 2.6, 1.3], [z + 3.3, 0.1]], c); }
      playground([18167, 6696], 4, 870); for (const [i, q] of ([[18165, 6699], [18171, 6703], [18178, 6708], [18184, 6710], [18168, 6665], [18164, 6672], [18161, 6678], [18205, 6682]] as P[]).entries()) shade(q, unit(q, [18182, 6686]), "round", WHITE, 872 + i);
      for (const q of [[18180, 6662], [18187, 6666], [18194, 6669], [18201, 6673]] as P[]) s.lounger(q, [-0.45, 0.89], WHITE); crowd(ccw(SPLASH), 14, 79); }

    // ---- the beach bar: round roofs of reed, a striped one, a canvas between them, little white cone tents on the lawn
    for (const [x, y, r] of [[18236.5, 6720, 8.4], [18247.5, 6708, 7.4]]) { const z = heightAt(x, y); turn(x, y, [[z, r * 0.55], [z + 3, r * 0.55]], 0xc9ab8c); for (const q of arc([x, y], r - 0.8, 0, 330, 11)) rod(q, z, q, z + 3.4, 0.14, 0x7a5a3c); turn(x, y, [[z + 3.2, r], [z + 3.6, r - 0.3], [z + 5.6, 0.3]], 0x8d7358, Tex.TILES); }
    { const z = heightAt(18247.5, 6708); for (const k of [-2.6, 2.6]) box(18247.5, 6708 + k, [1, 0.05], 8, 2, z + 4.9, z + 5.15, plain(WHITE, WHITE)); }
    canopy(ccw([[18230, 6714], [18243, 6712], [18243, 6701], [18229, 6703]]), 3.8, 0xf1eadc, { roof: Roof.TENT, slope: 0.3 });
    for (const [x, y] of [[18225.5, 6708], [18227, 6697.5], [18232, 6692.5], [18238, 6688], [18246, 6693], [18255, 6695], [18261, 6694.5]]) { const z = heightAt(x, y); turn(x, y, [[z + 1.8, 2.2], [z + 2.6, 1.3], [z + 5.2, 0.1], [z + 6, 0.05]], 0xf8f6f0); for (const q of arc([x, y], 2, 45, 315, 3)) rod(q, z, q, z + 1.9, 0.09, 0xd9d4ca); }
    // the thatched pavilions of the west beach, and the lifeguard's white hut by the walk
    for (const [i, q] of CABANAS.entries()) { cabin(q, ALONG, 3.6, THATCH); shade([q[0] + SEA[0] * 3.4, q[1] + SEA[1] * 3.4], SEA, "bare", WHITE, 880 + i); }
    block(rect([18213, 6668], ALONG, 8, 5.4), 3, WHITE, 0xf4f1ea);
    crowd(ccw([[18232, 6640], [18322, 6686], [18316, 6664], [18240, 6630]]), 26, 80); crowd(ccw([[18180, 6612], [18218, 6630], [18222, 6618], [18190, 6606]]), 8, 81);

    // ---- the scorpion pier: red-brown decks on piles, a rail round them, reed-roofed huts on every leg and claw, white parasols, four day beds
    { const p = ccw(PIER), Z = 1.6;
      prism(p, 0.8, Z, { wc: 0x8a4034, rc: 0xbd9878, roof: Roof.PLAIN });
      walk([...p, p[0]], 2.6, 1, (x, y, dx, dy) => { rod([x, y], Z, [x, y], Z + 1.1, 0.08, 0x6d4438); rod([x, y], Z + 1.05, [x + dx * 2.4, y + dy * 2.4], Z + 1.05, 0.06, 0x6d4438); });
      const hut = (q: P, u: P, l: number, w: number) => { for (const r of rect(q, u, l - 0.6, w - 0.6)) rod(r, Z, r, Z + 2.8, 0.14, 0x7a5a3c); box(...q, u, l * 0.6, w * 0.5, Z, Z + 0.7, plain(0x3f8fa0, WHITE)); prism(rect(q, u, l, w), Z + 2.7, Z + 3, { roof: Roof.HIP, slope: 0.6, wc: 0x9c8058, rc: 0xab8c60 }); };
      hut([18264, 6541.5], [0.85, 0.53], 11, 9);
      for (const [x, y, ux, uy] of [[18265.8, 6562.5, 0.87, 0.5], [18270.5, 6555.5, 0.87, 0.5], [18275, 6548.5, 0.87, 0.5], [18245, 6549.3, 0.87, 0.5], [18248.5, 6542.5, 0.87, 0.5], [18253, 6536, 0.87, 0.5]]) hut([x, y], [ux, uy], 6, 3.6);
      for (const [x, y] of [[18287.5, 6535], [18292, 6529.5], [18261.5, 6516], [18266.5, 6513.5], [18257.5, 6519], [18265, 6586], [18272, 6577.5], [18258, 6591.5]]) hut([x, y], ALONG, 4.8, 4.8);
      for (const [x, y] of [[18251.5, 6570.4], [18256.7, 6566.5], [18257.3, 6562.3], [18259.8, 6560.8], [18258, 6551.5], [18261, 6550], [18258.2, 6548], [18264.6, 6551.7], [18287.4, 6542.7], [18248, 6530], [18265, 6531], [18246, 6590.5]]) turn(x, y, [[Z, 0.08], [Z + 2.2, 0.08], [Z + 2.3, 1.3], [Z + 2.9, 0.1]], 0xf8f6f0);
      for (const [x, y] of [[18259, 6595.6], [18267.8, 6591], [18269.8, 6587.6], [18275.3, 6580], [18275, 6576.6]]) { rod([x, y], -0.4, [x, y], Z, 0.3, 0x6d4438); box(x, y, [0.87, 0.5], 3.4, 3, Z - 0.3, Z + 0.4, plain(WHITE, WHITE)); box(x, y, [0.87, 0.5], 2.4, 2, Z + 0.4, Z + 0.5, plain(0x9fd0dc, 0x9fd0dc)); }
      for (const [x, y] of [[18244, 6566], [18246, 6562], [18248, 6558], [18250, 6555], [18266, 6534], [18270, 6536.5], [18274, 6539], [18255, 6529], [18259, 6531.5], [18289, 6526], [18292.5, 6537]]) box(x, y, [0.87, 0.5], 1.9, 0.7, Z, Z + 0.45, plain(0xe3ddd0, WHITE));
      for (let k = 0; k < 14; k++) { const q: P = [18247 + hash(k, 890) * 18, 6540 + hash(k, 891) * 34]; if (hash(k, 892) < 0.8) add({ k: "limb", from: [...q, Z], to: [...q, Z + 1.7], r0: 0.34, r1: 0.2, c: k % 2 ? 0x8a5a40 : 0xd9a07a }); } }
    // a boat moored off the west beach
    box(18190, 6591, ALONG, 3.4, 1.6, 0, 0.8, plain(0xf4f4f0, 0x2f8f9a));
    // solar panels on the service roofs, the white hall behind the car park with its yard of coolers, the ramp to the cellars
    { const p = ccw([[18010, 7354], [18030, 7379], [18049, 7363], [18029, 7340]]); block(p, 6.4, 0xe9e6de, 0xf4f2ec, { roof: Roof.METAL }); block(ccw([[18004, 7350], [18011, 7357], [18017, 7350], [18010, 7343]]), 4, 0xd9d6cc, 0xc9c6bd); }
    { const p = ccw([[18037, 7338], [18057, 7354], [18068, 7340], [18048, 7324]]), z = block(p, 2.4, 0x9aa0a4, 0x8d9296); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) turn(18046 + i * 5.6 + j * 4.6, 7336 + i * 4.4 - j * 5.6, [[z + 2.4, 2], [z + 3.8, 2], [z + 4, 1.4]], 0xd9dcdb); }
    for (const q of thick([[17984, 7330], [18012, 7334]], 4, false)) prism(q, heightAt(17998, 7332) - 1, heightAt(17998, 7332) + 1.3, plain(0xe4e2da, 0x6a6c6e));
    solar(outline(1023908184), heightAt(18122, 6752) + 8.6, [0.48, -0.877], 3.4);
  },
};
