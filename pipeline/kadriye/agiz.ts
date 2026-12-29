// The fishermen's bank where the Acısu lagoon opens to the sea: huts on piles and houseboats along the water, caravans and parked cars under the
// pines, the dirt roads, the reed island in the lagoon, the brush of the western spit and the two moles of pale boulders at the mouth. The scene's
// coast runs from mole head to mole head, so the still water behind them, the spits and their heights are laid here.
// Measured off satellite pictures of 2026; the look of the huts after photographs of the Acısu (DHA, Gün Haber). Roofs are given where the
// satellite shows them; feet are set about 0.65 m down the picture for every metre of height, as the pictures lean.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WET = new Set<number>([C.RIVER, C.POND, C.SEA]);
const WHITE = 0xf1f1ec, CREAM = 0xe3d9c2, GREY = 0xbdbcb4, RUST = 0x8d6a5e, PINK = 0xb89b90, WOOD = 0x8a6a4c, PLANK = 0xb4946e, BLUE = 0x3d6fa8, GLASS = 0x3c4c58, DARK = 0x3b4046;

/** The water's edge of the bank, from east to west. */
const BANK_EDGE: P[] = [[20462, 8385], [20456, 8378], [20446, 8366], [20433, 8357], [20422, 8350], [20416, 8348], [20404, 8334], [20390, 8323], [20380, 8315], [20378, 8308], [20366, 8304], [20357, 8294],
  [20343, 8281], [20328, 8272], [20315, 8265], [20305, 8261], [20292, 8250], [20278, 8243], [20270, 8235], [20258, 8229], [20243, 8220], [20230, 8207], [20218, 8197], [20206, 8188],
  [20196, 8181], [20188, 8172], [20180, 8163], [20166, 8151], [20155, 8146], [20145, 8139], [20135, 8128], [20124, 8121], [20117, 8110], [20108, 8102], [20098, 8098], [20088, 8093],
  [20073, 8085], [20074, 8076], [20068, 8070], [20058, 8063], [20050, 8058], [20043, 8051], [20028, 8044], [20027, 8037], [20014, 8027], [20002, 8020], [19988, 8008], [19979, 8000],
  [19967, 7987], [19956, 7983], [19946, 7979], [19930, 7970], [19915, 7959], [19905, 7949], [19893, 7939]];
/** The bank: the northern side of the zone, then its edge. */
const BANK: P[] = ccw([[19880, 7931], [19880, 7980], [19930, 8040], [20000, 8090], [20100, 8150], [20200, 8210], [20270, 8262], [20380, 8345], [20462, 8402], ...BANK_EDGE]);
/** The western spit: its shore from the arm round the tip and down the western mole; the sand behind it goes on under the sea the scene lays. */
const WEST_SHORE: P[] = [[19950, 7956], [19958, 7962], [19962, 7976], [19978, 7986], [19993, 7998], [20000, 7996], [20005, 7988], [20008, 7978], [20013, 7973], [20020, 7967], [20027, 7961], [20031, 7954], [20036, 7951],
  [20041, 7953], [20047, 7953], [20051, 7950], [20056, 7943], [20061, 7940], [20068, 7938], [20073, 7929], [20078, 7920], [20084, 7908], [20089, 7898], [20093, 7884], [20093, 7878]];
const WEST_SPIT: P[] = ccw([[19940, 7890], [19952, 7936], ...WEST_SHORE, [20070, 7868], [19990, 7858]]);
/** The eastern spit: its western shore from the mole to the clump at its tip, then along the lagoon. */
const EAST_SHORE: P[] = [[20126, 7878], [20124, 7893], [20122, 7903], [20119, 7920], [20114, 7930], [20109, 7940], [20105, 7947], [20103, 7956], [20105, 7968], [20111, 7968], [20116, 7974], [20119, 7981], [20120, 7990], [20118, 8000],
  [20117, 8011], [20119, 8022], [20118, 8033], [20115, 8041], [20110, 8047], [20106, 8053], [20109, 8060], [20118, 8064], [20123, 8058], [20133, 8052], [20137, 8047], [20150, 8046]];
const EAST_SPIT: P[] = ccw([...EAST_SHORE, [20150, 7878]]);
/** All the still water of the mouth: the bank's edge, the arm that goes on south-west, the western spit, out between the moles, the eastern spit and the lagoon. */
const WATER: P[] = ccw([...BANK_EDGE.slice(BANK_EDGE.findIndex(q => q[0] === 20145)), [19878, 7928], [19878, 7912], [19886, 7914], [19897, 7922], [19915, 7937], [19935, 7946], ...WEST_SHORE, ...EAST_SHORE]);
/** The square pond dug in the sand beside the arm. */
const POND: P[] = ccw([[19946, 7912], [19958, 7908], [19951, 7893], [19939, 7894], [19933, 7900], [19938, 7909]]);
/** The long island of reeds in the lagoon. */
const ISLAND: P[] = ccw([[20167, 8095], [20172, 8093], [20181, 8101], [20192, 8110], [20201, 8117], [20213, 8125], [20225, 8134], [20232, 8139], [20240, 8148], [20247, 8154], [20254, 8162], [20257, 8171], [20264, 8181], [20258, 8182],
  [20248, 8174], [20243, 8167], [20236, 8162], [20228, 8157], [20224, 8150], [20213, 8140], [20200, 8132], [20188, 8121], [20177, 8111], [20167, 8101]]);
/** The overgrown tongue of land between the channel and the sea's sand. */
const BRAKE: P[] = ccw([[19880, 7912], [19897, 7922], [19915, 7937], [19935, 7946], [19950, 7956], [19960, 7944], [19957, 7928], [19948, 7918], [19938, 7912], [19930, 7902], [19920, 7893], [19905, 7888], [19895, 7898], [19884, 7906]]);

