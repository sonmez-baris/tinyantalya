// IC Hotels Green Palace & Villas: terracotta roofs and square lantern towers over peach wings, villas round a swim-up lagoon by the road, river
// pools with A-frame bridges, thatched pavilions on a lily pond, an open theatre, a children's castle and tall slides, gardens of palms down to
// thatched sunshades and the pier. Layout from satellite images of 2026, looks from the hotel's and travel agents' current photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { offset, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const PEACH = 0xf1d8bd, TILE = 0xd4825a, WHITE = 0xf8f6f0, TIMBER = 0x7a5236, THATCH = 0x86705a, OLIVE = 0xd8d2b8;
const SEAWARD: P = [0.49, -0.872], ALONG: P = [0.872, 0.49];
/** The lagoon among the villas, and the river of pools under the main building: upper reach, the bend below the bridge, the crescent, the channel
 * by the terrace, the round-headed pool, the great lake with its island and the dark-tiled pool with the white horseshoe. */
const LAGOON = curve([[17004, 6518], [17011, 6520.5], [17018, 6520], [17023, 6522], [17029, 6525], [17035, 6528], [17036.5, 6534], [17034, 6539], [17041, 6542], [17047, 6539.5], [17050.5, 6534.5], [17054, 6527],
  [17059, 6524], [17062.5, 6520], [17066, 6517], [17068, 6513], [17061, 6510], [17051, 6509.5], [17044, 6509], [17035, 6507], [17030, 6503], [17027, 6498], [17022, 6494], [17015, 6493.5], [17010.5, 6497.5], [17007.5, 6504], [17007, 6510], [17004, 6514]], 3);
const UPPER = curve([[17049, 6449], [17054.2, 6447], [17058.4, 6443.5], [17065, 6442.5], [17067, 6434], [17064, 6429], [17063, 6423], [17062.5, 6420], [17056.5, 6417.5], [17053, 6419], [17051.7, 6421.5], [17053, 6427], [17051.7, 6432], [17051.7, 6437], [17053, 6440], [17050, 6442], [17048.5, 6445]], 3);
const BEND = curve([[17055, 6407.5], [17059.5, 6409.5], [17062, 6412], [17065, 6416.5], [17068.5, 6416.5], [17073.5, 6413], [17079, 6407.5], [17084, 6400], [17085, 6396.5], [17080, 6394], [17073.5, 6394], [17068.5, 6391], [17064, 6389], [17062.5, 6394], [17061, 6399.5], [17058.5, 6404], [17055, 6407]], 3);
const CRESCENT = curve([[17018, 6416], [17021.7, 6415.8], [17022.5, 6411], [17024, 6408], [17029, 6407.5], [17031, 6401.5], [17034, 6397.5], [17040, 6397], [17042.5, 6399.5], [17045.8, 6401.5], [17048, 6396.5], [17049.5, 6392.5], [17049.2, 6387.5], [17046.5, 6382.5], [17043.5, 6379], [17039, 6377.5], [17034, 6378], [17027.5, 6380], [17022.5, 6386.5], [17019, 6395], [17017.5, 6403]], 3);
const CHANNEL = curve([[17091.7, 6376], [17097.5, 6379], [17100.5, 6372.5], [17101, 6366], [17098, 6361], [17094, 6356], [17089, 6353], [17084, 6352.5], [17086, 6356], [17090, 6359], [17090.5, 6364], [17090, 6372]], 4);
const HEAD = curve([[17043, 6346], [17044, 6350], [17047.5, 6354], [17053.5, 6356.5], [17057.5, 6355], [17056.5, 6350], [17054, 6346], [17057.5, 6342.5], [17060, 6340], [17062.5, 6338], [17060, 6338], [17056, 6338.3], [17049, 6338.3], [17045, 6341]], 3);
const LAKE = curve([[17061.5, 6338], [17059, 6335], [17057, 6329], [17057, 6323], [17059, 6318], [17063, 6312], [17070, 6308.5], [17071.5, 6303.5], [17075, 6298.5], [17079, 6297.5], [17080.5, 6301.5], [17079, 6307], [17077, 6310], [17078, 6314], [17082, 6315], [17087, 6318], [17093, 6317], [17097.5, 6320],
  [17096.5, 6323.5], [17092, 6325], [17091, 6329], [17091.5, 6332.5], [17089, 6335], [17087, 6340], [17084, 6344], [17082, 6349], [17078, 6346.5], [17076.5, 6340], [17076.5, 6335], [17074, 6332.5], [17070, 6332.5], [17067, 6333], [17065, 6337]], 3);
const ISLAND = curve([[17075.5, 6324], [17077.5, 6328], [17080.5, 6331.5], [17084.5, 6331.5], [17086, 6329], [17084, 6325.5], [17082.5, 6322], [17082, 6318.5], [17079, 6318], [17076.5, 6320]], 3);
const DARK: P[] = ccw([[17105, 6305.5], [17116, 6305.5], [17116, 6300.5], [17118.8, 6300], [17118.8, 6293], [17111, 6293], [17111, 6272], [17101.7, 6272], [17101.7, 6270.7], [17100, 6269], [17096.7, 6269], [17094, 6270.7], [17093.8, 6272], [17084.2, 6272], [17084.2, 6283.5], [17098.5, 6283.5], [17099, 6288.5], [17101.2, 6288.8], [17101.2, 6300], [17105, 6300]]);
const ROUND_POOL: P = [17240, 6170];
/** The wings of the main building: the two by the lagoon, the two towards the sea. */
const WINGS: [P[], number][] = [
  [[[17028.9, 6470.5], [17040.1, 6451.2], [17092.9, 6481.7], [17081.6, 6501]], 19], [[[17071.3, 6469.3], [17097.4, 6424.4], [17117, 6435.8], [17091, 6480.6]], 19],
  [[[17132, 6362], [17152.6, 6327], [17176, 6340.7], [17151, 6384]], 16], [[[17170.3, 6350.5], [17197.6, 6303.4], [17217.9, 6315.2], [17190.6, 6362.3]], 19],
];
/** Villa houses round the lagoon, and how each row is turned. */
const VILLAS: [number, number, P][] = [
  [16981, 6525, ALONG], [16986, 6519, ALONG], [16990, 6531.5, ALONG], [16995, 6523.5, ALONG], [16999, 6529, ALONG], [17002.5, 6520.5, ALONG], [17008, 6532, ALONG], [17012.5, 6524.5, ALONG], [17017, 6529.5, ALONG], [17022, 6523, ALONG], [17025.5, 6535, ALONG], [17032, 6527, ALONG],
  [17025, 6544.5, ALONG], [17031, 6540, ALONG], [17035, 6550.5, ALONG], [17040.5, 6554, ALONG], [17043, 6545, ALONG], [17048, 6557, ALONG], [17052, 6550.5, ALONG],
  [16985.5, 6505, SEAWARD], [16991, 6509.5, SEAWARD], [16993.5, 6500, SEAWARD], [17000.5, 6497, SEAWARD], [16993, 6493.5, SEAWARD], [16999, 6485, SEAWARD], [17006, 6489, SEAWARD], [17006.5, 6482, SEAWARD], [17003.5, 6476, SEAWARD], [17012.5, 6475, SEAWARD],
  [17055.5, 6534.5, SEAWARD], [17063, 6537, SEAWARD], [17068.5, 6530.5, SEAWARD], [17061, 6524.5, SEAWARD], [17073, 6525.5, SEAWARD], [17066, 6519, SEAWARD], [17076, 6517, SEAWARD], [17070.5, 6512.5, SEAWARD],
];
/** The curved arcade of the pool restaurant. */
const ARCADE: P[] = [[17111.5, 6362.5], [17115.5, 6358.5], [17120, 6355], [17126, 6351.7], [17131.7, 6347.5], [17138.3, 6341.7], [17143.3, 6335], [17147.5, 6329], [17152.5, 6327], [17157.5, 6327.5], [17161.7, 6330.4], [17163.5, 6336]];
/** The walk from the theatre to the sea between two rows of palms, and the lane along the fence. */
const WALK: P[] = [[17131, 6247], [17150, 6228], [17163, 6214], [17180, 6200], [17196, 6189], [17210, 6174], [17224, 6157], [17239, 6141], [17250, 6124], [17253, 6108], [17259, 6092], [17265, 6083]];
const LANE: P[] = [[17103, 6545], [17130, 6502], [17153, 6465], [17170, 6430], [17183, 6400], [17198, 6377], [17216, 6348], [17236, 6317], [17250, 6290], [17258, 6266], [17268, 6240], [17280, 6222], [17296, 6202], [17312, 6180], [17328, 6152], [17336, 6140]];
const PIER_HEAD: P[] = ccw([[17296, 6017.5], [17308, 6023.5], [17313, 6014], [17301.5, 6007]]), PIER: P[] = ccw([[17266.3, 6076], [17270.5, 6078.5], [17305.3, 6020], [17301, 6017.5]]);