/** The dirt road along the bank, its branches to the huts and lots, and the sandy tracks: [points, width]. */
const TRACKS: [P[], number][] = [
  [[[19878, 7976], [19890, 7983], [19905, 7992], [19920, 7997], [19936, 7999], [19948, 8006], [19958, 8014], [19964, 8022], [19967, 8030], [19974, 8038], [19986, 8044], [19998, 8051], [20010, 8059], [20022, 8066], [20030, 8076], [20036, 8083], [20046, 8092], [20056, 8100], [20068, 8109], [20080, 8117], [20090, 8124], [20100, 8130], [20110, 8134], [20117, 8131], [20122, 8124]], 5.6],
  [[[19962, 8020], [19976, 8014], [19986, 8022], [19998, 8034], [20010, 8046], [20022, 8066]], 4],
  [[[20090, 8124], [20096, 8140], [20094, 8156], [20098, 8170], [20110, 8170], [20125, 8163], [20138, 8159], [20150, 8161], [20162, 8168], [20176, 8180], [20190, 8190], [20200, 8196]], 4.6],
  [[[20108, 8166], [20112, 8148], [20118, 8138], [20124, 8128]], 3.6],
  [[[20222, 8207], [20232, 8217], [20244, 8232], [20256, 8240], [20266, 8243], [20278, 8251], [20290, 8259], [20296, 8262]], 4],
  [[[20244, 8232], [20262, 8262], [20262, 8286], [20274, 8288], [20290, 8281], [20302, 8275], [20312, 8272], [20322, 8270]], 3],
  [[[20362, 8314], [20372, 8327], [20384, 8334], [20398, 8340], [20404, 8350], [20412, 8364], [20420, 8370], [20428, 8362]], 2.6],
  [[[20040, 8076], [20040, 8062], [20034, 8052], [20026, 8048]], 8],
];
/** Where cars have worn the ground bare: lots, yards and launching places. */
const BARE: P[][] = [
  [[19975, 8046], [19996, 8058], [20012, 8070], [20022, 8080], [20036, 8092], [20050, 8092], [20058, 8080], [20056, 8068], [20046, 8056], [20036, 8048], [20016, 8046], [19996, 8044], [19982, 8040]],
  [[19962, 8000], [19978, 8008], [19990, 8022], [20002, 8030], [20014, 8032], [20022, 8030], [20012, 8022], [19992, 8006], [19980, 7996], [19972, 7993]],
  [[20026, 8040], [20048, 8053], [20052, 8060], [20040, 8066], [20028, 8056]],
  [[20060, 8096], [20072, 8104], [20090, 8114], [20098, 8110], [20084, 8098], [20070, 8090]],
  [[20124, 8140], [20136, 8148], [20150, 8156], [20160, 8150], [20146, 8143], [20134, 8132], [20126, 8132]],
];
/** Parked cars, as seen from above: place, the way they point in degrees, colour. */
const CARS: [number, number, number, number][] = [
  [20034.4, 8093.6, 125, WHITE], [20025, 8085, -40, WHITE], [20027.5, 8082.5, -40, WHITE], [20021.6, 8075.6, -55, WHITE], [20023.5, 8078.5, -55, DARK], [20018.4, 8074, -60, 0x9a9ea0],
  [20011, 8072.8, -60, WHITE], [20008.8, 8070, -60, 0x6d3a38], [20003.6, 8068.8, -55, WHITE], [19997.6, 8066.4, -20, WHITE], [19996.4, 8063.6, -30, DARK], [19991.4, 8060.2, -20, WHITE], [19986.2, 8055.8, -15, WHITE],
  [19980, 8054.4, -30, 0x9a9ea0], [19978.6, 8051.3, -20, WHITE], [20016.8, 8050, 2, WHITE], [20036.8, 8075.2, -35, WHITE], [20038.6, 8073.4, -35, WHITE], [20043.8, 8072.6, -55, DARK], [20047.4, 8068.6, -60, 0xe0c060],
  [20049.6, 8071.2, -55, WHITE], [20052.2, 8073.2, -45, DARK], [20055.2, 8074.4, -55, WHITE], [20038.4, 8061.6, -45, WHITE], [20050, 8082.4, 105, WHITE], [20061.6, 8095.4, 90, WHITE], [20058, 8092.2, 0, 0x8d9296],
  [20035, 8093.8, -55, CREAM], [20048.3, 8110, -50, WHITE], [20057, 8114, -50, 0xc0453c], [20087, 8115.6, 35, WHITE], [19960, 8041.5, -20, WHITE], [19965, 8000.6, -60, WHITE], [19972.4, 8001.8, -60, WHITE],
  [19957.8, 8006.6, -55, WHITE], [20091, 8168, 80, WHITE], [20096.4, 8164, 70, WHITE], [20102, 8171.5, -15, WHITE], [20122, 8131, -55, WHITE], [20171, 8170, -40, WHITE], [20173, 8166, -35, WHITE],
  [20187, 8180.6, -60, CREAM], [20285, 8264.8, -65, WHITE], [20288.2, 8266.8, -65, WHITE], [20272.2, 8255.4, -80, DARK], [20265.4, 8254.6, -45, 0x6b7076],
];
/** Caravans, container homes and sheds on the land: place, degrees, length, width, height, wall, roof. */
const CABINS: [number, number, number, number, number, number, number, number][] = [
  [19936.5, 7989.5, -40, 7.5, 3.6, 2.6, GREY, WHITE], [19953, 8004, -55, 4.4, 2.8, 2.2, DARK, 0x55504a], [19942.6, 7989.8, -40, 2.4, 1.8, 1.8, GREY, GREY],
  [19957.4, 8029.6, -50, 3.8, 3, 2.4, CREAM, WHITE], [19945.2, 8020, -35, 4.6, 2.2, 2.3, WHITE, WHITE], [19959.8, 8042, -20, 5, 2.2, 2.4, GREY, WHITE], [19982.6, 8028.4, 30, 6, 2.6, 2.6, CREAM, 0xa49a88],
  [19979.8, 8052, -20, 4.6, 2.2, 2.3, WHITE, WHITE], [19995, 8037.4, 30, 3.4, 2.4, 2.3, WHITE, CREAM], [20017.6, 8050, 0, 3, 2, 2.2, WHITE, WHITE], [19988.6, 8043, 15, 2.2, 2, 2, DARK, 0x4a4f50],
  [20056.6, 8081, -45, 3.2, 2.6, 2.3, WHITE, CREAM], [20061.2, 8078.4, -50, 4.4, 3.2, 2.6, WHITE, WHITE], [20065, 8090.6, 35, 5, 4, 2.8, 0x8d877c, 0x9aa0a2], [20089, 8109.2, 35, 5.4, 4.6, 2.8, CREAM, WHITE],
  [20081.4, 8098.6, 35, 2.6, 2, 2, WHITE, WHITE], [20084.6, 8099.8, -55, 3, 1.8, 2, WHITE, CREAM], [20083.2, 8096, -55, 2.4, 1.6, 1.8, GREY, WHITE], [20086.8, 8097, 35, 2.2, 1.8, 2.2, 0x7d8894, GREY],
  [20079.4, 8095.4, 20, 2, 1.6, 1.8, WHITE, GREY], [20094.2, 8111, 35, 2.4, 2, 2, 0x9a8a78, 0xa0988a], [20114.8, 8112.2, -55, 3, 2.2, 2.2, WHITE, WHITE], [20110.6, 8115.4, 35, 2, 1.8, 1.8, GREY, WHITE],
  [20096, 8105, 30, 3.4, 2.4, 2.2, CREAM, GREY], [20123.2, 8155, 30, 5, 4, 2.6, 0x8f8272, 0xb7a58c], [20129.4, 8148.2, 30, 5.4, 3.8, 2.6, 0x8f8272, 0xc2b096], [20142.4, 8150.4, -55, 5.4, 2.2, 2.3, WHITE, WHITE],
  [20156.8, 8158, -55, 5, 2.2, 2.2, WHITE, WHITE], [20163.6, 8156, 35, 2.6, 2, 2, 0x7a6a58, 0x9a8a72], [20178, 8170, 35, 5, 4, 2.8, CREAM, WHITE], [20182.4, 8165.2, 35, 4.8, 3.2, 2.4, 0x7a7068, 0x9b8c86],
  [20186.6, 8170, -55, 2.4, 1.8, 2, WHITE, CREAM], [20209, 8204.7, 35, 3.4, 3, 2.5, WHITE, CREAM], [20212, 8201.4, 35, 4.6, 3.8, 2.8, CREAM, WHITE], [20215.4, 8202.6, -55, 2.4, 2, 2.2, WHITE, WHITE],
  [20316, 8283.8, -33, 13, 3, 2.3, 0x6e5a46, 0x8a7058], [20290.4, 8255.4, 30, 5.2, 2.2, 2.3, 0x8a3c32, WHITE], [20400, 8345.2, 35, 3.6, 3.2, 2.5, CREAM, WHITE], [20417.2, 8357.4, -55, 3.6, 3, 2.4, CREAM, 0xd8cfb4],
  [20405.6, 8336.4, 35, 3, 2.4, 2, 0x6e6258, 0x87786a], [20268, 8249, 30, 2.6, 2, 2, 0x5c6468, 0x788084],
  // the long trailer among the parked cars
  [20014.6, 8075, -60, 7.6, 2.4, 2.2, 0xb7b0a2, 0x8d8478],
];

/** A hut on the water or the bank. `at` is its roof's middle as seen. */
interface Hut { at: P; a: number; l: number; w: number; h: number; wall: number; roof: number; slope?: number; solar?: boolean }
const HUTS: Hut[] = [
  // the western cluster: the grey shed and its annex, the long rusty roof, the big pinkish one
  { at: [19976.2, 8013.8], a: -57, l: 7, w: 4.8, h: 3, wall: GREY, roof: 0xd8d6cd, slope: 0.16 }, { at: [19980.4, 8015.2], a: -57, l: 4.8, w: 3.8, h: 2.4, wall: 0x8f8a7e, roof: 0xaeaea2 },
  { at: [19990.3, 8010], a: -58, l: 12, w: 5.8, h: 3.2, wall: 0x8a7566, roof: RUST, slope: 0.22 },
  { at: [19997.6, 8016.4], a: -56, l: 10.6, w: 6.3, h: 3.4, wall: 0xd9d2c4, roof: PINK, slope: 0.12 },
  // the house under solar panels, the red roofs, the houses of the eastern bank
  { at: [20104, 8118.4], a: 32, l: 7.6, w: 5.6, h: 3.2, wall: WHITE, roof: CREAM, solar: true },
  { at: [20247.4, 8224.8], a: 26, l: 10.6, w: 5.6, h: 3.2, wall: WHITE, roof: 0xa9574c },
  { at: [20293.2, 8246.4], a: 28, l: 4.4, w: 3, h: 2.2, wall: 0x6e6a64, roof: 0x55534f },
  { at: [20341.4, 8277.6], a: 37, l: 5.4, w: 4, h: 2.4, wall: 0x8a6e58, roof: 0xa98f74 },
  { at: [20376.2, 8303.2], a: 35, l: 5.2, w: 4.4, h: 2.8, wall: 0x8a3c32, roof: CREAM, slope: 0.2 },
  { at: [20395.4, 8328], a: 35, l: 5, w: 4.6, h: 3, wall: CREAM, roof: 0xe8ddc4, slope: 0.16 },
  { at: [20409, 8346], a: -55, l: 7, w: 4.6, h: 3, wall: WHITE, roof: 0xd9d3c2 },
  { at: [20416, 8342.4], a: -55, l: 10, w: 6, h: 3.4, wall: CREAM, roof: 0xbfb4a0, solar: true },
  { at: [20418.6, 8352.6], a: 35, l: 5.8, w: 4.6, h: 2.8, wall: WHITE, roof: WHITE, slope: 0.18 },
  { at: [20441.8, 8362.4], a: 30, l: 7, w: 4, h: 2.6, wall: 0x8a7a6a, roof: 0xab9a88, slope: 0.2 },
  { at: [20233, 8207.6], a: 36, l: 4.4, w: 3, h: 1.6, wall: GREY, roof: 0xc8c6bc },
  { at: [20067.4, 8069], a: -55, l: 5.6, w: 4, h: 2.4, wall: GREY, roof: 0xd3d2c6 },
];