export const green: Resort = {
  name: "IC Green Palace", zone: ZONES.green,
  decks: [
    { p: ccw([[17070, 6445], [17110, 6425], [17135, 6370], [17120, 6300], [17120, 6265], [17080, 6265], [17050, 6310], [17015, 6385], [17015, 6440], [17045, 6458]]) },
    { p: rect([17036, 6520], ALONG, 80, 56) }, { p: ccw([[17155, 6262], [17215, 6262], [17275, 6235], [17280, 6170], [17215, 6160], [17160, 6225]]) },
  ],
  pools: [
    { p: LAGOON }, { p: UPPER }, { p: BEND }, { p: CRESCENT }, { p: CHANNEL }, { p: HEAD }, { p: LAKE }, { p: DARK },
    { p: rect([17068.5, 6275], [1, 0], 3.4, 3.8), c: C.AZURE },
    // the children's two shallow pools, the splash pool under the slides
    { p: ccw([[17180, 6244], [17187, 6252.5], [17196.5, 6241], [17194, 6229], [17188, 6224.5], [17180.5, 6227], [17178.5, 6236]]), c: C.AZURE },
    { p: curve([[17193.5, 6250], [17201, 6254], [17210, 6251.5], [17208.5, 6246], [17198.5, 6245.5]], 4), c: C.AZURE },
    { p: ccw([[17217, 6182], [17224.5, 6193], [17237.5, 6186.5], [17231, 6173.5]]) },
    // the pool of the big villa by the lawn
    { p: ccw([[16979.3, 6409.3], [16992.1, 6413.6], [16995.4, 6403.6], [16982.1, 6400.7]]), c: C.AZURE },
  ],
  courts: [
    { kind: "tennis", at: [17276.8, 6187], u: [0.45, -0.893], l: 33, w: 17 }, { kind: "tennis", at: [17293.5, 6154.5], u: [0.45, -0.893], l: 33, w: 17 },
    { kind: "basket", at: [17293.5, 6193], u: [0.45, -0.893], l: 15, w: 9.5 }, { kind: "football", at: [17310.3, 6165], u: [0.47, -0.883], l: 36, w: 16, fence: 3.4 },
  ],
  lots: [{ l: [[17096.5, 6535], [17116.5, 6505]] }, { l: [[17133, 6479], [17144, 6461]] }, { l: [[17152, 6448], [17163, 6428]], full: 0.6 }],
  edges: [
    { l: [[16949, 6522], [17046, 6572]], kind: "wall", h: 2, c: 0xe9e0cc }, { l: [[16952, 6519], [17045, 6567]], kind: "hedge", h: 2.6, w: 2 }, { l: [[17084, 6590], [17089, 6593]], kind: "wall", h: 2, c: 0xe9e0cc },
    { l: [[16948, 6521], [16989, 6445], [16975, 6416], [17003, 6335], [17076, 6196], [17125, 6161], [17176, 6067]], kind: "fence", h: 1.9 },
    { l: [[16992, 6445], [16978, 6416], [17006, 6335], [17079, 6197], [17127, 6163], [17175, 6074]], kind: "hedge", h: 1.6, w: 1.5 },
    { l: [[17174, 6073], [17180, 6077], [17250, 6116]], kind: "hedge", h: 1 }, { l: [[16977.5, 6407.5], [16981, 6399], [16996, 6402.5], [16993, 6415]], kind: "wall", h: 1.8, c: WHITE },
  ],
  rows: [
    // loungers round the pools, green parasols here and there
    { l: [[17017.5, 6412], [17016, 6398], [17021, 6383], [17031, 6374], [17044, 6374]], side: -1, step: 3.6, kind: "bare" }, { l: [[17040, 6357], [17045, 6343], [17054, 6330], [17056, 6318]], side: -1, kind: "bare", step: 2.8 },
    { l: [[17056, 6316], [17066, 6303], [17071, 6292], [17081, 6281]], side: -1, c: 0x3f7a5a, step: 4.4 }, { l: [[17070, 6438], [17069, 6426], [17074, 6418], [17082, 6411]], c: WHITE, step: 4.4 },
    { l: [[17098, 6314], [17106, 6308], [17117, 6308]], c: WHITE }, { l: [[17121, 6296], [17114, 6283], [17114, 6271]], side: -1, c: WHITE }, { l: [[17082, 6286], [17081, 6270], [17092, 6265], [17108, 6265]], side: -1, kind: "bare", step: 3 },
    { l: [[17181, 6255], [17190, 6259], [17200, 6260], [17212, 6257]], kind: "bare", step: 2.6 }, { l: [[17163, 6221], [17176, 6219], [17190, 6222]], side: -1, kind: "bare", step: 2.6 }, { l: [[17219, 6168], [17231, 6163], [17242, 6162]], side: -1, kind: "bare", step: 2.6 },
  ],
  fields: [
    { p: ccw([[17173, 6036], [17217, 6061.5], [17249, 6062], [17252, 6054], [17190, 6017]]), u: ALONG, dx: 4, dy: 4.2, kind: "thatch", c: 0x9a7e5c },
    { p: ccw([[17274, 6094], [17300, 6110], [17337, 6120], [17347, 6108], [17293, 6073], [17281, 6073]]), u: ALONG, dx: 4, dy: 4.2, kind: "thatch", c: 0x9a7e5c },
  ],
  piers: [{ p: PIER, rail: true }, { p: PIER_HEAD, rail: true }],
  lamps: [WALK, LANE.slice(0, 10), [[17021, 6436], [17013, 6412], [17014, 6390], [17036, 6360], [17052, 6322], [17072, 6288], [17080, 6262]], [[17150, 6370], [17168, 6380], [17190, 6390]], [[17152, 6179], [17170, 6150], [17196, 6128], [17202, 6092], [17216, 6074]]],
  palmRows: [
    WALK.slice(0, 9).map(([x, y]): P => [x - 4.5, y - 3.5]), WALK.slice(1, 9).map(([x, y]): P => [x + 4.5, y + 3.5]),
    [[17089, 6545], [17105, 6520], [17122, 6490], [17132, 6466], [17134, 6446]], [[17025, 6380], [17016, 6396], [17015.5, 6412]], [[17112, 6318], [17124, 6304], [17127, 6292]], [[17216, 6162], [17236, 6150], [17252, 6145]],
  ],
  tree: (x, y, r, k) => (y < 6062 ? null : y < 6150 ? (k < 0.7 ? "palm" : "pine") : k < 0.16 && r < 3.4 ? "palm" : k < 0.78 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    // the drive from the gate to the porch, the forecourt, the service corner
    paint(ccw([[17072, 6560], [17082, 6580], [17090, 6590], [17098, 6578], [17088, 6560], [17102, 6543], [17118, 6520], [17137, 6492], [17150, 6470], [17158, 6448], [17166, 6436], [17158, 6426], [17140, 6440], [17132, 6462], [17120, 6492], [17100, 6515], [17082, 6537], [17068, 6556]]), C.TARMAC);
    paint(ccw([[17090, 6556], [17099, 6562], [17108, 6548], [17100, 6542]]), C.CONCRETE); paint(ccw([[17143, 6372], [17150, 6362], [17170, 6356], [17192, 6370], [17196, 6378], [17182, 6400], [17175, 6405], [17160, 6397], [17146, 6388]]), C.PLAZA);
    // lawns between the drive and the wings, the villas' terraces
    paint(ccw([[17084, 6528], [17096, 6524], [17122, 6480], [17130, 6458], [17125, 6440], [17108, 6440], [17097, 6458], [17092, 6486], [17086, 6505]]), C.LAWN);
    paint(ccw([[16979, 6530], [17000, 6541], [17028, 6550], [17045, 6562], [17058, 6556], [17052, 6540], [17078, 6530], [17082, 6512], [17068, 6507], [17062, 6512], [17036, 6503], [17022, 6488], [17020, 6470], [17008, 6466], [16996, 6480], [16980, 6500]]), C.PLAZA);
    // paving round the river pools, the grass islands left in it
    paint(ccw([[17010, 6420], [17016, 6446], [17045, 6455], [17060, 6450], [17072, 6444], [17076, 6430], [17084, 6422], [17105, 6385], [17112, 6370], [17112, 6350], [17108, 6336], [17104, 6318], [17120, 6306], [17122, 6286], [17118, 6264], [17108, 6255], [17090, 6256], [17078, 6266], [17066, 6292], [17052, 6312], [17040, 6340], [17014, 6374], [17008, 6398]]), C.KORDON);
    for (const p of [[[17033, 6440], [17047, 6440], [17049, 6424], [17040, 6416], [17026, 6420], [17022, 6432]], [[17030, 6362], [17036, 6366], [17045, 6360], [17041, 6352]], [[17048, 6372], [17054, 6374], [17060, 6364], [17053, 6360]], [[17098, 6338], [17106, 6332], [17112, 6318], [17103, 6318], [17098, 6328]], [[17079, 6288], [17090, 6298], [17096, 6292], [17088, 6282]]] as P[][]) paint(curve(p, 4), C.LAWN);
    paint(curve([[17066, 6370], [17078, 6368], [17082, 6358], [17074, 6356]], 4), C.LAWN);
    // the lily pond under the thatched pavilions, its boards, the little fountain
    const pond = curve([[17129, 6317], [17141, 6322], [17158, 6322], [17178, 6318], [17182, 6300], [17171, 6284], [17154, 6281], [17145, 6288], [17150, 6298], [17140, 6300], [17132, 6310]], 4); ring(pond, 1.4, C.RIM); paint(pond, C.POND);
    way([[17132, 6322], [17146, 6322.5], [17160, 6322], [17168, 6326]], 4, C.BOARDS); ring(arc([17123.3, 6319.6], 2.3, 0, 350, 20), 0.6, C.RIM); paint(arc([17123.3, 6319.6], 1.9, 0, 350, 20), C.WATER);
    // the children's ground in terracotta, the aquapark's paving, the theatre's yard
    paint(ccw([[17158, 6252], [17172, 6258], [17184, 6262], [17200, 6263], [17214, 6257], [17216, 6238], [17205, 6229], [17196, 6221], [17180, 6218], [17163, 6219], [17157, 6232]]), C.BRICKS);
    paint(ccw([[17186, 6212], [17202, 6228], [17214, 6252], [17248, 6254], [17272, 6232], [17268, 6200], [17258, 6170], [17246, 6160], [17228, 6158], [17212, 6170], [17196, 6188]]), C.KORDON);
    paint(ccw([[17092, 6215], [17100, 6240], [17130, 6248], [17160, 6230], [17158, 6208], [17146, 6182], [17120, 6180], [17100, 6192]]), C.KORDON);
    // the lawns towards the sea and the paths across them
    paint(ccw([[17158, 6156], [17180, 6181], [17196, 6183], [17226, 6144], [17240, 6128], [17232, 6120], [17206, 6125], [17185, 6138], [17170, 6146]]), C.LAWN);
    paint(ccw([[17130, 6158], [17166, 6147], [17186, 6134], [17198, 6120], [17196, 6085], [17182, 6073], [17166, 6090], [17150, 6120]]), C.LAWN);
    paint(ccw([[17028, 6340], [17052, 6292], [17070, 6268], [17078, 6250], [17072, 6222], [17060, 6228], [17046, 6262], [17030, 6300]]), C.LAWN);
    way(WALK, 4, C.KORDON); way(LANE.slice(0, 7), 6, C.BRICKS); way(LANE.slice(6), 4, C.KORDON);
    way([[17150, 6180], [17172, 6148], [17188, 6137], [17205, 6123], [17222, 6122], [17236, 6128], [17248, 6124]], 2.6, C.KORDON); way([[17150, 6127], [17167, 6103], [17183, 6082], [17197, 6073], [17217, 6073], [17240, 6084], [17259, 6092]], 2.6, C.KORDON);
    way([[17205, 6123], [17200, 6092], [17210, 6076]], 2, C.KORDON); way([[17120, 6182], [17142, 6158], [17153, 6135], [17166, 6108]], 3, C.KORDON); way([[17250, 6124], [17268, 6133], [17284, 6136], [17297, 6110]], 2.4, C.KORDON);
    way([[17080, 6262], [17088, 6247], [17105, 6243], [17131, 6247]], 3, C.KORDON); way([[17118, 6266], [17130, 6262], [17150, 6263], [17165, 6256]], 2.4, C.KORDON); way([[17200, 6073], [17186, 6058], [17173.5, 6048]], 2.6, C.BRICKS);
    paint(ccw([[16976, 6437], [16997, 6418], [16998, 6400], [16980, 6396], [16974, 6414]]), C.PLAZA);
    // the lawn of the beach cabanas, the yard of the beach bar
    paint(ccw([[17298, 6118], [17311, 6142], [17340, 6146], [17345, 6134], [17316, 6110]]), C.LAWN); paint(ccw([[17236, 6070], [17250, 6092], [17266, 6096], [17280, 6090], [17268, 6072], [17250, 6062]]), C.KORDON);
    paint(ccw([[17225, 6062.5], [17231, 6075.5], [17243, 6075], [17238, 6062.5]]), C.SAND); way([[17260, 6090], [17268.5, 6077]], 4, C.BOARDS);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, slats, table, heightAt, slide, coil, seats, shade, cabin, plain, lounger, fountain, crowd, playground, footbridge, parasol, flags, paint, add, palm, on, clear } = s;
    /** A hipped roof of tiles with wide eaves over an outline, from height `z`. */
    const hip = (p: P[], z: number, slope = 0.36, eaves = 0.8, c = TILE) => prism(offset(ccw(p), eaves), z, z + 0.35, { roof: Roof.HIP, slope, wc: 0xf6ead8, rc: c });
    /** A cone or dome sewn from two colours, as on circus tents. */
    const cone = (q: P, z: number, r: number, h: number, a: number, b: number) => add({ k: "lathe", x: q[0], y: q[1], prof: [[z, r], [z + 0.3, r * 0.94], [z + h, 0.1]], tex: Tex.PLAIN, c: a, seed: Math.round(q[0]), gores: [a, b, a, b, a, b, a, b] });
    // ---- the main building: peach wings of six floors, little gables along their eaves
    for (const [p, h] of WINGS) {
      const q = ccw(p), z = block(q, h, PEACH, PEACH, { wall: Wall.PALACE, floor: 3.2 }) + h; hip(q, z);
      const [a, b, c, d] = q, long = Math.hypot(b[0] - a[0], b[1] - a[1]) > Math.hypot(c[0] - b[0], c[1] - b[1]) ? [[a, b], [c, d]] : [[b, c], [d, a]];
      for (const [e, f] of long) {
        const u = unit(e, f), n: P = [u[1], -u[0]], l = Math.hypot(f[0] - e[0], f[1] - e[1]);
        for (let t = 6; t < l - 4; t += 9.5) {
          const x = e[0] + u[0] * t + n[0] * 0.4, y = e[1] + u[1] * t + n[1] * 0.4;
          box(x, y, u, 4.6, 2.6, z - 3.2, z + 0.2, { wall: Wall.PALACE, wc: 0xf8ead6, rc: PEACH, floor: 3.2 }); box(x, y, u, 5.6, 3.6, z + 0.2, z + 0.5, { roof: Roof.HIP, slope: 0.6, wc: 0xf6ead8, rc: TILE });
          for (let k = 2; k * 3.2 < h - 2; k++) box(x - u[0] * 4.75 + n[0] * 0.2, y - u[1] * 4.75 + n[1] * 0.2, u, 4.4, 1.4, z - h + k * 3.2, z - h + k * 3.2 + 0.28, plain(WHITE));   // balconies
        }
      }
    }
    // the two square towers with their open lanterns
    for (const q of [[17101, 6435], [17166, 6357]] as P[]) { const p = rect(q, SEAWARD, 9, 9), z = block(p, 26.5, PEACH, PEACH, { wall: Wall.PALACE, floor: 3.4 }) + 26.5; box(...q, SEAWARD, 10.4, 10.4, z, z + 0.6, plain(WHITE)); box(...q, SEAWARD, 7.6, 7.6, z + 0.6, z + 4.4, { wall: Wall.ARCHES, wc: 0xf6e3cc, rc: PEACH, floor: 3.8 }); hip(rect(q, SEAWARD, 8, 8), z + 4.4, 0.5, 1.2); turn(...q, [[z + 6.4, 1.3], [z + 8.6, 1.2]], 0xf6e3cc); turn(...q, [[z + 8.6, 1.9], [z + 10, 0.1]], TILE); }
    // the middle: restaurants and lobby under a great pyramid and smaller hips
    for (const [q, l, w, h, slope] of [[[17122, 6405], 34, 30, 13, 0.46], [[17106, 6419], 18, 16, 10, 0.4], [[17103, 6398], 16, 16, 9, 0.45], [[17112, 6379], 22, 17, 10, 0.4], [[17130, 6380], 24, 18, 12, 0.42], [[17139, 6412], 16, 16, 9, 0.45]] as [P, number, number, number, number][]) { const p = rect(q, SEAWARD, l, w), z = block(p, h, PEACH, PEACH, { wall: Wall.GLASS, floor: 4 }) + h; hip(p, z, slope, 1.2); }
    hip(rect([17122, 6405], SEAWARD, 12, 12), heightAt(17122, 6405) + 18, 0.55, 0);
    // the terrace along the pools, the podium under the forecourt, the porch of the front door
    { const p = ccw([[17079, 6418], [17089, 6424], [17116, 6376], [17106, 6370]]), z = block(p, 4.6, PEACH, PEACH, { wall: Wall.ARCHES, floor: 4.6 }) + 4.6; hip(p, z, 0.28, 1); }
    { const p = ccw([[17146, 6388], [17174, 6404.5], [17165, 6413], [17153, 6406]]); block(p, 4.2, PEACH, 0xc9c2b4, { wall: Wall.GLASS }); }
    { const q: P = [17152, 6422], z = heightAt(...q); for (const [e, f] of [[-8, -8], [8, -8], [-8, 8], [8, 8], [0, -8], [0, 8]]) rod([q[0] + SEAWARD[0] * e - SEAWARD[1] * f, q[1] + SEAWARD[1] * e + SEAWARD[0] * f], z - 0.2, [q[0] + SEAWARD[0] * e - SEAWARD[1] * f, q[1] + SEAWARD[1] * e + SEAWARD[0] * f], z + 6, 0.5, 0xf1d8bd); hip(rect(q, SEAWARD, 18, 18), z + 6, 0.45, 1); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q: P = [17157 + i * 8 + j * 3.4, 6379 + i * -3.5 + j * 5.6], z = heightAt(...q); if (!on(q) || !clear(...q, 0.5)) continue; rod(q, z, q, z + 1.1, 0.15, 0x4b5258); }
    // the curved arcade of the pool restaurant and the lawn it holds
    for (const q of thick(ARCADE, 7.6, false)) { const p = ccw(q), z = heightAt(17140, 6340); prism(p, z - 1.2, z + 4.2, { wall: Wall.ARCHES, roof: Roof.PLAIN, wc: PEACH, rc: TILE, floor: 4.2 }); }
    walk(ARCADE, 1.6, 0.8, (x, y, dx, dy) => { const z = heightAt(17140, 6340) + 4.2; for (const [w, h] of [[8.4, 0], [5.4, 0.45], [2.4, 0.9]]) box(x, y, [dx, dy], 1.75, w, z + h, z + h + 0.45, plain(TILE, h ? 0xc9764c : TILE, { roof: Roof.PLAIN })); });
    paint(curve([[17130, 6352], [17140, 6346], [17148, 6336], [17154, 6334], [17150, 6346], [17138, 6356]], 4), C.LAWN);
    // ---- the villas round the lagoon: two floors, a pointed roof each
    for (const [x, y, u] of VILLAS) { const p = rect([x, y], u, 6.4, 6.4), z = block(p, 6.2, OLIVE, OLIVE, { wall: Wall.PALACE, floor: 3.1 }) + 6.2; hip(p, z, 0.62, 0.6, 0xcb7450); }
    // sun decks and palm planters standing in the lagoon
    for (const [q, u] of [[[17012, 6515], SEAWARD], [[17014.5, 6503], SEAWARD], [[17031.5, 6516], SEAWARD], [[17045, 6534], ALONG], [[17047, 6526], ALONG], [[17056.5, 6516.5], SEAWARD]] as [P, P][]) { const z = heightAt(...q); box(...q, u, 6, 4.4, z - 0.2, z + 0.4, plain(TIMBER, 0xa5714a)); for (const e of [-1.1, 1.1]) lounger([q[0] - u[1] * e, q[1] + u[0] * e], u); canopy(rect([q[0] - u[0] * 2.2, q[1] - u[1] * 2.2], u, 1.8, 3.6), 2.6, 0xf4f1ea, { roof: Roof.TENT, slope: 0.3 }, TIMBER); }
    for (const q of [[17007.5, 6517.5], [17021.5, 6517], [17028, 6506.5], [17041.5, 6515], [17035.5, 6525.5]] as P[]) { const z = heightAt(...q); turn(...q, [[z - 0.2, 2], [z + 0.6, 2]], 0xe3d6bc); turn(...q, [[z + 0.6, 1.6], [z + 0.9, 1.2]], 0x4f8f4a); palm(q, 5.5); }
    for (const q of [[17041, 6503], [17049, 6505]] as P[]) fountain(q, 1.6);
    // the big villa by itself on the lawn: a long hipped roof with two small wings, loungers by its pool
    { const p = ccw([[16965.7, 6427.5], [16987.1, 6434.9], [16993.5, 6416.1], [16972.2, 6408.7]]), z = block(p, 6.4, PEACH, PEACH, { wall: Wall.PALACE, floor: 3.2 }) + 6.4; hip(p, z, 0.4, 0.9); for (const q of [[16991.5, 6425], [16970, 6416]] as P[]) { const w = rect(q, [0.945, 0.327], 6, 7), t = block(w, 3.4, PEACH, PEACH, { wall: Wall.PALACE }) + 3.4; hip(w, t, 0.4, 0.5); }
      for (let k = 0; k < 3; k++) lounger([16981.5 + k * 3.4, 6398 + k * 0.9], [-0.3, 0.954]); }
    // the gatehouse by the road: tiled hips round two glass pyramids, the barrier
    for (const [q, u, l, w] of [[[17050.5, 6564], SEAWARD, 16, 8], [[17062.5, 6575], ALONG, 9, 9], [[17066, 6565], ALONG, 8, 7], [[17076.5, 6570], SEAWARD, 15, 9]] as [P, P, number, number][]) { const p = rect(q, u, l, w), z = block(p, 5, PEACH, PEACH, { wall: Wall.ARCHES, floor: 5 }) + 5; hip(p, z, 0.55, 0.7); }
    for (const q of [[17058, 6569], [17069, 6575.5]] as P[]) prism(rect(q, ALONG, 6.5, 6.5), heightAt(...q), heightAt(...q) + 5.6, { wall: Wall.GLASS, roof: Roof.PYRAMID, slope: 0.6, wc: 0xd9e4e2, rc: 0x8fa9b0 });
    { const a: P = [17083, 6578], z = heightAt(...a); box(...a, [1, 0], 0.5, 0.5, z, z + 1.2, plain(0xd9482f)); rod(a, z + 1.1, [17091, 6582], z + 1.2, 0.12, 0xf4f4f0); }
    // the long red-roofed store beside the drive
    { const p = ccw([[17083.5, 6581], [17089.5, 6584.5], [17103, 6561], [17097, 6557.5]]), z = block(p, 4, 0xe9e0cc, 0x9a4a3a, { wall: Wall.PLAIN }); prism(offset(p, 0.3), z + 4, z + 4.3, { roof: Roof.HIP, slope: 0.3, wc: 0x9a4a3a, rc: 0x9a4a3a }); }
    // ---- the river pools: A-frame bridges of dark timber, the columned bar, the white ring, the horseshoe in the dark pool
    for (const [a, b] of [[[17056, 6414.5], [17070.5, 6420]], [[17054.5, 6340], [17063.5, 6334.5]]] as [P, P][]) {
      footbridge(a, b, 2.8, 0.8, TIMBER, TIMBER);
      const u = unit(a, b), n: P = [-u[1], u[0]], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = heightAt(...m);
      for (const e of [-1.6, 1.6]) { const top: [P, number] = [[m[0] + n[0] * e, m[1] + n[1] * e], z + 5.2]; for (const f of [-5.5, 5.5]) rod([m[0] + u[0] * f + n[0] * e, m[1] + u[1] * f + n[1] * e], z + 0.4, top[0], top[1], 0.3, TIMBER); rod([m[0] - u[0] * 2.6 + n[0] * e, m[1] - u[1] * 2.6 + n[1] * e], z + 2.9, [m[0] + u[0] * 2.6 + n[0] * e, m[1] + u[1] * 2.6 + n[1] * e], z + 2.9, 0.2, TIMBER); rod(top[0], z + 0.6, top[0], top[1], 0.2, TIMBER); }
      rod([m[0] - n[0] * 1.6, m[1] - n[1] * 1.6], z + 5.2, [m[0] + n[0] * 1.6, m[1] + n[1] * 1.6], z + 5.2, 0.25, TIMBER);
    }
    { const q: P = [17068.5, 6348], z = heightAt(...q); turn(...q, [[z, 4.4], [z + 0.6, 4.4]], 0xe3d6bc); turn(...q, [[z + 0.6, 2], [z + 1.7, 2]], TIMBER); for (let k = 0; k < 8; k++) { const w: P = [q[0] + Math.cos(k * 0.785) * 3.8, q[1] + Math.sin(k * 0.785) * 3.8]; rod(w, z, w, z + 4, 0.35, WHITE); } slats(rect(q, [0.83, -0.56], 13, 8), 4.2, TIMBER, 1.5); slats(rect([q[0] + 4, q[1] - 5], [0.83, -0.56], 8, 5), 3.2, TIMBER, 1.3); }
    { const c: P = [17099, 6342.2], z = heightAt(...c), o = arc(c, 4.6, 0, 360, 16), i = arc(c, 3.4, 0, 360, 16); for (let k = 0; k < 16; k++) { prism(ccw([o[k], o[k + 1], i[k + 1], i[k]]), z + 3.8, z + 4.5, plain(WHITE, WHITE, { airy: true })); if (k % 2 === 0) rod(arc(c, 4, k * 22.5, k * 22.5, 1)[0], z, arc(c, 4, k * 22.5, k * 22.5, 1)[0], z + 3.9, 0.3, WHITE); } palm(c, 6.5); }
    { const c: P = [17097.5, 6273.5], z = heightAt(...c), o = arc(c, 4.4, 180, 360, 9), i = arc(c, 3.2, 180, 360, 9); for (let k = 0; k < 9; k++) prism(ccw([o[k], o[k + 1], i[k + 1], i[k]]), z + 3.6, z + 4.3, plain(WHITE, WHITE, { airy: true })); for (const q of arc(c, 3.8, 180, 360, 5)) rod(q, z, q, z + 3.7, 0.36, WHITE); for (const e of [-3.8, 3.8]) rod([c[0] + e, c[1]], z + 3.9, [c[0] + e, c[1] + 6], z + 3.9, 0.45, WHITE); for (const e of [-3.8, 3.8]) rod([c[0] + e, c[1] + 6], z, [c[0] + e, c[1] + 6], z + 3.9, 0.36, WHITE); }
    for (let k = 0; k < 4; k++) paint(rect([17090 + k * 6.6, 6278], [0, 1], 9, 1.5), C.COBALT, c => c === C.WATER);
    paint(ISLAND, C.LAWN); for (const q of [[17080.5, 6327], [17079, 6321.5]] as P[]) s.tree(q, 2.6, "pine", Math.round(q[1]));
    // the round sunken bar with its white bars, the whirlpool with its hut, the loungers' tables on the terrace
    { const c: P = [17063, 6367.5], z = heightAt(...c); turn(...c, [[z, 4], [z + 0.7, 4]], 0x8a8078); turn(...c, [[z + 0.7, 3], [z + 0.75, 3]], 0x3f9ab8); for (const e of [-1.2, 1.2]) box(c[0] + e, c[1] + e * 0.6, [0.55, 0.835], 7, 0.7, z + 2.4, z + 2.8, plain(WHITE)); for (const e of [-1.2, 1.2]) rod([c[0] + e, c[1] + e * 0.6], z, [c[0] + e, c[1] + e * 0.6], z + 2.5, 0.25, WHITE); }
    cabin([17075, 6279], SEAWARD, 4, 0xa5563e, false); cabin([17056, 6376], SEAWARD, 5, THATCH, false);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const q: P = [17068 + i * 4.4 + j * 1.6, 6386 + i * 2.2 - j * 3.6]; if ((i + j * 2) % 5) { table(q, WHITE, i + j); if ((i + j) % 3 === 0) parasol(q, 0x3f7a5a, 1.7); } }
    // ---- the thatched pavilions of the à la carte restaurants on their stilts over the pond
    for (const [q, u, l, w] of [[[17137.5, 6307], SEAWARD, 19, 10], [[17149.5, 6290], [0.66, -0.75], 15, 8.5], [[17155.5, 6311], [-0.4, -0.917], 17, 9], [[17151, 6302], ALONG, 13, 12], [[17169, 6299], [-0.25, -0.968], 22, 9], [[17169.5, 6317], [0.7, 0.714], 10, 6]] as [P, P, number, number][]) {
      const p = rect(q, u, l, w), z = heightAt(...q); prism(p, z - 0.3, z + 0.7, plain(TIMBER, 0x9a6e48)); for (const c of p) rod(c, z + 0.6, c, z + 4, 0.2, TIMBER); prism(offset(p, -1.4), z + 0.7, z + 3.6, { wall: Wall.GLASS, wc: 0x9a6e48, rc: THATCH }); prism(offset(p, 1.1), z + 3.7, z + 4.1, { roof: Roof.HIP, slope: 0.78, wc: 0x6d5a48, rc: THATCH });
    }
    cabin([17122.7, 6340.5], SEAWARD, 6, 0xa58a6c, false); fountain([17174, 6311], 2);
    for (let k = 0; k < 9; k++) table([17134 + k * 3.9, 6322 + (k % 2) * 1.2], WHITE, k, TIMBER);
    slats(ccw([[17127, 6283], [17133, 6287], [17139, 6279], [17133, 6275]]), 3.4, TIMBER, 1.2); canopy(rect([17137, 6284], SEAWARD, 5, 3), 3.2, WHITE, { roof: Roof.TENT, slope: 0.5 });
    // ---- the open theatre: ranks of red seats, the stage under a broad flat roof with its lamp towers
    { const c: P = [17124, 6211], z = heightAt(...c); seats(c, 10, 29, 140, 268, 10, 0xc98a76, 0.46);
      for (const a of [160, 204, 246]) for (let k = 0; k < 10; k++) { const q = arc(c, 11 + k * 1.9, a, a, 1)[0]; box(...q, unit(c, q), 1.95, 1.4, z + 0.46 * (k + 1), z + 0.46 * (k + 1) + 0.06, plain(0xe3d6bc)); }
      const p = ccw([[17112.5, 6214], [17115.5, 6223], [17136, 6238], [17147, 6237], [17158, 6219], [17139, 6206.5], [17127, 6201], [17118, 6204]]); prism(p, z - 0.8, z + 1, plain(0x6a5e58, 0x8a6a50)); prism(ccw([[17130, 6208], [17122, 6220], [17140, 6233], [17146, 6236], [17156, 6219]]), z + 1, z + 7, { wall: Wall.PLAIN, wc: 0xd9c8a8, rc: 0xd9d0bc }); prism(offset(p, 0.6), z + 7, z + 7.7, plain(0xd9d0bc, 0xd5ccb8, { airy: true })); for (const q of p) rod(q, z, q, z + 7, 0.3, 0x9aa0a4);
      for (const q of [[17122, 6225.5], [17139, 6235.5], [17140, 6208], [17150, 6214], [17154, 6221]] as P[]) { box(...q, SEAWARD, 4, 4, z + 7.7, z + 9, plain(0xe9e2d4, 0xf4f1ea)); box(...q, SEAWARD, 2.4, 2.4, z + 9, z + 9.2, plain(0x9a968c)); }
      prism(ccw([[17106, 6197], [17120, 6190], [17122, 6196], [17108, 6202]]), z - 0.5, z + 3, plain(0x7a6a5e, 0x6d5a48)); }
    // the house of the spa and grill behind the stage, brown hipped roofs and little lanterns
    { const p = ccw([[17140, 6180], [17157, 6189], [17171, 6197], [17180, 6181], [17160, 6160], [17148, 6166]]), z = block(p, 6, 0xd9c8a8, 0x7a6a62, { wall: Wall.PALACE, floor: 3 }) + 6; for (const [q, l, w] of [[[17160, 6179], 24, 20], [[17168, 6190], 14, 13], [[17155, 6170], 13, 13]] as [P, number, number][]) hip(rect(q, SEAWARD, l, w), z, 0.45, 0.8, 0x8a7568); hip(rect([17160, 6179], SEAWARD, 8, 8), z + 4.6, 0.6, 0.4, 0x8a7568); }
    { const p = ccw([[17134, 6199], [17155, 6210], [17165, 6196], [17143, 6185]]), z = block(p, 5.4, 0xd9c8a8, 0xa89a88, { wall: Wall.GLASS }) + 5.4; for (const q of [[17142, 6196], [17147.5, 6200], [17153, 6203], [17150, 6194], [17156, 6197]] as P[]) hip(rect(q, SEAWARD, 4, 4), z, 0.6, 0.3, 0x8a7568); }
    // ---- the children's water garden: a striped play castle, splash pads in violet and green, the white sail
    { const z = heightAt(17188, 6238);
      for (const [x, y, h] of [[17186, 6241, 5.5], [17190, 6235, 4.2], [17184.5, 6232, 3.4]]) { for (const e of [-1.6, 1.6]) for (const f of [-1.6, 1.6]) rod([x + e, y + f], z, [x + e, y + f], z + h, 0.14, 0xf0c33c); box(x, y, SEAWARD, 3.8, 3.8, z + h * 0.45, z + h * 0.52, plain(0x3f9a4f)); box(x, y, SEAWARD, 3.6, 3.6, z + h * 0.6, z + h * 0.9, { wall: Wall.PATCHWORK, wc: 0x2f8fc0, rc: 0xf0c33c, floor: 1 }); cone([x, y], z + h, 2.8, 3, 0xe8812f, WHITE); turn(x, y, [[z + h + 3, 0.4], [z + h + 3.8, 0.1]], 0xd23b6e); }
      slide([[17186, 6240, 3], [17181.5, 6244, 2], [17182, 6249, 0.3]], 0xd23b6e, 1.1); slide([[17189, 6236, 2.4], [17193.5, 6238, 1.4], [17194, 6243, 0.3]], 0x3f9a4f, 1.1); }
    prism(arc([17170.6, 6244.5], 6.2, 0, 345, 24), heightAt(17170, 6244) - 0.6, heightAt(17170, 6244) + 0.08, plain(0xb59ad8, 0xb59ad8));
    for (let k = 0; k < 6; k++) { const q: P = [17167 + k * 0.5, 6238 - k * 2.8], z = heightAt(...q); box(...q, [0.98, 0.18], 9, 2.8, z - 0.6, z + 0.07, plain(k % 2 ? 0x57b88a : 0x8a78cc, k % 2 ? 0x57b88a : 0x8a78cc)); }
    for (let k = 0; k < 16; k++) { const q: P = [17166 + (k % 4) * 2.6 + (k > 7 ? 0.6 : 0), 6226 + Math.floor(k / 4) * 6], z = heightAt(...q); if (k % 3 === 0) { rod([q[0] - 1, q[1]], z, [q[0] - 1, q[1]], z + 2.2, 0.12, 0xf0c33c); rod([q[0] - 1, q[1]], z + 2.2, [q[0] + 1, q[1]], z + 2.2, 0.12, 0xf0c33c); rod([q[0] + 1, q[1]], z, [q[0] + 1, q[1]], z + 2.2, 0.12, 0xf0c33c); } else turn(...q, [[z, 0.2], [z + 1.2, 0.2], [z + 1.5, 0.7], [z + 1.8, 0.1]], k % 3 === 1 ? 0xd9482f : 0x2f8f9a); }
    { const q: P = [17201.5, 6249.5], z = heightAt(...q), p: P[] = [[17190.5, 6250], [17201, 6245], [17213, 6251], [17201.5, 6257]]; for (const c of p) rod(c, z, c, z + 5.4, 0.2, 0xd9dcdb); prism(ccw(p), z + 4.2, z + 4.5, { roof: Roof.TENT, slope: 0.35, wc: WHITE, rc: 0xfaf9f6 }); }
    // the blue castle of the kids' club under striped turrets
    { const q: P = [17231, 6236.5], p = rect(q, SEAWARD, 21, 19), z = block(p, 6, 0x4a7fd0, 0x2f5fae, { wall: Wall.PALACE, floor: 3 }) + 6;
      for (const [e, f, r, h] of [[-9, -8, 3.2, 4], [9, -8, 3.2, 4], [-9, 8, 3.2, 4], [9, 8, 3.2, 4], [1, -9, 2.6, 3.2], [1, 9, 2.6, 3.2]]) { const w: P = [q[0] + SEAWARD[0] * e - SEAWARD[1] * f, q[1] + SEAWARD[1] * e + SEAWARD[0] * f]; turn(...w, [[z - 6, r * 0.8], [z + 1.8, r * 0.8]], 0xdfe9f4); cone(w, z + 1.8, r, h, 0xe8812f, WHITE); }
      turn(...q, [[z, 3.6], [z + 4, 3.2]], 0x4a7fd0); cone(q, z + 4, 4.2, 6, 0xc8372d, 0x2f5fae); turn(...q, [[z + 10, 0.3], [z + 12, 0.08]], 0xf0c33c); }
    { const q: P = [17202.5, 6218.5], z = heightAt(...q); turn(...q, [[z, 4.4], [z + 3.2, 4.4]], 0xdfe9f4); turn(...q, [[z + 3.2, 5.4], [z + 3.5, 5.2], [z + 5.4, 0.3]], 0x8fc0dc); turn(...q, [[z + 5.4, 0.3], [z + 6.4, 0.3]], 0xd9482f); }
    { const q: P = [17213.5, 6198.5], z = heightAt(...q); turn(...q, [[z, 7.6], [z + 2.6, 7.6]], 0xb9d4dc); turn(...q, [[z + 2.6, 8.2], [z + 3, 8], [z + 3.3, 6]], 0xd9e4e8); for (const [e, f, r] of [[1, 0, 2.8], [-3.6, 2.4, 1.6], [-2, -3.6, 1.6]]) { turn(q[0] + e, q[1] + f, [[z + 3, r], [z + 3 + r * 1.1, 0.15]], 0x8fc0dc); } }
    canopy(ccw(arc([17221, 6213], 8.4, 15, 315, 5)), 4.4, 0xfaf9f6, { roof: Roof.TENT, slope: 0.42 });
    block(rect([17178.5, 6207.5], SEAWARD, 10, 11), 3.4, 0xc98a5a, 0x5a4a42, { roof: Roof.HIP, slope: 0.4 });
    playground([17193, 6204], 8, 6301); playground([17199, 6191], 6, 6302);
    // ---- the slide tower with its two white caps, racing lanes, the long teal flume, twisting tubes, the violet bowl
    { const t: P = [17258.5, 6227], z = heightAt(...t);
      for (const [e, f] of [[-4.5, -3.5], [4.5, -3.5], [-4.5, 3.5], [4.5, 3.5], [0, -3.5], [0, 3.5]]) rod([t[0] + e, t[1] + f], z, [t[0] + e, t[1] + f], z + 15, 0.25, 0xd9dcdb);
      for (const h of [5, 9, 13]) box(...t, ALONG, 10, 8, z + h, z + h + 0.35, plain(0xc9ced0, 0xe3e6e6));
      for (const e of [-2.8, 2.8]) { const w: P = [t[0] + e * ALONG[0], t[1] + e * ALONG[1]]; rod(w, z + 13, w, z + 16, 0.18, 0xd9dcdb); turn(...w, [[z + 16, 3], [z + 16.3, 2.8], [z + 18.8, 0.1]], 0xfaf9f6); }
      box(17268, 6222, SEAWARD, 8, 3.4, z, z + 14, { wall: Wall.PLAIN, wc: 0xe8652f, rc: 0xf0a020 });
      const u = unit([17254, 6222], [17228.5, 6190]), n: P = [-u[1], u[0]];
      for (const [k, c] of [0x8fd14f, 0xf0c020, 0xe8652f, 0xb04aa0, 0x2fbf9f].entries()) { const at = (d: number, h: number): [number, number, number] => [17254 + u[0] * d + n[0] * (k - 2) * 1.7, 6222 + u[1] * d + n[1] * (k - 2) * 1.7, h]; slide([at(0, 12), at(9, 10.4), at(17, 6.6), at(25, 4.6), at(33, 1.6), at(41, 0.3)], c, 1.35); }
      slide([[17262, 6227, 13], [17265, 6216, 11.6], [17256, 6204, 10], [17250, 6196, 8.6], [17243, 6191, 7], [17241, 6185, 5.6], [17247, 6182, 4.4], [17253, 6189, 3.2], [17257, 6200, 2.2], [17263, 6212, 0.8]], 0x49c6c0, 2.6);
      slide([[17256, 6232, 13], ...coil([17244, 6224], 4.6, 60, 1.6, 12, 6), ...coil([17235, 6209], 4.2, 70, -1.4, 5.2, 1.6), [17228, 6201, 0.4]], 0x8a4fc0, 1.6, true);
      slide([[17258, 6232, 13], ...coil([17253, 6213], 4.2, 90, 1.3, 10.4, 5), ...coil([17241, 6204], 3.8, 30, -1.6, 4.4, 1), [17233, 6197, 0.3]], 0x49b06a, 1.6, true);
      slide([[17255, 6230, 13], [17243, 6232, 11], ...coil([17236, 6219], 3.6, 100, 1.2, 8.4, 3), [17227, 6212, 0.4]], 0xd9487a, 1.5, true);
      // the bowl: a violet dish on legs with an orange lip and the drain in its middle, fed from the tower, emptying to the south west
      const [bx, by] = ROUND_POOL.map((v, i) => v + [6, 4][i]) as P, g = heightAt(bx, by);
      for (let k = 0; k < 6; k++) rod([bx + Math.cos(k) * 4, by + Math.sin(k) * 4], g, [bx + Math.cos(k) * 4, by + Math.sin(k) * 4], g + 2.6, 0.2, 0xd9dcdb);
      turn(bx, by, [[g + 2, 1.6], [g + 4, 7], [g + 4.8, 7.2]], 0x8a4fc0); turn(bx, by, [[g + 4.8, 7.2], [g + 5, 6.9]], 0xe8652f); turn(bx, by, [[g + 5, 5.8], [g + 5.1, 5.8]], 0xc86ab0); turn(bx, by, [[g + 5.1, 2.4], [g + 5.2, 2.4]], 0xf0a020); turn(bx, by, [[g + 5.2, 0.9], [g + 5.3, 0.9]], 0x4a3a52);
      slide([[17262, 6224, 13], [17263, 6206, 10], [17259, 6190, 7.6], [17254, 6180, 6], [17250, 6177, 5.4]], 0xc86ab0, 1.8, true);
      slide([[17244, 6171, 3], [17236, 6167, 1.6], [17229.5, 6165, 0.5]], 0xe8652f, 2.2); }
    // round flower beds and benches under the palms south of the bowl
    for (const [q, r] of [[[17257, 6153], 4.2], [[17258, 6144], 2.6]] as [P, number][]) { paint(arc(q, r + 0.8, 0, 350, 20), C.BRICKS); paint(arc(q, r, 0, 350, 20), C.BEDS); }
    block(rect([17278.5, 6222], [0.45, -0.893], 18, 6), 2.8, 0x8fa0a8, 0x46586a, { roof: Roof.VAULT, slope: 0.4 });
    // ---- the gardens: a flat white event deck, the garden restaurant, gazebos
    canopy(ccw([[17257, 6117], [17263, 6127], [17281, 6118], [17275, 6108]]), 3.4, 0xfaf9f6, { roof: Roof.PLAIN }); prism(ccw([[17257, 6117], [17263, 6127], [17281, 6118], [17275, 6108]]), heightAt(17269, 6117) - 0.5, heightAt(17269, 6117) + 0.5, plain(0xe9e2d4, 0xf0ebe0));
    { const p = ccw([[17212.5, 6097], [17217.5, 6106], [17235.5, 6097], [17230, 6087]]), z = block(p, 4, 0xe9e0cc, 0x8a7a70, { wall: Wall.GLASS }) + 4; hip(p, z, 0.36, 1.2, 0x9a8478); }
    for (let k = 0; k < 6; k++) table([17216 + k * 3.4, 6083 + k * 1.8], WHITE, k);
    for (const q of [[17148, 6123], [17236, 6133], [17158, 6201]] as P[]) cabin(q, SEAWARD, 4.6, TILE, false);
    // ---- the beach: nine white cabanas on the grass, the bar under its pyramid of thatch, the playground, the water sports deck
    for (const q of [[17309, 6126], [17317.3, 6130.7], [17325, 6135.3], [17332.5, 6139.5], [17309, 6117.5], [17317.3, 6122.3], [17325, 6127], [17332.3, 6131.3], [17339.5, 6135.5]] as P[]) {
      const z = heightAt(...q); box(...q, ALONG, 4.6, 4.6, z, z + 0.4, plain(0xe9e2d4)); for (const e of [-2, 2]) for (const f of [-2, 2]) rod([q[0] + ALONG[0] * e - ALONG[1] * f, q[1] + ALONG[1] * e + ALONG[0] * f], z, [q[0] + ALONG[0] * e - ALONG[1] * f, q[1] + ALONG[1] * e + ALONG[0] * f], z + 3, 0.18, WHITE); box(...q, ALONG, 2.2, 2, z + 0.4, z + 1, plain(0xd9d4ca, 0x9fd0dc)); box(q[0] - ALONG[1] * 1.9, q[1] + ALONG[0] * 1.9, ALONG, 4, 0.2, z + 0.4, z + 2.7, plain(WHITE)); slats(rect(q, ALONG, 4.6, 4.6), 3, WHITE, 0.9); box(...q, ALONG, 4.4, 4.4, z + 3.2, z + 3.35, plain(0x8a8f94, 0x9aa0a4, { airy: true })); }
    { const q: P = [17248, 6070], z = heightAt(...q); box(...q, SEAWARD, 11, 11, z - 0.3, z + 0.6, plain(TIMBER, 0x9a6e48)); for (const c of rect(q, SEAWARD, 10, 10)) rod(c, z, c, z + 3.6, 0.3, TIMBER); prism(rect(q, SEAWARD, 14, 14), z + 3.5, z + 3.9, { roof: Roof.HIP, slope: 0.62, wc: THATCH, rc: 0x6d5a4c }); turn(...q, [[z + 0.6, 2], [z + 1.7, 2]], 0x8a6242); }
    { const p = ccw([[17251, 6079], [17255.5, 6087.5], [17269, 6080.5], [17264, 6072.5]]), z = block(p, 3.4, 0xe9e0cc, 0x6d5a4c, { wall: Wall.GLASS }) + 3.4; hip(p, z, 0.34, 0.8, 0x7a685a); }
    block(rect([17272, 6087], ALONG, 9, 7), 3, WHITE, 0xf0ebe0); cabin([17272, 6087], SEAWARD, 4, WHITE, false);
    for (let k = 0; k < 8; k++) table([17256 + k * 2.6 + 2, 6066 + k * 1.5 + 1], WHITE, k);
    playground([17233.5, 6069], 6, 6303); block(rect([17210, 6064], ALONG, 6, 5), 3, 0xe9e0cc, 0x7a685a, { roof: Roof.HIP, slope: 0.45 });
    { const p = ccw([[17344, 6114], [17350, 6124], [17362, 6118], [17356, 6108]]), z = heightAt(17352, 6116); prism(p, z - 0.8, z + 0.6, plain(TIMBER, 0xc6a075)); block(rect([17348, 6121], ALONG, 5, 3), 2.8, WHITE, 0x2f8fc0); }
    flags([[17268, 6088], [17284, 6096]], 6, [0xf4f4f0, 0x2f5f9e, 0xd23b2e, 0xf0c33c]); s.board(17262, 6090, heightAt(17262, 6090) + 2, "IC HOTELS", 0.9, WHITE, 0xc8372d);
    for (const q of [[17195, 6032], [17232, 6050], [17300, 6086], [17328, 6102]] as P[]) shade(q, SEAWARD, "bare", WHITE, Math.round(q[0]));
    // ---- the pier's head: a red awning, loungers, the masts of its flags
    { const c: P = [17304.5, 6015.5]; canopy(rect(c, [0.87, 0.49], 7, 5), 2.9, 0xd9482f, { roof: Roof.HIP, slope: 0.35 }, TIMBER); for (let k = 0; k < 4; k++) lounger([17299.5 + k * 2.8, 6010 + k * 1.5], SEAWARD); for (const q of [[17302, 6008], [17312, 6014]] as P[]) { rod(q, 0.9, q, 7, 0.1, WHITE); box(q[0] + 1, q[1], [1, 0], 2, 0.1, 5.6, 7, plain(0xd23b2e, 0xd23b2e, { airy: true })); } }
    crowd(ccw([[17018, 6405], [17060, 6450], [17100, 6370], [17110, 6285], [17085, 6265], [17045, 6330]]), 55, 71); crowd(ccw([[17000, 6495], [17060, 6545], [17070, 6515], [17020, 6490]]), 14, 72);     crowd(ccw([[17158, 6225], [17180, 6260], [17215, 6255], [17195, 6222]]), 20, 73); crowd(ccw([[17186, 6190], [17240, 6200], [17250, 6162], [17215, 6160]]), 16, 74); crowd(ccw([[17175, 6030], [17250, 6068], [17340, 6115], [17345, 6100], [17190, 6018]]), 34, 75);
  },
};