/** A boat or houseboat: middle as seen, degrees of its bow, length, beam, hull, deck, deckhouse roof (0: an open boat), a tarpaulin over the stern. */
interface Boat { at: P; a: number; l: number; w: number; hull?: number; deck?: number; cab?: number; tarp?: number }
const BOATS: Boat[] = [
  { at: [19893, 7940.6], a: 33, l: 10, w: 3.2, cab: WHITE }, { at: [19898.4, 7944.8], a: 45, l: 3.2, w: 1.5 },
  { at: [20000, 8012.4], a: 30, l: 8.4, w: 2.8, cab: WHITE },
  { at: [20006.4, 8027], a: -52, l: 10.4, w: 5.2, deck: GREY, cab: WHITE, tarp: BLUE },
  { at: [20069, 8064.8], a: 24, l: 9, w: 3.4, cab: WHITE },
  { at: [20055.2, 8061], a: 70, l: 3, w: 1.6, hull: GREY }, { at: [20057.4, 8065.2], a: 20, l: 2.6, w: 1.4, hull: 0x9aa4a8 },
  { at: [20079.4, 8088], a: -68, l: 4.6, w: 1.9, deck: 0xc9c4b6 }, { at: [20086.2, 8089.8], a: -75, l: 4.4, w: 1.8, deck: 0xd8d4c8 },
  { at: [20102.8, 8100], a: -65, l: 5, w: 2, deck: 0xc9c4b6 },
  { at: [20123.2, 8108.2], a: 39, l: 9.4, w: 3.8, deck: CREAM, cab: WHITE },
  { at: [20136, 8124.2], a: -48, l: 5.4, w: 2.2, deck: CREAM, cab: WHITE }, { at: [20139.6, 8127.4], a: 6, l: 6, w: 2.3, cab: WHITE },
  { at: [20147.2, 8144.2], a: -55, l: 10, w: 3.2, deck: 0x9aa3b4, cab: GREY, hull: 0xc9ccd4 },
  { at: [20186.4, 8161.6], a: 49, l: 13.4, w: 4.6, deck: 0x9a6e5c, cab: WHITE },
  { at: [20195.2, 8172], a: -55, l: 9.6, w: 3.1, deck: 0xbfa398, cab: CREAM }, { at: [20191.6, 8171.2], a: 20, l: 2.4, w: 1.5 },
  { at: [20201.4, 8176.6], a: 12, l: 4.4, w: 1.9, cab: WHITE }, { at: [20204.6, 8178.8], a: 30, l: 3, w: 2 },
  { at: [20216.6, 8194.6], a: 35, l: 3.6, w: 1.7 }, { at: [20220, 8195.2], a: -55, l: 3.6, w: 1.7, deck: CREAM },
  { at: [20274, 8239.2], a: 104, l: 8.6, w: 3, deck: CREAM, cab: WHITE }, { at: [20280.8, 8235.8], a: 100, l: 10.8, w: 3.6, deck: 0xe9d9b8, cab: WHITE },
  { at: [20301, 8258.4], a: 30, l: 3.4, w: 1.8, hull: 0x8a7a68 },
  { at: [20344.8, 8274], a: 37, l: 9.6, w: 4, cab: WHITE },
  { at: [20395.2, 8320.4], a: -57, l: 9.4, w: 4, deck: CREAM, cab: WHITE },
  { at: [20419.2, 8338.4], a: 36, l: 6.4, w: 2.8, cab: WHITE },
  { at: [20433.4, 8349.4], a: 36, l: 9.2, w: 3.5, cab: WHITE },
  { at: [20443.4, 8358], a: 30, l: 8, w: 2.6, deck: 0xc7a38c, cab: CREAM },
  { at: [20450.4, 8367.8], a: -55, l: 3, w: 1.9 }, { at: [20458.2, 8379.2], a: 25, l: 4.2, w: 2 },
];
/** Boats drawn up on the land. */
const BEACHED: Boat[] = [
  { at: [19947.8, 7996.4], a: -60, l: 9, w: 2.8, deck: 0xbfa08a, cab: WHITE }, { at: [19947.6, 7983.2], a: 30, l: 3, w: 1.5 },
  { at: [20142, 8140.8], a: -60, l: 5.4, w: 2.2, deck: CREAM }, { at: [20137.4, 8144], a: -58, l: 4.6, w: 1.9, deck: 0xc9c4b6, cab: WHITE },
  { at: [20381.6, 8325.6], a: 78, l: 5.4, w: 1.8, deck: CREAM },
];
/** Plank jetties: from the bank out over the water, and how wide. */
const JETTIES: [P, P, number][] = [
  [[19988, 8008], [19992, 8003], 2.4], [[20011, 8023], [20013, 8018], 1.6], [[20063, 8069], [20068, 8064.5], 2.4], [[20128, 8126], [20133, 8125.5], 1.4], [[20152, 8146], [20155, 8141], 1.4],
  [[20180, 8163], [20184, 8158], 2], [[20197, 8182], [20201, 8178], 2.6], [[20214, 8195], [20218, 8192], 1.6], [[20277, 8246], [20284, 8241], 1.4], [[20336, 8277], [20344, 8273], 1.6],
  [[20384, 8317], [20392, 8314.6], 1.4], [[20426.8, 8357.8], [20433.6, 8353], 1.4], [[20439, 8366], [20447, 8364], 1.8],
];
/** The moles: rows of boulders along a middle line, [x, y, half width]. */
const MOLES: [number, number, number][][] = [
  [[20063, 7936, 3.8], [20068, 7931, 4], [20072, 7921, 3.3], [20077, 7911, 3.5], [20081, 7903, 3.6], [20085, 7896, 4.4], [20087, 7892, 3.4], [20089.5, 7887, 2.6]],
  [[20108, 7967.5, 2.4], [20105.5, 7956, 3], [20107.5, 7948, 2], [20113, 7940, 2.4], [20118.5, 7930, 3.2], [20122, 7920, 4.2], [20126, 7910, 5], [20129.5, 7902, 5], [20130, 7895, 3.4]],
  // the clump broken off the eastern head
  [[20134, 7891.5, 2], [20132.5, 7885, 3.4], [20129, 7878, 2]],
];

const REED = [0x8f8a63, 0x9c946f, 0x7c8456, 0xa59a78, 0x6f7c4a], DEAD = [0x8a7a70, 0x7d7266, 0x96877c, 0x74785a, 0x687648], SCRUB = [0x5f6e44, 0x707a50, 0x80775e, 0x56663c];
/** An oval patch: middle, half length, half width, the direction of its length in radians. */
const blob = (x: number, y: number, rx: number, ry: number, a = 0): P[] => Array.from({ length: 10 }, (_, k): P => { const t = (k / 10) * 6.2832, i = Math.cos(t) * rx, j = Math.sin(t) * ry, c = Math.cos(a), s = Math.sin(a); return [x + c * i - s * j, y + s * i + c * j]; });
/** Low growth seen from above as a rough brown or grey-green stubble: outline, how many tufts, their colours, size. */
const BRUSH: [P[], number, number[], number][] = [
  [ISLAND, 620, REED, 0.8], [BRAKE, 520, DEAD, 0.8],
  // the thicket between the road and the channel
  [[[19886, 7946], [19896, 7954], [19906, 7962], [19916, 7971], [19930, 7981], [19944, 7986], [19946, 7991], [19932, 7992], [19920, 7990], [19904, 7984], [19890, 7976], [19882, 7966], [19882, 7950]], 330, [0x647a44, 0x748455, 0x556a3a, 0x86896a, 0x7b7560], 1.1],
  [[[19950, 7984], [19966, 7989], [19978, 7999], [19974, 8000], [19962, 7996], [19952, 7998]], 40, SCRUB, 0.7],
  // brush on the western spit, beside the sandy track, and the line of dead stems above the small water
  [blob(19988, 7975, 7, 14, 0.7), 110, SCRUB, 0.75], [blob(20005, 7968, 4, 16, 0.75), 80, SCRUB, 0.65], [blob(19888, 7880, 24, 1.2, 0.55), 40, DEAD, 0.6], [blob(19953, 7935, 10, 8), 40, DEAD, 0.55], [blob(19984, 7943, 8, 4, -0.3), 22, DEAD, 0.6], [blob(20001, 7938, 12, 2.4, -0.7), 30, DEAD, 0.5],
  [blob(20012, 7925, 3, 8), 14, DEAD, 0.5], [blob(20027, 7936, 4, 4), 8, DEAD, 0.45], [blob(19968, 7952, 9, 5, 0.4), 26, SCRUB, 0.6],
  // on the eastern spit: the clump at its tip and the scrub behind it
  [blob(20112, 8058.5, 8, 3, 0.55), 40, REED, 0.8], [blob(20129, 8041, 9, 4.5, 0.15), 55, SCRUB, 0.65], [blob(20127, 8030, 8, 6), 42, SCRUB, 0.6], [blob(20147, 8036, 6, 8), 36, SCRUB, 0.55],
  [blob(20156, 8035, 6, 4), 18, DEAD, 0.5], [blob(20133, 8022, 8, 2.4, 0.5), 14, DEAD, 0.45], [blob(20121.6, 8007, 2, 8, 0.2), 14, DEAD, 0.5], [blob(20122.5, 7997, 1.6, 4), 7, DEAD, 0.45],
  [blob(20146, 8022, 3, 7), 9, DEAD, 0.4], [blob(20143, 7990, 5, 3), 7, DEAD, 0.35],
  // reeds along the foot of the bank
  [blob(20093, 8096, 8, 1.6, 0.5), 22, SCRUB, 0.7], [blob(20262, 8234, 8, 1.6, 0.6), 24, SCRUB, 0.7], [blob(20310, 8265.5, 9, 2, 0.55), 34, SCRUB, 0.8],
  [blob(20357, 8297, 10, 2.2, 0.75), 36, SCRUB, 0.8],   [blob(20450, 8377, 11, 3.5, 0.75), 50, DEAD, 0.8], [blob(20440, 8382, 19, 8, 0.7), 210, [0x6f7356, 0x7d7a5e, 0x5d6a45, 0x857a68], 1],
];

/** Whether a crown would stand on a roof or a deck. */
const taken = (x: number, y: number) => HUTS.some(h => Math.hypot(x - h.at[0], y - h.at[1] + 2) < h.l * 0.55) || CABINS.some(([cx, cy, , l]) => Math.hypot(x - cx, y - cy + 1) < l * 0.5);

function drawBoat(s: Stage, b: Boat, seed: number, ashore: boolean) {
  const u: P = [Math.cos((b.a * Math.PI) / 180), Math.sin((b.a * Math.PI) / 180)], h = b.cab ? 1.7 : 0.8, q: P = [b.at[0], b.at[1] - h * 0.6]; if (!s.on(q)) return;
  const at = (a: number, c: number): P => [q[0] + u[0] * a * b.l - u[1] * c * b.w, q[1] + u[1] * a * b.l + u[0] * c * b.w], z = s.heightAt(...q) + (ashore ? 0.35 : 0), free = b.l > 7 ? 0.8 : 0.45, hull = b.hull ?? 0xf4f5f2;
  const outline = (k: number) => ccw([at(-0.5 * k, -0.42 * k), at(0.18 * k, -0.5 * k), at(0.38 * k, -0.32 * k), at(0.5 * k, 0), at(0.38 * k, 0.32 * k), at(0.18 * k, 0.5 * k), at(-0.5 * k, 0.42 * k)]);
  if (ashore) for (const a of [-0.25, 0.2]) s.box(...at(a, 0), u, 0.35, b.w * 0.8, z - 0.5, z, s.plain(0x6e5238));
  s.prism(outline(1), z - 0.15, z + free, s.plain(hull, hull));
  s.prism(outline(0.8), z + free - 0.05, z + free + 0.06, s.plain(b.deck ?? 0xd2cdc0, b.deck ?? 0xd2cdc0));
  if (b.l > 7) s.prism(outline(1.02), z + 0.1, z + 0.28, s.plain(hash(seed, 2) < 0.5 ? BLUE : 0x9a4a3a));
  if (b.cab) {
    const c = at(-0.06, 0), l = b.l * 0.4, w = b.w * 0.66, top = z + free + 0.9;
    s.box(...c, u, l, w, z + free, top, s.plain(0xe8e6de)); s.box(...c, u, l + 0.04, w + 0.04, z + free + 0.35, top - 0.15, s.plain(GLASS, GLASS, hash(seed, 3) < 0.35 ? { neon: 0xffd48a } : {}));
    s.box(...at(-0.08, 0), u, l * 1.15, w * 1.1, top, top + 0.18, s.plain(b.cab));
    if (b.l > 9) for (const a of [-0.45, -0.3]) for (const c2 of [-0.36, 0.36]) s.rod(at(a, c2), z + free, at(a, c2), top + 0.15, 0.05, 0xd9dcdb);
    if (b.l > 9) s.box(...at(-0.37, 0), u, b.l * 0.2, b.w * 0.8, top, top + 0.14, s.plain(0xd9d4c4));
  } else s.box(...at(-0.52, 0), u, 0.4, 0.4, z + 0.2, z + free + 0.35, s.plain(0x2e3438));
  if (b.tarp) { for (const c of [-0.38, 0.38]) for (const a of [0.02, 0.36]) s.rod(at(a, c), z + free, at(a, c), z + 2.5, 0.06, 0xd9dcdb); s.box(...at(0.2, 0), u, b.l * 0.4, b.w * 0.86, z + 2.5, z + 2.68, s.plain(b.tarp, 0x6c86b4)); }
}

/** Dark panes on the walls that face the reader, a few of them lit at night. */
function windows(s: Stage, p: P[], z: number, seed: number, share = 0.45) {
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b); if (u[0] < 0.25 || l < 1.8) return;
    const n = Math.max(1, Math.floor(l / 2.3));
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, lit = hash(seed, i * 17 + k, 4) < share; s.box(a[0] + (b[0] - a[0]) * t + u[1] * 0.06, a[1] + (b[1] - a[1]) * t - u[0] * 0.06, u, Math.min(1.1, (l / n) * 0.55), 0.12, z + 0.9, z + 1.85, s.plain(GLASS, GLASS, { airy: true, neon: lit ? pick([0xffd48a, 0xffcf7a, 0xe9b86a], hash(seed, k, 5)) : undefined })); }
  });
}

function drawHut(s: Stage, h: Hut, seed: number) {
  const u: P = [Math.cos((h.a * Math.PI) / 180), Math.sin((h.a * Math.PI) / 180)], q: P = [h.at[0], h.at[1] - (h.h + 0.6) * 0.65]; if (!s.on(q)) return;
  const wet = WET.has(s.classAt(...q)), g = s.heightAt(...q), z = g + (wet ? 0.8 : 0.15), p = rect(q, u, h.l, h.w);
  // the deck on its piles, a railing along the water
  if (wet) {
    const d = rect(q, u, h.l + 1.4, h.w + 1.4);
    s.prism(d, z - 0.22, z, s.plain(WOOD, PLANK));
    walk([...d, d[0]], 2.2, 0.2, (x, y) => { s.rod([x, y], g - 0.5, [x, y], z - 0.1, 0.11, 0x5f4a38); s.rod([x, y], z, [x, y], z + 0.95, 0.05, 0xd8d4c8); });
    d.forEach((a, i) => s.rod(a, z + 0.95, d[(i + 1) % 4], z + 0.95, 0.04, 0xd8d4c8));
  }
  s.prism(p, z, z + h.h, { wall: Wall.PLAIN, roof: h.slope ? Roof.HIP : Roof.PLAIN, slope: h.slope ?? 0, wc: h.wall, rc: h.roof, seed });
  if (!h.slope) s.prism(rect(q, u, h.l + 0.5, h.w + 0.5), z + h.h, z + h.h + 0.16, s.plain(h.roof));
  windows(s, p, z, seed);
  // an awning on posts in front of the longer visible side
  const n: P = u[0] >= 0 ? [u[1], -u[0]] : [-u[1], u[0]], f: P = n[1] < 0 ? n : [-n[0], -n[1]], a: P = [q[0] + f[0] * (h.w / 2 + 0.8), q[1] + f[1] * (h.w / 2 + 0.8)];
  if (hash(seed, 7) < 0.65 && h.h > 2) { s.box(...a, u, h.l * 0.7, 1.7, z + 2.3, z + 2.45, s.plain(pick([0xd9dcdb, 0x8f9a9e, 0x5f7f5a, CREAM], hash(seed, 8)))); for (const e of [-0.33, 0.33]) s.rod([a[0] + u[0] * e * h.l + f[0] * 0.7, a[1] + u[1] * e * h.l + f[1] * 0.7], z, [a[0] + u[0] * e * h.l + f[0] * 0.7, a[1] + u[1] * e * h.l + f[1] * 0.7], z + 2.4, 0.06, 0xd8d4c8); }
  if (h.solar) for (const i of [-0.22, 0.14]) for (const j of [-0.2, 0.2]) s.box(q[0] + u[0] * i * h.l - u[1] * j * h.w, q[1] + u[1] * i * h.l + u[0] * j * h.w, u, h.l * 0.3, h.w * 0.32, z + h.h + 0.2, z + h.h + 0.36, s.plain(0x8d979c, 0x2b3a55));
}

function drawCabin(s: Stage, [x, y, a, l, w, h, wall, roof]: (typeof CABINS)[number], seed: number) {
  const u: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], q: P = [x, y - h * 0.65]; if (!s.on(q)) return;
  const z = s.heightAt(...q), p = rect(q, u, l, w);
  s.box(...q, u, l * 0.85, w * 0.9, z - 0.3, z + 0.35, s.plain(0x3a3f44));
  s.prism(p, z + 0.3, z + h, s.plain(wall, roof));
  s.box(...q, u, l + 0.2, w + 0.2, z + h, z + h + 0.1, s.plain(roof));
  windows(s, p, z + 0.1, seed, 0.3);
  if (l > 4) s.box(x + u[0] * l * 0.12, y - h * 0.65 + u[1] * l * 0.12, u, l * 0.2, w * 0.35, z + h + 0.1, z + h + 0.3, s.plain(GREY));
}

export const agiz: Resort = {
  name: "agiz", zone: ZONES.agiz,
  // the pines of the bank as the satellite has them; none on roofs, on the island or in the water
  tree: (x, y, r, k) => (inside(ISLAND, x, y) || inside(WATER, x, y) || inside(BRAKE, x, y) || taken(x, y) ? null : r < 1.25 ? "bush" : k < 0.85 ? "pine" : "leaf"),

  ground({ paint, way, level }) {
    // the spits are low sand, the bank rises a little with every two metres from the water's edge, and the water lies still and level with the
    // lagoon's, running down to the sea's between the moles
    level(WEST_SPIT, 0.45, 8); level(EAST_SPIT, 0.45, 6);
    for (let k = 0; k < 9; k++) {
      const at = (d: number) => BANK_EDGE.map(([x, y]): P => [x - 0.6 * d, y + 0.8 * d]);
      level(ccw([...at(k * 2 - (k ? 0 : 1.5)), ...at(k * 2 + 2).reverse()]), 0.7 + k * 0.28, k === 8 ? 10 : 0);
    }
    level(WATER, 0.5, 0); level(POND, 0.5, 1.5);
    for (const [y0, y1, z] of [[7874, 7894, 0.05], [7894, 7908, 0.2], [7908, 7922, 0.35]]) level(ccw([[20080, y0], [20126, y0], [20118, y1], [20084, y1]]), z, 0);
    // the earth of the bank, brown under the pines, bare where the cars go; dry sand wherever nothing else lies
    paint(ccw(ZONES.agiz), C.DUNE, o => o === C.GARDEN);
    paint(BANK, C.DUNE);
    paint(ccw([[19880, 7996], [19930, 8044], [20000, 8090], [20100, 8150], [20200, 8210], [20380, 8345], [20462, 8402], [20440, 8376], [20404, 8350], [20350, 8300], [20262, 8250], [20180, 8188], [20100, 8140], [20040, 8104], [19990, 8076], [19940, 8036], [19892, 7998]]), C.GROVE, o => o === C.DUNE);
    for (const p of BARE) paint(ccw(p), C.LOOSE, o => o === C.DUNE || o === C.GROVE);
    for (const [l, w] of TRACKS) way(l, w, C.LOOSE);
    // the concrete slip where boats are hauled out
    paint(ccw([[20150, 8157], [20154.4, 8160.4], [20166.2, 8151], [20159, 8145.6]]), C.CONCRETE);
    // the two spits of sand, the overgrown tongue, the water of the mouth and the pond, the island
    paint(WEST_SPIT, C.SAND); paint(EAST_SPIT, C.SAND); paint(BRAKE, C.DUNE);
    paint(WATER, C.RIVER); paint(POND, C.RIVER);
    paint(ISLAND, C.DUNE, () => true);
    // the sandy track down the western spit and the wheel marks on the beach
    const sand = (o: number) => o === C.SAND;
    for (const [l, w] of [
      [[[19983, 7983], [19992, 7970], [20004, 7956], [20018, 7942], [20028, 7928], [20031, 7912]], 3.4],
      [[[19976, 7890], [20000, 7902], [20022, 7916], [20036, 7930], [20040, 7944]], 0.6], [[[19976, 7884], [20004, 7899], [20028, 7911], [20052, 7918], [20066, 7915]], 0.6],
      [[[19980, 7912], [20004, 7914], [20020, 7906], [20026, 7894], [20012, 7884], [19990, 7872]], 0.5], [[[19968, 7866], [19995, 7880], [20030, 7894], [20060, 7902]], 0.5],
      [[[20128, 7952], [20150, 7972], [20158, 7982]], 2.6], [[[20118, 7962], [20124, 7976], [20124, 7992]], 0.6],
    ] as [P[], number][]) for (let i = 0; i + 1 < l.length; i++) { const u = unit(l[i], l[i + 1]), n: P = [(-u[1] * w) / 2, (u[0] * w) / 2]; paint(ccw([[l[i][0] + n[0], l[i][1] + n[1]], [l[i][0] - n[0], l[i][1] - n[1]], [l[i + 1][0] - n[0], l[i + 1][1] - n[1]], [l[i + 1][0] + n[0], l[i + 1][1] + n[1]]]), C.LOOSE, sand); }
  },

  shapes(s) {
    const { turn, box, rod, plain, on, heightAt, car, person } = s;
    // ---- reeds and brush, tuft by tuft
    BRUSH.forEach(([p, n, tones, size], k) => {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, d = Math.max(...ys) - y0;
      for (let i = 0, put = 0; i < n * 6 && put < n; i++) {
        const q: P = [x0 + hash(k, i, 11) * w, y0 + hash(k, i, 12) * d]; if (!inside(p, ...q)) continue; put++; if (!on(q) || taken(...q) || WET.has(s.classAt(...q))) continue;
        const z = heightAt(...q), r = size * (0.6 + hash(k, i, 13) * 0.8), h = r * (0.9 + hash(k, i, 14) * 1.1), c = pick(tones, hash(k, i, 15));
        turn(...q, [[z - 0.2, r], [z + h * 0.5, r * 0.85], [z + h, 0.1]], c);
      }
    });
    // green bushes and a few small trees that stand out of the reeds
    for (const [i, [x, y, r]] of ([[20215.4, 8139, 2], [20220, 8143.6, 2.6], [20226.4, 8146, 2.2], [20232.6, 8150.6, 1.8], [20244.6, 8160.4, 2.2], [20250, 8165, 1.6], [20223, 8138.4, 1.5],
      [19912, 7934, 1.4], [19928, 7925, 1.6], [19935, 7918, 1.2], [19876.6, 7902, 3.4]] as [number, number, number][]).entries()) s.tree([x, y], r, "bush", i + 900);
    // ---- the riprap: pale stones along the edge of the headland below the lot and of the launching place
    walk([[20030, 8045.4], [20044, 8052], [20052, 8060], [20058, 8064], [20068, 8071], [20073.4, 8077], [20072.6, 8085], [20079, 8089], [20088, 8093.4]], 1.3, 0.3, (x, y, dx, dy, at) => {
      for (const d of [0.2, 1.3]) { const k = Math.round(at * 10 + d * 7), q: P = [x - dy * d + (hash(k, 51) - 0.5), y + dx * d + (hash(k, 52) - 0.5)]; if (on(q) && hash(k, 53) < (d < 1 ? 0.95 : 0.5)) s.boulder(...q, 0.5 + hash(k, 54) * 0.5, k + 8200, [0xe4ddcc, 0xd3c9b4, 0xc2b8a4]); }
    });
    // ---- the moles: pale boulders heaped along their lines, a few fallen off the eastern end
    const stones = [0xd9cfba, 0xcabea6, 0xe7dfcd, 0xb6aa94, 0xd2c5ac];
    MOLES.forEach((m, k) => {
      for (let i = 0; i + 1 < m.length; i++) {
        const [ax, ay, ah] = m[i], [bx, by, bh] = m[i + 1], l = Math.hypot(bx - ax, by - ay), u: P = [(bx - ax) / l, (by - ay) / l];
        for (let a = 0; a < l; a += 1.5) for (let c = -1; c <= 1.001; c += 0.4) {
          const h = ah + ((bh - ah) * a) / l, seed = k * 100000 + i * 1000 + Math.round(a * 7) * 10 + Math.round(c * 5) + 5, x = ax + u[0] * a - u[1] * c * h + (hash(seed, 21) - 0.5) * 0.9, y = ay + u[1] * a + u[0] * c * h + (hash(seed, 22) - 0.5) * 0.9;
          if (on([x, y])) s.boulder(x, y, 0.8 + hash(seed, 23) * 0.55 + (1 - Math.abs(c)) * 0.25, seed, stones);
        }
      }
    });
    for (const [i, [x, y, r]] of ([[20137.4, 7887, 0.8], [20127.6, 7880.4, 0.8], [20136.4, 7879.6, 0.7], [20129, 7875.4, 0.6], [20092.6, 7889.6, 0.7], [20060.4, 7944, 0.7], [20059.4, 7947.6, 0.6], [20135.6, 7894, 0.8], [20117, 7912, 0.7],
      // the stones heaped against the bank below the huts
      [20118, 8108.6, 0.7], [20121, 8114, 0.8], [19972, 7991, 0.6], [19969, 7988, 0.7], [19976, 7996, 0.6], [20008, 8021.6, 0.6], [20016, 8028.4, 0.8], [20021, 8031, 0.9], [20024, 8036, 0.7]] as [number, number, number][]).entries()) if (on([x, y])) s.boulder(x, y, r, i + 7100, stones);
    // ---- the huts, caravans, boats and jetties
    HUTS.forEach((h, i) => drawHut(s, h, 3100 + i));
    CABINS.forEach((c, i) => drawCabin(s, c, 3300 + i));
    BOATS.forEach((b, i) => drawBoat(s, b, 3500 + i, false));
    BEACHED.forEach((b, i) => drawBoat(s, b, 3600 + i, true));
    for (const [a, b, w] of JETTIES) {
      if (!on(a)) continue;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), z = heightAt(...b) + 0.55, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
      box(x, y, u, l, w, z - 0.14, z, plain(WOOD, PLANK));
      for (let d = 0; d <= l; d += 2) for (const e of [-w / 2, w / 2]) { const q: P = [a[0] + u[0] * d - u[1] * e, a[1] + u[1] * d + u[0] * e]; rod(q, z - 1.1, q, z + 0.25, 0.09, 0x5f4a38); }
    }
    // the dark hatch in the pinkish roof and the white upper works of the houseboat with the blue cover
    box(19995.2, 8016.6, [0.56, -0.83], 1.6, 1.4, heightAt(19995, 8016) + 4.2, heightAt(19995, 8016) + 4.9, plain(0x4a3c38, 0x6a5650));
    box(20004, 8028.4, [0.62, -0.79], 3, 3.4, heightAt(20004, 8028) + 0.8, heightAt(20004, 8028) + 2.7, plain(WHITE, WHITE));
    // the grey sheets over half of the red roof, and the wide railed deck of the hut that stands out beyond Kadriye's last bend
    box(20248.4, 8223.4, [0.9, 0.44], 4.8, 2.6, heightAt(20247, 8222) + 3.36, heightAt(20247, 8222) + 4.1, plain(0xd9d6cc, 0xcfccc2));
    const deck = rect([20294, 8244], [0.88, 0.47], 8, 6.4), dz = heightAt(20294, 8244) + 0.7;
    s.prism(deck, dz - 0.2, dz, plain(WOOD, 0xc9b79a));
    deck.forEach((a, i) => { const b = deck[(i + 1) % 4]; rod(a, dz + 0.95, b, dz + 0.95, 0.06, WHITE); for (let t = 0; t < 1; t += 0.25) { const q: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; rod(q, dz - 1.2, q, dz + 0.95, 0.06, WHITE); } });
    // the raft of solar panels beside the houseboat in the east, the plank deck of the hut with a boat at its side
    s.prism(rect([20398, 8321.4], [0.57, -0.82], 6, 4.4), heightAt(20398, 8321) - 0.1, heightAt(20398, 8321) + 0.4, plain(WOOD, PLANK));
    s.solar(rect([20398, 8321.4], [0.57, -0.82], 6, 4.4), heightAt(20398, 8321) + 0.3, [0.57, -0.82], 1.4);
    // ---- the parked cars
    CARS.forEach(([x, y, a, c], i) => { const q: P = [x, y - 0.9]; if (on(q)) car(...q, [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], 4100 + i, c); });
    // ---- what lies about: tables and chairs, stacks, barrels, tarpaulins and nets by the huts and on the shore
    const HEAPS: [number, number, number, number][] = [[19972, 8006, 4, 9], [19984, 8001, 3, 6], [19967, 8036, 4, 7], [19955, 8034, 4, 6], [19986, 8028, 4, 8], [20002, 8040, 4, 7], [19990, 8050, 3, 5],
      [20062, 8072, 4, 12], [20066, 8079, 4, 14], [20058, 8086, 4, 12], [20070, 8092, 3, 8], [20080, 8102, 5, 16], [20096, 8112, 5, 18], [20108, 8108, 5, 18], [20114, 8118, 4, 12], [20094, 8120, 4, 9],
      [20150, 8146, 3, 8], [20170, 8160, 4, 12], [20176, 8174, 5, 14], [20168, 8176, 4, 10], [20204, 8194, 4, 14], [20211, 8197, 3, 9], [20296, 8252, 3, 8], [20326, 8270, 4, 9], [20382, 8318, 4, 8],
      [20401, 8336, 4, 14], [20409, 8334, 3, 8], [20425, 8362, 3, 6], [19940, 7987, 3, 5], [20038, 8096, 3, 5]];
    HEAPS.forEach(([x, y, r, n], k) => {
      for (let i = 0; i < n; i++) {
        const q: P = [x + (hash(k, i, 31) - 0.5) * 2 * r, y + (hash(k, i, 32) - 0.5) * 1.6 * r]; if (!on(q) || WET.has(s.classAt(...q)) || !s.clear(...q, 0.6)) continue;
        const z = heightAt(...q), a = hash(k, i, 33) * 3.14, u: P = [Math.cos(a), Math.sin(a)], v = hash(k, i, 34);
        if (v < 0.14) s.table(q, pick([WHITE, 0xc0453c, 0x3d6fa8], hash(k, i, 35)), a, 0xe8e6de);
        else if (v < 0.3) box(...q, u, 1.6 + hash(k, i, 36) * 1.4, 1.2 + hash(k, i, 37), z, z + 0.25, plain(pick([0x3d6fa8, 0x5f7f5a, 0x8d877c, 0xb9a182, 0xe8e6de], hash(k, i, 38))));
        else if (v < 0.42) turn(...q, [[z, 0.35], [z + 0.9, 0.35]], pick([0x2f5f9e, 0x9a4a3a, 0x3a3f44], hash(k, i, 39)));
        else box(...q, u, 0.5 + hash(k, i, 40) * 1.5, 0.4 + hash(k, i, 41) * 0.8, z, z + 0.3 + hash(k, i, 42) * 0.8, plain(pick([WHITE, WHITE, GREY, CREAM, 0x8a6e58, DARK], hash(k, i, 43))));
      }
    });
    // ---- on the beach: the dark car of the anglers on the western spit with their things, driftwood and litter on the eastern one
    if (on([19994, 7868])) car(19994, 7867.6, [0.9, 0.44], 4190, DARK);
    for (const [x, y, c] of [[19999, 7866.4, WHITE], [19997.2, 7862.8, GREY], [19992.4, 7862, DARK]] as [number, number, number][]) if (on([x, y])) box(x, y, [0.8, 0.6], 1.4, 1, heightAt(x, y), heightAt(x, y) + 0.5, plain(c));
    for (const [x, y, a, l, c] of [[20162, 7996.4, 1.9, 3.4, WHITE], [20163.4, 7999, 0.3, 1.6, CREAM], [20160.6, 8000.6, 2.4, 1.2, WHITE], [20163, 8003.4, 0.8, 0.9, WHITE], [20145, 8014, 2, 3.6, CREAM], [20129.4, 8003, 0.4, 0.9, WHITE], [20146.6, 8008.4, 0, 0.7, WHITE], [20155, 7989, 1, 0.8, 0x6e6258]] as [number, number, number, number, number][]) if (on([x, y])) box(x, y, [Math.cos(a), Math.sin(a)], l, 0.45, heightAt(x, y), heightAt(x, y) + 0.3, plain(c));
    // ---- people about: by the huts, at the cars, two anglers on the moles' side of the beach
    for (const [i, [x, y]] of ([[19981, 8002], [19986, 7998], [20012, 8034], [20030, 8064], [20060, 8069], [20047, 8085], [20093, 8104], [20113, 8121], [20160, 8153], [20205, 8190], [20258, 8236], [20398, 8334], [19996, 7864], [20056, 7928], [20117, 7947]] as P[]).entries()) if (on([x, y])) person(x, y, 4300 + i);
    // lamps the camp has strung up: by the slip, the lot and the eastern huts
    for (const q of [[19970, 8018], [20030, 8066], [20071, 8096], [20150, 8162], [20207, 8199], [20262, 8247], [20404, 8350]] as P[]) s.lamp(q, 3.6);
  },
};
