// Kaya Palazzo Golf Resort, Belek: the S of three half-round blocks in cream and stone under dark barrel roofs, pools on their terraces and the
// water court inside the middle one; the curved terraces of villas round their own lagoons in the north, the conference hall under its solar roof,
// the white tennis hall and the clay courts; south of the blocks the lake pool and its tent bar, the round restaurant, the theatre, the white
// slides, the villas with pools, the crescent pool under sails, the orange sunshades and the flower-shaped pier.
// Measured off the satellite pictures of autumn 2026 (a roof stands 0.65 m up the picture for every metre of height: every wall here is on its
// foot); looks from drone and hotel photographs of 2024 and 2025.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, left, type Pool, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { plain } from "../dumlupinar.ts";
import { pick } from "../props.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xeee8db, WHITE = 0xf8f6f0, STONE = 0xc0a98a, TAN = 0xc6aa90, ROOF = 0x5f6a67, TIMBER = 0x8a6448, LAWN = 0x5c7f46, WATER = 0x74cbdd, VSTONE = 0xa89a88, VROOF = 0x776a63, ORANGE = 0xe79a52;
/** Metres up the picture per metre of height. */
const LEAN = 0.65;
/** Outlines read off roofs `h` metres high, put down on the ground. */
const down = (h: number, p: [number, number][]): P[] => p.map(([x, y]): P => [x, y - LEAN * h]);

// ---- the three half-round blocks: outer and inner foot of the facades, rib by rib -------------------------------------------------------------
type Rib = [number, number, number, number];
/** The western one, open to the south-west, from its flat end behind to the stepped front. */
const WEST: Rib[] = [[23999.9, 10789.8, 23999.9, 10777.5], [24012, 10790.5, 24010.6, 10777.5], [24024, 10788, 24021, 10775], [24035, 10781, 24032, 10769], [24044, 10772, 24041, 10760], [24053.5, 10761.5, 24050, 10747.7], [24062.7, 10747.7, 24056.5, 10735], [24068.8, 10737, 24058, 10731.6]];
/** The middle one, a horseshoe open to the south: from its western foot over the top to the eastern one. */
const MIDDLE: Rib[] = [[24074, 10741, 24083, 10749], [24063, 10754, 24073, 10761], [24053, 10769, 24064.5, 10772], [24046, 10785, 24058, 10786], [24043, 10800, 24056, 10801], [24045, 10817, 24059, 10812], [24052, 10829.5, 24066.5, 10822.7], [24065, 10841, 24075, 10830.5], [24079, 10848.5, 24083, 10834.5], [24095, 10850.5, 24094, 10836.7], [24110, 10847, 24105, 10834.5], [24124, 10840, 24116, 10828.5], [24135, 10831.5, 24125, 10821.5], [24145, 10822, 24134, 10813.5], [24154, 10813, 24143, 10804], [24161, 10807, 24149.5, 10797]];
/** The eastern one, open to the east, from the hall behind to the front. */
const EAST: Rib[] = [[24165, 10906, 24171, 10895], [24153, 10900.8, 24159, 10889], [24143.8, 10893, 24151, 10882], [24136.5, 10882, 24145, 10874], [24134, 10870, 24142.5, 10866], [24134.6, 10859, 24142.5, 10857], [24137.7, 10848.7, 24146, 10845], [24144, 10836.5, 24152, 10831], [24152, 10824, 24159, 10818.5], [24160.6, 10813.5, 24167, 10808]];
/** The inner wall of the pool terrace round the water court, from west over the top to east. */
const COURT_WALL: P[] = [[24071.7, 10783.2], [24068.3, 10791.8], [24067.7, 10801.8], [24070.3, 10810.5], [24076.3, 10817.2], [24085, 10821.2], [24092.3, 10822.2], [24099, 10820.5], [24107, 10816.5], [24115, 10809.8], [24121.7, 10802.5], [24125, 10798]];
/** The pools on that terrace, along their middles. */
const TERRACE_POOLS: P[][] = [[[24064, 10809], [24061, 10801.5], [24060.5, 10793.5], [24062, 10787.5]], [[24063.5, 10812.5], [24066.5, 10818.8], [24072, 10823.4], [24078.5, 10827.3], [24085, 10829.3], [24089.8, 10829.7]], [[24094.3, 10829.6], [24101.7, 10828.5], [24108, 10825.6], [24113.7, 10821.8]]];
/** The terrace at the foot of the western block, and the two arms of its pool. */
const WEST_DECK: P[] = [[24000, 10777], [24010.6, 10777.5], [24021, 10775], [24032, 10769], [24041, 10760], [24050, 10747.7], [24056.5, 10735], [24058, 10722], [24056, 10714], [24040, 10712], [24034, 10718], [24028, 10736], [24018, 10749], [24010, 10756], [24002, 10762]];
const WEST_POOL: P[][] = [[[24015.3, 10764.4], [24029.6, 10754.8], [24026, 10749.6], [24012, 10757.8]], [[24026, 10749.6], [24031.3, 10753.5], [24037.4, 10746], [24046.9, 10729.6], [24048.7, 10721], [24042, 10719.7], [24039.6, 10728.8], [24034, 10738], [24028.7, 10746]]];
/** The curved terraces of the courtyard under striped canvas (right) and grey-brown slats (left): outer and inner edge. */
const CANVAS: Rib[] = [[24081.7, 10816.7, 24083.7, 10810], [24092, 10817, 24092, 10810], [24101.7, 10813.3, 24101.7, 10806.7], [24111.7, 10804.7, 24108.3, 10799.3], [24120.3, 10795.3, 24115, 10790.7], [24125.7, 10785.3, 24119, 10782], [24127, 10775.3, 24121, 10772.7], [24125.7, 10768.7, 24120.5, 10768]];
const SLATS: Rib[] = [[24080.5, 10816, 24084, 10810], [24071.5, 10807, 24078.5, 10803], [24069.5, 10796, 24077.5, 10795], [24071, 10787, 24079, 10788], [24075, 10781, 24082.5, 10784]];
/** The long curved restaurant under its ribbed roof along the foot of the western tower. */
const PERGOLA: Rib[] = [[24045, 10705, 24047, 10715], [24055, 10704, 24058, 10716], [24066, 10706, 24069, 10719], [24077, 10710.5, 24079, 10724], [24086, 10717.5, 24087, 10731.5], [24094, 10725, 24092.5, 10740], [24100, 10733, 24096.5, 10747]];
/** The water of the court. */
const POND: P[] = [[24075.7, 10798.3], [24077, 10805], [24080.3, 10809], [24085, 10811], [24089.7, 10811.7], [24095, 10810.3], [24100.3, 10807.7], [24104.3, 10803.7], [24109.7, 10798.3], [24115, 10789.7], [24119.7, 10781.7], [24121, 10771.7], [24119, 10761.7], [24115, 10755], [24110, 10750], [24101.7, 10751.7], [24095, 10758], [24087, 10768], [24083, 10778], [24079, 10785], [24076.3, 10791.7]];
/** The boardwalk out of the court and over the lake pool. */
const WALK: P[] = [[24090, 10798], [24102, 10782], [24112, 10766], [24118, 10757], [24126, 10745], [24130, 10737], [24139, 10727], [24150, 10712], [24160, 10697], [24167, 10688], [24173, 10680]];

// ---- south of the blocks ----------------------------------------------------------------------------------------------------------------------
const LAKE: P[] = [[24110.7, 10704.8], [24111.8, 10706.8], [24116.1, 10708.8], [24120.7, 10709.7], [24124.3, 10716.7], [24126.1, 10721.3], [24124.1, 10725.2], [24122.7, 10729], [24124.6, 10730.9], [24129.7, 10730.1], [24133.7, 10730.9], [24139, 10732.6], [24143.3, 10734.6], [24152.4, 10736.9], [24159.2, 10740.3], [24164.9, 10745.6], [24167.7, 10750.7], [24167.7, 10754.7], [24170.5, 10758.1], [24174.5, 10758.7], [24176.2, 10755.3], [24174.5, 10750.7], [24169.6, 10747.9], [24169.4, 10744.8], [24172.8, 10742.8], [24180.2, 10743.7], [24183.2, 10741.1], [24178.5, 10740], [24173, 10739.4], [24170.5, 10736], [24170.8, 10732], [24174.2, 10727.8], [24178.7, 10722.4], [24180.5, 10716.7], [24179.4, 10708.8], [24176.2, 10704.3], [24173, 10699.5], [24173, 10695.8], [24177.3, 10693.2], [24183, 10695.8], [24185, 10694.3], [24179.6, 10690.7], [24170.8, 10689.5], [24165.8, 10686.7], [24163.7, 10682.5], [24162.6, 10675.9], [24159.2, 10670.5], [24154.9, 10664.8], [24152.4, 10661.4], [24148.8, 10659.8], [24145.6, 10661], [24142.4, 10665.7], [24138.8, 10669.1], [24137.4, 10673.7], [24139, 10677.1], [24143.3, 10678.4], [24150.1, 10679.1], [24152.6, 10683.9], [24154.7, 10688.4], [24152.2, 10695.2], [24143.3, 10699.7], [24136.5, 10702], [24132, 10699.5], [24129.7, 10694.6], [24127.2, 10690.9], [24121.8, 10690.7], [24116.1, 10692], [24111.4, 10695.2], [24109.3, 10698.8]];
/** The darker rounds on its floor: where, how big. */
const DEEPS: [number, number, number][] = [[24117.5, 10700.5, 4.5], [24138, 10715.5, 4], [24145, 10727, 3.5], [24173, 10717, 4], [24146, 10669, 4.5], [24155, 10704, 3.5]];
/** Islands in it: centre, radius. */
const ISLES: [number, number, number][] = [[24129.5, 10726, 3.6], [24143, 10713, 3.8], [24160, 10728, 4.6], [24163, 10712, 4.2], [24178, 10697, 3.6], [24172.5, 10748.5, 2.4]];
const CRESCENT: P[] = [[24222.5, 10714.2], [24225.2, 10717.4], [24230.6, 10719], [24240.3, 10717.9], [24246.8, 10719], [24255.4, 10721.7], [24261.8, 10724.9], [24268.3, 10730.3], [24272.8, 10736.8], [24276.1, 10740.5], [24280.4, 10740], [24283.9, 10737], [24284.5, 10732.5], [24282.3, 10726.9], [24278.9, 10721.5], [24274.8, 10715.2], [24270.2, 10709.8], [24265.1, 10705], [24257.3, 10701.8], [24248.9, 10699.6], [24240.3, 10699.6], [24233.8, 10701.2], [24228.5, 10704.5], [24224.2, 10708.8], [24222.2, 10711.8]];
/** The S-shaped pool below the eastern block. */
const SPOOL: P[] = [[24146, 10864], [24148.2, 10870], [24153, 10876], [24158, 10881], [24166, 10885.5], [24170, 10885], [24170.2, 10882], [24176, 10877], [24180, 10876], [24180, 10872.2], [24176.2, 10873], [24167, 10877], [24161, 10877.8], [24156, 10874], [24154, 10870], [24153, 10864], [24156, 10859], [24162, 10855], [24167, 10851], [24174, 10850], [24176.2, 10846], [24170, 10845], [24164.5, 10844], [24162, 10840], [24163, 10835], [24162.2, 10833.2], [24158.2, 10836], [24157.8, 10842], [24160, 10846.8], [24161.8, 10848.8], [24157, 10851], [24152, 10854], [24150, 10855.5], [24150.8, 10850], [24152.8, 10844], [24149, 10847.8], [24146, 10854], [24145.2, 10860]];
const KIDS: P[] = [[24044, 10677], [24050, 10680], [24056, 10679], [24064, 10675.7], [24061, 10671.5], [24058, 10668.7], [24056, 10665], [24052, 10663], [24050, 10666], [24047, 10670.6]];
const SPLASH: P[] = [[24091, 10621.5], [24105, 10629], [24111, 10618], [24098, 10611]];
/** The four villas behind hedges: roof, pool. */
const VILLAS: [P[], P[]][] = [
  [[[24193, 10754], [24205, 10759.5], [24211, 10745.5], [24200.5, 10740]], [[24200.5, 10738], [24211, 10745], [24217, 10735.7], [24213, 10733], [24210.5, 10737], [24204, 10732.5]]],
  [[[24200.5, 10769], [24214.4, 10775.5], [24221.4, 10761], [24209, 10756]], [[24209, 10755.5], [24222, 10761], [24226, 10752], [24222, 10750], [24219.5, 10753], [24212, 10749]]],
  [[[24213.4, 10783], [24228.4, 10790], [24236, 10775], [24222, 10768.5]], [[24222.5, 10768], [24234.5, 10775], [24240, 10765], [24235.5, 10762.5], [24233, 10766], [24227, 10760]]],
  [[[24239.7, 10776], [24254, 10781], [24261, 10767], [24247, 10761]], [[24247, 10760], [24262, 10766], [24272, 10757.5], [24266, 10754], [24264, 10757], [24252, 10752]]],
];

// ---- the villa terraces of the north, their roofs as read off the picture (4 m high) -------------------------------------------------------------
type Cover = "tan" | "green" | "solar" | "stripe" | "red";
const COVER: Record<Cover, number> = { tan: 0xcdb99c, green: 0x55764e, solar: 0x5d6163, stripe: 0xd9ccb6, red: 0x8d6f66 };
/** Outline, what covers the roof, and the side that looks into the water, where rooms, loungers and posts stand. */
const TERRACES: [[number, number][], Cover, [number, number][]?][] = [
  [[[24027, 10987], [24039, 10990], [24051.5, 10994], [24067, 10997.6], [24081, 10999.5], [24106, 11001], [24106, 11013], [24076.7, 11011.6], [24048.7, 11007.4], [24024.4, 10998.5]], "tan", [[24027, 10987], [24039, 10990], [24051.5, 10994], [24067, 10997.6], [24081, 10999.5], [24104, 11001]]],
  [[[23974, 10970], [23992.7, 10980.8], [23999, 10970.5], [23981.5, 10959]], "green", [[23981.5, 10959], [23999, 10970.5]]],
  [[[24002.5, 10985], [24011, 10987.8], [24015, 10981], [24006.7, 10977]], "green", [[24006.7, 10977], [24015, 10981]]],
  [[[24003, 10943.4], [24015, 10938], [24025, 10942.5], [24039, 10948], [24051.5, 10952.8], [24048.7, 10967.7], [24037, 10964], [24025, 10958.4], [24012, 10951]], "stripe", [[24048.7, 10967.7], [24037, 10964], [24025, 10958.4], [24012, 10951], [24003, 10943.4]]],
  [[[24050, 10966], [24070, 10969], [24069, 10974], [24050, 10971]], "tan"],
  [[[24060, 10947], [24072, 10949], [24073, 10961], [24062, 10961]], "green", [[24073, 10961], [24062, 10961]]],
  [[[24078, 10953], [24099, 10954], [24099, 10964], [24078, 10964]], "green", [[24099, 10964], [24078, 10964]]],
  [[[24074, 10969], [24097, 10969], [24097, 10980], [24074, 10979]], "stripe"],
  [[[24041, 10933], [24053, 10924.8], [24067, 10930], [24081, 10933], [24093.5, 10935], [24093.5, 10945], [24081, 10944], [24067, 10942.5], [24053, 10938.8]], "solar", [[24047, 10921], [24053, 10924.8], [24067, 10930], [24081, 10933], [24093.5, 10935]]],
  [[[24093.5, 10933], [24108, 10933], [24108, 10945], [24093.5, 10945]], "green", [[24093.5, 10933], [24108, 10933]]],
  [[[24031, 10933], [24046, 10937], [24056, 10947], [24040, 10945]], "red"],
  [[[24040, 10890], [24047, 10880], [24059.5, 10885], [24071.6, 10893], [24089, 10894], [24087, 10906.5], [24071.6, 10903.5], [24051, 10894]], "tan", [[24087, 10906.5], [24071.6, 10903.5], [24051, 10894], [24040, 10890]]],
  [[[24002.7, 10836.6], [24014, 10833], [24021.4, 10846], [24029.8, 10861.8], [24037, 10876.8], [24034.4, 10880.5], [24026, 10872], [24016.7, 10862.8], [24007.4, 10849.7]], "tan", [[24002.7, 10836.6], [24007.4, 10849.7], [24016.7, 10862.8], [24026, 10872], [24034.4, 10880.5]]],
  [[[23964, 10834], [23978, 10829], [23983, 10855], [23990.6, 10868], [23999, 10881], [24008, 10894.5], [24018.6, 10902], [24011, 10911], [24002.7, 10905], [23991.5, 10891], [23982, 10877.7], [23975, 10863], [23967, 10848]], "stripe", [[23978, 10829], [23983, 10855], [23990.6, 10868], [23999, 10881], [24008, 10894.5], [24018.6, 10902]]],
  [[[23953, 10861], [23965, 10858], [23970, 10875], [23975, 10885], [23984, 10897], [23993, 10908.5], [23990, 10918.8], [23984, 10913], [23975, 10900], [23965, 10886], [23958, 10876]], "solar", [[23965, 10858], [23970, 10875], [23975, 10885], [23984, 10897], [23993, 10908.5]]],
  [[[23988, 10910], [23997, 10921.6], [24004, 10914], [23994, 10905]], "green"],
  [[[23924, 10901], [23933, 10890], [23939, 10897], [23950, 10913], [23962, 10930], [23978, 10949], [23975, 10958], [23969, 10954], [23957, 10942.5], [23939, 10922]], "solar", [[23933, 10890], [23939, 10897], [23950, 10913], [23962, 10930], [23978, 10949]]],
  [[[23919, 10893], [23928, 10886], [23933, 10890], [23924, 10901]], "green"],
];
/** The lagoons the villas step into. */
const LAGOONS: P[][] = [
  [[23996, 10935], [23986, 10950], [23982, 10958], [23996, 10970], [24012, 10978], [24024, 10985], [24050, 10992], [24080, 10996], [24103, 10996], [24103, 10983], [24075, 10978], [24058, 10975], [24048, 10965], [24025, 10956], [24003, 10941]],
  [[24036, 10915], [24050, 10917], [24067, 10923], [24081, 10926], [24107, 10928], [24105, 10916], [24090, 10912], [24075, 10914], [24062, 10910], [24050, 10906], [24040, 10903]],
  [[23979, 10830], [23984, 10848], [23992, 10864], [24003, 10879], [24012, 10889], [24019, 10882], [24010, 10868], [24002, 10855], [23999, 10846], [24000, 10834], [23995, 10826], [23985, 10826]],
  [[23956, 10854], [23961, 10870], [23969, 10881], [23977, 10894], [23985, 10905], [23992, 10906], [23986, 10896], [23978, 10882], [23970, 10870], [23966, 10858]],
  [[23936, 10886], [23944, 10898], [23953, 10910], [23964, 10926], [23971, 10924], [23968, 10913], [23960, 10900], [23952, 10890], [23944, 10883]],
];

// ---- the beach and the pier -------------------------------------------------------------------------------------------------------------------
/** Rows of orange sunshades: the first, how many; they run along the shore, 4.95 m apart. */
const SHADES: [number, number, number][] = [
  [24142, 10605.2, 12], [24135, 10606.5, 13], [24141, 10616.5, 10],
  [24202, 10625.5, 12], [24199.5, 10629.5, 12], [24196, 10636, 11], [24197.5, 10644, 9], [24200.5, 10650, 9], [24215.5, 10663.5, 3],
];
/** The dark-roofed cabanas east of the sails. */
const CABANAS: P[] = [[24254, 10667], [24260, 10671], [24266, 10674], [24271.5, 10677], [24276, 10680], [24281, 10682], [24257.5, 10661], [24262, 10664], [24268, 10666.5], [24272.6, 10669.5], [24278.5, 10672.5], [24283, 10674.5]];
const PLATFORM: P[] = [[24224.2, 10563.5], [24238.4, 10568.6], [24249.4, 10549.7], [24246.2, 10545], [24235.2, 10540.3], [24230.8, 10543.4], [24225.8, 10554.4], [24221.9, 10560.7]];
/** Its twelve cabins: under the tent's middle, at the plunge pool beyond. */
const PETALS: [P, P][] = [
  [[24217.1, 10560.7], [24210.8, 10555.2]], [[24220.3, 10554.1], [24213.5, 10549.4]], [[24225.8, 10545], [24219.5, 10539.5]], [[24228.9, 10538.4], [24221.9, 10534]],
  [[24234.4, 10534], [24237.6, 10526.1]], [[24241, 10537.1], [24243.4, 10528.9]], [[24247.3, 10540.6], [24251.3, 10533.2]], [[24253.3, 10544.7], [24256.4, 10535.8]],
  [[24253.8, 10551.6], [24259.1, 10553.6]], [[24250.6, 10557.5], [24256.4, 10558.8]], [[24245.4, 10567.3], [24251.3, 10569.3]], [[24242, 10573.3], [24248.1, 10574.8]],
];
const PIER: P[] = [[24203, 10608], [24206.5, 10610], [24232.5, 10564.5], [24229, 10562.5]];

/** The clay courts: centre; all lie the same way. */
const TENNIS: P[] = [[23849.8, 11022.7], [23865, 11029], [23882, 11036], [23898.6, 11043], [23920.7, 11044], [23937.7, 11051], [23960, 11045], [23977.4, 11050.6]];
const PARKING_NORTH: P[] = [[24090, 11018], [24107, 11046], [24128, 11038], [24184, 11022], [24184, 11010], [24126, 11012], [24122, 11000], [24104, 11004]];
const BEACH: P[] = [[23990, 10534], [24090, 10587], [24115, 10588], [24140, 10606], [24190, 10638], [24245, 10668], [24285, 10688], [24335, 10716], [24360, 10690], [24260, 10540], [24100, 10420], [24030, 10420]];
const SPINE: P[] = [[24035, 10930], [24018, 10926], [24005, 10916], [23996, 10925], [23982, 10945], [23968, 10962], [23958, 10975]];

const quad = (a: Rib, b: Rib): P[] => ccw([[a[2], a[3]], [b[2], b[3]], [b[0], b[1]], [a[0], a[1]]]);
/** Ribs made finer: `n` pieces between two, on a smooth line. */
const fine = (s: Stage, r: Rib[], n: number): Rib[] => { const o = s.bend(r.map((q): [number, number, number] => [q[0], q[1], 0]), n), i = s.bend(r.map((q): [number, number, number] => [q[2], q[3], 0]), n); return o.map((q, k): Rib => [q[0], q[1], i[k][0], i[k][1]]); };
/** The rib moved: its outer end `o` metres further out, its inner end `i` metres towards the outer. */
const shift = ([ox, oy, ix, iy]: Rib, o: number, i: number): Rib => { const d = unit([ix, iy], [ox, oy]); return [ox + d[0] * o, oy + d[1] * o, ix + d[0] * i, iy + d[1] * i]; };
/** A roof plane rising from the edge `a`–`b` by `rise` over the way to `m`. */
const slope = (a: P, b: P, m: P, z: number, rise: number): [number, number, number] => { const u = unit(a, b), n = left(u), d = (m[0] - a[0]) * n[0] + (m[1] - a[1]) * n[1], k = rise / d; return [n[0] * k, n[1] * k, z - k * (a[0] * n[0] + a[1] * n[1])]; };

/** A line of white railing with glass under it. */
function rails(s: Stage, l: P[], z: number) { walk(l, 2, 1, (x, y, dx, dy) => { s.box(x, y, [dx, dy], 2.05, 0.12, z, z + 0.85, plain(0xc4d3d8, WHITE, { airy: true })); }); }

/** Lamps under water, a metre in from a pool's edge: by day they are the water's colour. */
function underwater(s: Stage, pool: P[], z: number, colour = 0x2f9fc0) {
  walk([...pool, pool[0]], 3.2, 1.6, (x, y, dx, dy) => { const q: P = inside(pool, x - dy, y + dx) ? [x - dy, y + dx] : [x + dy, y - dx]; if (s.on(q)) s.box(...q, [dx, dy], 3.3, 1.2, z - 0.1, z + 0.04, plain(0x52c7da, 0x52c7da, { neon: colour, airy: true })); });
}

/** A half-round block: two storeys of stone, four white ones with their balconies, a floor of windows set back, and the dark barrel roof over all. */
function block(s: Stage, ribs: Rib[], z: number, k0: number) {
  const r = fine(s, ribs, 2);
  for (let k = 0; k + 1 < r.length; k++) {
    const a = r[k], b = r[k + 1], q = quad(a, b);
    s.prism(q, z - 1, z + 9.5, { wall: Wall.STONE, wc: STONE, rc: TAN, roof: Roof.PLAIN });
    s.prism(q, z + 8.5, z + 22.6, { wall: Wall.CUBES, wc: CREAM, rc: 0xcfc6b8, roof: Roof.PLAIN, floor: 3.27, seed: k0 + k });
    s.prism(quad(shift(a, 0, 1.4), shift(b, 0, 1.4)), z + 21.6, z + 26, { wall: Wall.GLASS, wc: 0x9ea4a0, rc: ROOF, roof: Roof.PLAIN });
    // the roof: up from the eaves to a ridge in the middle, ribbed sheet
    const ea = shift(a, 0.8, -0.3), eb = shift(b, 0.8, -0.3), ma: P = [(ea[0] + ea[2]) / 2, (ea[1] + ea[3]) / 2], mb: P = [(eb[0] + eb[2]) / 2, (eb[1] + eb[3]) / 2];
    // each half: from its eave (one end on this rib, one on the next) up to the ridge
    for (const [p0, p1, r1, r0] of [[[ea[2], ea[3]], [eb[2], eb[3]], mb, ma], [[eb[0], eb[1]], [ea[0], ea[1]], ma, mb]] as [P, P, P, P][])
      s.prism(ccw([p0, p1, r1, r0]), z + 25.6, z + 28.2, { roof: Roof.SEAM, wall: Wall.PLAIN, wc: 0x56605f, rc: ROOF, plane: slope(p0, p1, r0, z + 25.9, 2.2) });
  }
  // more rooms lit at night: each lies on a window of the white floors, facing the viewer
  for (let k = 0; k + 1 < r.length; k++) for (const [a, b, o] of [[[r[k][2], r[k][3]], [r[k + 1][2], r[k + 1][3]], [r[k][0], r[k][1]]], [[r[k][0], r[k][1]], [r[k + 1][0], r[k + 1][1]], [r[k][2], r[k][3]]]] as [P, P, P][]) {
    const u = unit(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 3.6)), out = unit(o, a);
    if (Math.abs(u[0]) < 0.2 || out[1] > -0.1) continue;
    for (let j = 0; j < n; j++) for (let f = 0; f < 4; f++) {
      if (hash(k0 + k, j * 8 + f, 3051) > 0.34) continue;
      const t = ((j + 0.5) * len) / n, lo = z + 9.5 + f * 3.27 + 1.3;
      s.box(a[0] + u[0] * t + out[0] * 0.08, a[1] + u[1] * t + out[1] * 0.08, u, (len / n) * 0.7, 0.14, lo, Math.min(lo + 1.45, z + 21.3), plain(0x4f6070, 0x4f6070, { neon: 0xffcf80, airy: true }));
    }
  }
  // white fins between the bays, a cornice over the stone, railings before the top floor, a warm line under the eaves
  const inner = r.map((q): P => [q[2], q[3]]);
  for (const q of r) for (const [x, y, ox, oy] of [[q[2], q[3], q[0], q[1]], [q[0], q[1], q[2], q[3]]]) { const d = unit([ox, oy], [x, y]); s.box(x + d[0] * 0.25, y + d[1] * 0.25, d, 0.7, 0.34, z + 9.5, z + 22.6, plain(WHITE)); }
  walk(inner, 2, 1, (x, y, dx, dy) => { s.box(x, y, [dx, dy], 2.05, 0.7, z + 9.3, z + 9.9, plain(WHITE)); s.box(x, y, [dx, dy], 2.05, 0.6, z + 22.4, z + 22.8, plain(WHITE)); s.box(x, y, [dx, dy], 1.2, 0.12, z + 25.2, z + 25.4, plain(0xd9d2c4, 0xd9d2c4, { neon: 0xffcf8a, airy: true })); });
  rails(s, inner, z + 22.8);
}

/** The green wash the middle block's front is lit with at night. */
const WASH = plain(WHITE, WHITE, { neon: 0x58c8a0, airy: true });

/** The stepped fronts where the roofs end: `at` the end of the block, `a` out of it, tiers `len` long and their tops; the last wears an arched roof. */
function tower(s: Stage, at: P, a: P, w: number, z: number, lens: [number, number, number, number], seed: number) {
  const c = (l: number): P => [at[0] + (a[0] * l) / 2, at[1] + (a[1] * l) / 2], n = left(a), tip = (l: number, side = 0): P => [at[0] + a[0] * l + n[0] * side, at[1] + a[1] * l + n[1] * side];
  const [l0, l1, l2, l3] = lens;
  s.prism(rect(c(l0), a, l0, w), z - 1, z + 9.5, { wall: Wall.STONE, wc: STONE, rc: TAN, roof: Roof.PLAIN, floor: 4 });
  s.prism(rect(c(l1), a, l1, w - 1.6), z + 8.5, z + 19.3, { wall: Wall.CUBES, wc: CREAM, rc: TAN, roof: Roof.PLAIN, floor: 3.27, seed });
  s.prism(rect(c(l2), a, l2, w - 2.4), z + 18.3, z + 22.6, { wall: Wall.CUBES, wc: CREAM, rc: TAN, roof: Roof.PLAIN, floor: 3.27, seed: seed + 1 });
  s.prism(rect([at[0] + a[0] * (l3 / 2 - 2), at[1] + a[1] * (l3 / 2 - 2)], a, l3 + 2, w - 3.4), z + 21.6, z + 25.6, { wall: Wall.GLASS, wc: CREAM, roof: Roof.VAULT, slope: 0.36, rc: ROOF });
  // the white frame of the arch, the shaded slot down the middle of the front, railings round the terraces
  for (const side of [-1, 1]) { const e = tip(l3 - 1, side * (w - 3.4) * 0.5); s.box(e[0], e[1], a, 2.4, 0.5, z + 22.6, z + 25.8, plain(WHITE)); }
  for (const [l, lo, hi] of [[l1, 9.5, 19.3], [l2, 19.3, 22.6]]) { const q = tip(l + 0.05); s.box(q[0], q[1], n, 2.6, 0.2, z + lo, z + hi, plain(0x565d63, TAN)); for (let h = lo + 3.1; h < hi; h += 3.27) s.box(q[0] + a[0] * 0.4, q[1] + a[1] * 0.4, n, 3, 0.9, z + h - 0.25, z + h, plain(WHITE)); }
  for (const [l, half, h] of [[l0, w / 2, 9.5], [l1, w / 2 - 0.8, 19.3], [l2, w / 2 - 1.2, 22.6]]) { const e = [tip(l - 4, -half), tip(l, -half), tip(l, half), tip(l - 4, half)]; rails(s, e, z + h); walk(e, 2, 1, (x, y, dx, dy) => { s.box(x, y, [dx, dy], 2.05, 0.4, z + h - 0.3, z + h, plain(WHITE)); }); }
  // tall windows in the stone front
  for (let i = -1; i <= 1; i++) { const q = tip(l0 + 0.08, i * 3.4); s.box(q[0], q[1], n, 1.7, 0.15, z + 4.6, z + 8, plain(0x3d4852, 0x3d4852, { neon: i ? 0xffcf7a : undefined })); }
}

/** The blocks and what is on their roofs. */
function hotel(s: Stage) {
  const { box, prism, turn, rod, heightAt, solar, plant } = s, z = heightAt(24095, 10840);
  block(s, WEST, z, 0); block(s, MIDDLE, z, 7); block(s, EAST, z, 23);
  walk(MIDDLE.slice(2, 15).map((q): P => [q[2], q[3]]), 2, 1, (x, y, dx, dy) => { for (const h of [9.95, 16.3]) box(x, y, [dx, dy], 1.5, 0.8, z + h, z + h + 0.12, WASH); });
  tower(s, [24063.4, 10733.5], [0.08, -0.997], 16.5, z, [14, 9.5, 5.5, 4], 40);
  tower(s, [24078.5, 10745], [0.66, -0.75], 16, z, [16, 11.5, 7.5, 5], 44);
  tower(s, [24155, 10802], [-0.14, -0.99], 17, z, [23, 16, 10, 6], 48);
  tower(s, [24163.8, 10810.7], [0.4, -0.917], 14, z, [18, 13, 8, 5], 52);
  // the flat roofs between the arcs: solar panels, machines, the white tent of the roof bar
  const roofs: [P[], number][] = [[[[24026, 10789], [24034, 10796.5], [24046, 10801], [24051, 10788], [24057, 10772], [24066, 10758], [24073, 10748], [24068, 10741], [24062, 10752], [24054, 10763], [24044, 10774], [24035, 10783]], 22.8], [[[24134, 10850], [24137, 10845], [24143, 10834], [24150, 10824], [24160, 10815], [24155, 10811], [24146, 10820], [24137, 10829], [24127, 10838], [24126, 10848]], 22.8]];
  for (const [p, h] of roofs) { const q = ccw(p); prism(q, z - 1, z + h, { wall: Wall.CUBES, wc: CREAM, rc: 0xb4a797, roof: Roof.PLAIN, floor: 3.27 }); solar(q, z + h, unit(p[0], p[3]), 2.4); plant(q, z + h, 14, 3101 + p.length); }
  for (const [x, y] of [[24046, 10779], [24058, 10762], [24149, 10827], [24130, 10842]]) { box(x, y, [0.8, -0.6], 5, 4, z + 22.8, z + 24.8, plain(CREAM, TAN)); box(x, y, [0.8, -0.6], 5.6, 4.6, z + 24.8, z + 25.1, plain(WHITE)); }
  prism(ccw([[24133, 10846], [24137, 10843], [24134, 10839], [24130, 10842]]), z + 25.2, z + 25.5, { roof: Roof.TENT, slope: 0.5, wc: WHITE, rc: WHITE });
  // the fan of dark glass over the hall of the entrance
  const fan = ccw([[24106, 10851], [24109, 10858], [24117, 10865], [24130, 10868], [24132, 10850], [24126, 10840], [24118, 10844]]);
  prism(fan, z - 1, z + 24.5, { wall: Wall.GLASS, wc: CREAM, rc: 0x2b3a50, roof: Roof.PYRAMID, slope: 0.16 });
  for (let i = 0; i <= 4; i++) { const t = i / 4, q: P = t < 0.5 ? [24107 + 20 * t, 10854 + 25 * t] : [24117 + (t - 0.5) * 28, 10866.5 + (t - 0.5) * 3]; rod([24126, 10841], z + 27.4, q, z + 25, 0.09, 0x9fb0b8); }
  // stair and lift heads standing out behind the roofs, the flat end of the western arc
  for (const [x, y, w] of [[24057, 10836, 5], [24070, 10845, 6], [24104, 10849, 3.5], [24171, 10900, 8], [24000.5, 10785.5, 5]]) { box(x, y, [0.94, 0.34], w, 4.5, z - 1, z + 29, { wall: Wall.PLAIN, wc: CREAM, rc: 0xd8cfc0 }); box(x, y, [0.94, 0.34], 2, 2, z + 29, z + 30, plain(0xb9bec1, 0xd9dcdb)); }
  // the round white roof of the ballroom behind the western arc, and the entrance's green canopy and fountain behind the middle one
  prism(ccw([[24000, 10792], [23999, 10806], [24003, 10816], [24012, 10825], [24024, 10829], [24036, 10825], [24043, 10815], [24043, 10800]]), z - 1, z + 8, { wall: Wall.SCHOOL, floor: 3.8, wc: CREAM, rc: 0xe7e3da });
  prism(ccw([[24005, 10800], [24006, 10810], [24012, 10819], [24024, 10823], [24035, 10819], [24039, 10810]]), z + 8, z + 8.5, { wc: 0xd9d4c8, rc: 0xcfcbc2 });
  for (const [x, y] of [[24012, 10812], [24022, 10816], [24032, 10813]]) box(x, y, [1, 0], 4, 3, z + 8.5, z + 9.1, plain(0xb9bec1, 0x6d8496));
  prism(ccw([[24109, 10850], [24122, 10850], [24122, 10872], [24117, 10877], [24110, 10872]]), z + 5, z + 5.5, { wc: WHITE, rc: 0x4f8a52, roof: Roof.PLAIN });
  for (const [x, y] of [[24110.5, 10872], [24120.5, 10872]]) rod([x, y], z, [x, y], z + 5, 0.3, WHITE);
  turn(24117, 10884, [[z, 3], [z + 0.3, 3], [z + 0.32, 2.4]], 0xdfe9ea); turn(24117, 10884, [[z, 2.3], [z + 0.36, 2.3]], 0x62b8d0);
}

/** A pool up on a terrace: water that glows at night. */
const RAISED = plain(0x9bd8e4, WATER, { roof: Roof.PLAIN, neon: 0x35b8e8 });

/** The pool terraces of the two blocks and the water court with its boardwalk. */
function courtyard(s: Stage) {
  const { box, prism, turn, rod, heightAt, person, palm, bend } = s, z = heightAt(24095, 10800), top = z + 9.5;
  // the terrace ring of the middle block: stone wall with tall windows to the court, grass on top, the three pools and their loungers
  const inner = MIDDLE.slice(3, 15).map((q): P => [q[2], q[3]]), ring = ccw([...COURT_WALL, ...inner.reverse()]);
  prism(ring, z - 1, top, { wall: Wall.STONE, wc: STONE, rc: LAWN, roof: Roof.PLAIN });
  walk(COURT_WALL, 3.3, 1.6, (x, y, dx, dy, i) => {
    const n: P = [-dy, dx], out: P = (24096 - x) * n[0] + (10794 - y) * n[1] > 0 ? n : [dy, -dx];
    for (const [lo, hi] of [[0.8, 3.9], [5.2, 8.4]]) box(x + out[0] * 0.12, y + out[1] * 0.12, [dx, dy], 1.7, 0.16, z + lo, z + hi, plain(0x3b4650, 0x3b4650, { neon: hash(Math.round(i), lo, 3111) < 0.6 ? 0xffcf7a : undefined, airy: true }));
  });
  walk(COURT_WALL, 2, 1, (x, y, dx, dy) => { box(x, y, [dx, dy], 2.05, 0.7, top - 0.2, top + 0.45, plain(WHITE)); });
  for (const line of TERRACE_POOLS) { for (const q of thick(line, 6, false)) prism(ccw(q), top - 0.2, top + 0.1, plain(WHITE, WHITE, { roof: Roof.PLAIN })); for (const q of thick(line, 4.6, false)) prism(ccw(q), top - 0.2, top + 0.18, RAISED); }
  for (const line of TERRACE_POOLS) walk(line, 3.2, 1.2, (x, y, dx, dy, i) => { const n: P = (x - 24096) * -dy + (y - 10800) * dx > 0 ? [-dy, dx] : [dy, -dx], q: P = [x + n[0] * 4, y + n[1] * 4]; box(q[0], q[1], n, 1.9, 0.7, top, top + 0.4, plain(0xd9d2c4, WHITE)); if (hash(Math.round(i), 3113) < 0.14) turn(q[0] + dx * 1.3, q[1] + dy * 1.3, [[top, 0.07], [top + 2, 0.07], [top + 2.05, 1.2], [top + 2.5, 0.08]], 0x3fa9b9); });
  // the stair pavilions at both ends of the terrace
  for (const [x, y] of [[24069, 10784], [24125.5, 10801]]) { box(x, y, [0.7, 0.7], 6, 5, z - 1, top + 2.6, { wall: Wall.STONE, wc: STONE, rc: TAN, floor: 4 }); box(x, y, [0.7, 0.7], 6.6, 5.6, top + 2.6, top + 2.9, plain(WHITE, TAN)); }
  // the flat stone roof between the terrace and the eastern front, and the striped awnings before it
  prism(ccw([[24119, 10797], [24126, 10803], [24141, 10799], [24146, 10781], [24140, 10766], [24130, 10766], [24126, 10777], [24122, 10789]]), z - 1, z + 7.5, { wall: Wall.STONE, wc: STONE, rc: 0xbfae9c, floor: 4 });
  for (let k = 0; k < 7; k++) { const x = 24132.5 + k * 1.9; prism(ccw([[x, 10754 + k * 0.1], [x + 1.9, 10754.1 + k * 0.1], [x + 1.6, 10765.1 + k * 0.1], [x - 0.3, 10765 + k * 0.1]]), z + 3.4, z + 3.8, plain(WHITE, k % 2 ? 0xf6f1e6 : 0xd9cbb4, { roof: Roof.PLAIN })); if (k % 3 === 0) rod([x, 10754.5], z, [x, 10754.5], z + 3.5, 0.15, WHITE); }
  // the curved restaurant terraces: cloth strips on the right, slats on the left, tables under them
  for (const [ribs, a, b, h] of [[CANVAS, 0xf6f0e3, 0xdcc9ae, 4.2], [SLATS, 0x938478, 0x7b6d63, 3.6]] as const) {
    const r = fine(s, ribs, 3);
    for (let k = 0; k + 1 < r.length; k++) { prism(quad(r[k], r[k + 1]), z + h, z + h + 0.35, plain(WHITE, k % 2 ? a : b, { roof: Roof.PLAIN })); if (k % 2 === 0) { const q = r[k]; rod([q[2], q[3]], z, [q[2], q[3]], z + h, 0.16, WHITE); turn((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, [[z + 0.7, 0.12], [z + 0.85, 0.8], [z + 0.95, 0.75]], 0x9a5a40); } }
  }
  // the boardwalk, lit along both edges, the cross bridge and the round deck of red boards
  const walkway = (l: P[], w: number, c: number) => walk(l, 2, 1, (x, y, dx, dy) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2.1, w, g + 0.25, g + 0.65, plain(c, c)); for (const e of [-w / 2, w / 2]) box(x - dy * e, y + dx * e, [dx, dy], 2.1, 0.14, g + 0.65, g + 1.3, plain(0x6e4a34, 0x8a6448, { airy: true, neon: 0xd8452e })); });
  walkway(WALK, 3.6, 0x93705c); walkway([[24084, 10790], [24096, 10800], [24104, 10806]], 3, 0x93705c);
  turn(24089, 10798.5, [[z, 6], [z + 0.6, 6], [z + 0.62, 5.6]], 0x8d5f52);
  underwater(s, POND, z, 0x1f8a86);
  // islands of palms in the court, little white gazebos on the water's edge
  for (const [x, y, a, b] of [[24100, 10785, 6, 10], [24112.5, 10763, 3.4, 6]] as const) {
    const ring = (f: number): P[] => Array.from({ length: 16 }, (_, k): P => { const t = (k / 16) * 6.2832, c = Math.cos(t) * a * f, d = Math.sin(t) * b * f; return [x + c * 0.83 + d * -0.56, y + c * 0.56 + d * 0.83]; });
    prism(ring(1.1), z - 0.5, z + 0.3, plain(0xd9d2c4, 0xd9d2c4, { roof: Roof.PLAIN })); prism(ring(0.92), z - 0.5, z + 0.5, plain(0xd9d2c4, LAWN, { roof: Roof.PLAIN }));
    for (let k = 0; k < 7; k++) { const q = ring(0.6)[(k * 5) % 16]; palm([q[0] * 0.8 + x * 0.2, q[1] * 0.8 + y * 0.2], 5 + (k % 3), 3121 + k, 2.4); if (k % 2) box(q[0], q[1], [1, 0], 0.4, 0.4, z + 0.5, z + 0.85, plain(0x5f8a42, 0x5f8a42, { neon: 0x58ff90, airy: true })); }
  }
  for (const [x, y] of [[24109, 10801], [24115, 10790], [24117.5, 10778], [24116, 10766]]) { box(x, y, [0.55, -0.83], 4.4, 3.4, z, z + 0.4, plain(0xb59a78, 0xc6aa90)); for (const e of [-1.8, 1.8]) box(x + e, y, [1, 0], 0.3, 0.3, z, z + 2.6, plain(WHITE)); box(x, y, [0.55, -0.83], 4, 3, z + 2.6, z + 2.8, plain(WHITE, 0xf2eee4, { roof: Roof.HIP, slope: 0.4 })); }
  for (let i = 0; i < 14; i++) person(24071 + hash(i, 3131) * 3, 10790 + hash(i, 3132) * 20, 3131 + i);
  // the western terrace: stone below, grass above, the pool of two arms, loungers along the block
  const wz = heightAt(24030, 10745), deck = ccw(WEST_DECK), wt = wz + 8.6;
  prism(deck, wz - 2, wt, { wall: Wall.STONE, wc: STONE, rc: LAWN, roof: Roof.PLAIN, floor: 4 });
  walk([...WEST_DECK.slice(6), WEST_DECK[0]], 2, 1, (x, y, dx, dy) => { box(x, y, [dx, dy], 2.05, 0.6, wt - 0.2, wt + 0.45, plain(WHITE)); });
  for (const p of WEST_POOL) { prism(ccw(p), wt - 0.2, wt + 0.08, plain(WHITE, WHITE, { roof: Roof.PLAIN })); const c: P = [p.reduce((t, q) => t + q[0], 0) / p.length, p.reduce((t, q) => t + q[1], 0) / p.length]; prism(ccw(p.map((q): P => [c[0] + (q[0] - c[0]) * 0.92, c[1] + (q[1] - c[1]) * 0.92])), wt - 0.2, wt + 0.18, RAISED); }
  walk(bend([[24008, 10773, 0], [24022, 10770, 0], [24033, 10763, 0], [24041, 10753, 0], [24049, 10740, 0]]).map((q): P => [q[0], q[1]]), 2.6, 1, (x, y, dx, dy) => { box(x, y, [-dy, dx], 1.9, 0.7, wt, wt + 0.4, plain(0xd9d2c4, WHITE)); });
  // the white roof at the western edge and the shed beside it
  box(23999, 10762, [0.97, -0.24], 17, 24, wz - 3, wz + 4.5, { wall: Wall.PLAIN, wc: 0xe9e6de, rc: 0xf1efe9 });
  box(23993.5, 10748, [0.97, -0.24], 7, 10, wz - 3, wz + 3.4, { wall: Wall.PLAIN, wc: 0xd9d4c8, rc: 0x8a9096 });
  // the long restaurant under its ribbed roof, on slim posts, with red chairs
  const r = fine(s, PERGOLA, 4);
  for (let k = 0; k + 1 < r.length; k++) {
    const q = r[k], m: P = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2], g = heightAt(...m);
    prism(quad(r[k], r[k + 1]), g + 3.5, g + 3.9, plain(0xd9d4cc, k % 2 ? 0x9b928f : 0x8b8280, { roof: Roof.PLAIN }));
    if (k % 2) continue;
    for (const p of [[q[0], q[1]], [q[2], q[3]]] as P[]) rod(p, g - 0.5, p, g + 3.6, 0.14, 0x6e4c34);
    for (const t of [0.15, 0.5]) { const x = q[0] + (q[2] - q[0]) * t, y = q[1] + (q[3] - q[1]) * t; turn(x, y, [[g + 0.7, 0.1], [g + 0.82, 0.7], [g + 0.9, 0.68]], 0xe9e2d4); box(x + 1.1, y, [1, 0], 0.6, 0.6, g, g + 0.9, plain(0xb03a34)); }
  }
}

/** The villa terraces, the halls behind them and the tennis. */
function north(s: Stage) {
  const { box, prism, turn, rod, heightAt, solar, plant, shade, palm, on } = s;
  for (const [i, [roof, cover, water]] of TERRACES.entries()) {
    const p = ccw(down(4, roof)), g = heightAt(p[0][0], p[0][1]), c = COVER[cover];
    prism(p, g - 1, g + 3.6, { wall: Wall.STONE, wc: VSTONE, rc: c, roof: Roof.PLAIN });
    // a timber edge round the roof
    walk([...p, p[0]], 2, 1, (x, y, dx, dy) => { box(x, y, [dx, dy], 2.05, 0.5, g + 3.45, g + 3.85, plain(0xc9bba4)); });
    if (cover === "solar") solar(p, g + 3.6, unit(p[0], p[Math.floor(p.length / 2) - 1]), 2.3);
    if (cover === "stripe" || cover === "tan") {   // slats across it and dark skylights
      const u = unit(p[0], p[Math.floor(p.length / 2) - 1]), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      for (let k = 0, y = Math.min(...ys); y < Math.max(...ys); y += 3.4) for (let x = Math.min(...xs); x < Math.max(...xs); x += 3.1, k++) {
        const q: P = [x + hash(i, k, 3141) * 0.8, y]; if (!inside(p, q[0], q[1]) || !inside(p, q[0] + 1.6, q[1]) || !inside(p, q[0] - 1.6, q[1])) continue;
        if (hash(i, k, 3142) < (cover === "tan" ? 0.3 : 0.12)) box(q[0], q[1], u, 1.3, 1.7, g + 3.6, g + 3.8, plain(0x57534f));
        else if (cover === "stripe") box(q[0], q[1], left(u), 3.4, 0.25, g + 3.6, g + 3.72, plain(0xb7a78f));
      }
    }
    if (cover === "green") plant(p, g + 3.6, 2, 3150 + i);
    if (!water) continue;
    // the water side: a room's glass, a timber frame, a deck with two loungers in every bay
    const l = down(4, water);
    walk(l, 5.2, 2.6, (x, y, dx, dy, at) => {
      const n: P = inside(p, x - dy * 1.5, y + dx * 1.5) ? [dy, -dx] : [-dy, dx], h = heightAt(x, y), k = Math.round(at) + i * 100;
      box(x + n[0] * 1.3, y + n[1] * 1.3, [dx, dy], 5.2, 2.8, h - 0.6, h + 0.35, plain(0x8d6a50, 0xa17c5e));
      box(x + n[0] * 0.08, y + n[1] * 0.08, [dx, dy], 3.6, 0.14, h + 0.35, h + 2.8, plain(0x3a4650, 0x3a4650, { neon: hash(k, 3151) < 0.45 ? 0xffcf7a : undefined }));
      for (const e of [-2.6, 2.6]) { const q: P = [x + dx * e, y + dy * e]; box(q[0] + n[0] * 1.1, q[1] + n[1] * 1.1, n, 2.4, 0.4, h - 0.3, h + 3.4, plain(VSTONE, 0xc9bba4)); }
      for (const e of [-0.9, 0.9]) box(x + dx * e + n[0] * 1.9, y + dy * e + n[1] * 1.9, n, 1.8, 0.7, h + 0.35, h + 0.75, plain(0xd9d2c4, hash(k, 3152) < 0.6 ? WHITE : 0xcdb99c));
    });
  }
  for (const p of LAGOONS) underwater(s, p, heightAt(...p[0]), 0x1f7f90);
  // the striped pool bar in the middle of the villas, the wooden bridge and deck over the lagoon, its islands of plants
  const g = heightAt(24060, 10975);
  prism(ccw(down(3, [[24044, 10985], [24050, 10986], [24056, 10971], [24050, 10969]])), g - 1, g + 0.6, plain(0x8d6a50, 0x9a7258, { roof: Roof.PLAIN }));
  for (const [x, y] of [[24047, 10979], [24051, 10977], [24048.5, 10973], [24052, 10982]]) shade([x, y], [0.2, -0.98], "bare", WHITE, 3160);
  for (const [x, y, l, a] of [[23999, 10954.6, 9, 0.5], [24016, 10964, 9, 0.5], [24036.6, 10973, 9, 0.4], [24084.5, 10984, 25, 0.05]] as const) { const u: P = [Math.cos(a), Math.sin(a)], q = heightAt(x, y); box(x, y, u, l, 1.8, q - 0.2, q + 0.6, plain(0xcfc6b4, 0x5b8a45)); for (let e = -l / 2 + 1; e < l / 2; e += 3) palm([x + u[0] * e, y + u[1] * e], 3.2, 3161 + Math.round(e + x), 1.3); }
  turn(24032, 10962, [[g, 3.2], [g + 0.6, 3.2], [g + 0.65, 2.6]], 0xd9d2c4);
  // lattice gates and steps of the middle path
  for (const [x, y] of [[23988, 10950], [23983, 10926], [24000, 10930]]) { box(x, y, [0.7, -0.7], 5, 3.5, g - 1, g + 2.8, { wall: Wall.STONE, wc: VSTONE, rc: 0x8a7a68 }); }
  // ---- the conference hall: a flat tan roof with machines at its north end, the lower southern part under solar panels ------------------------
  const hz = heightAt(24155, 10960);
  const hall = ccw([[24128, 10943.5], [24182, 10943.5], [24183, 11002], [24128, 11002]]);
  prism(hall, hz - 2, hz + 9.5, { wall: Wall.SCHOOL, floor: 4.5, wc: 0xd6c9b2, rc: 0xb4a590, roof: Roof.FLAT });
  box(24126.5, 10973, [0, 1], 56, 2.5, hz - 2, hz + 8.6, { wall: Wall.PLAIN, wc: 0xc4b8a4, rc: 0xcfc6b4 });
  prism(ccw([[24126, 11002], [24174, 11002], [24174, 11012], [24126, 11012]]), hz - 2, hz + 6.5, { wall: Wall.PLAIN, wc: 0xd6c9b2, rc: 0xbdb3a2 });
  for (const x of [24134, 24146, 24158, 24166]) { box(x, 11007, [0, 1], 9, 2.4, hz + 6.5, hz + 8, plain(0xb9bec1, 0xd9dcdb)); for (const e of [-2.5, 2.5]) turn(x, 11007 + e, [[hz + 8, 0.8], [hz + 8.3, 0.8]], 0x6d757b); }
  for (const [p, u] of [[[[24128, 10916], [24159, 10916], [24159, 10943], [24128, 10943]], [1, 0]], [[[24165, 10912], [24181.5, 10912], [24181.5, 10940], [24165, 10940]], [1, 0]]] as [P[], P][]) { const q = ccw(p); prism(q, hz - 2, hz + 7.5, { wall: Wall.SCHOOL, floor: 3.6, wc: 0xd6c9b2, rc: 0x565c66, roof: Roof.PLAIN }); solar(q, hz + 7.5, u, 2); }
  box(24162, 10926, [0, 1], 30, 6, hz - 2, hz + 7, plain(0xd6c9b2, 0xa9a298)); plant(rect([24162, 10926], [0, 1], 28, 6), hz + 7, 9, 3171);
  box(24155, 10943.3, [1, 0], 22, 0.3, hz + 5.6, hz + 7.8, plain(0x2f5f9e, 0x2f5f9e, { neon: 0x3f6fc0 }));
  // ---- the white tennis hall: a low gable of white membrane, its northern half in shade, a patch of green-grey at its north-east --------------
  const tz = heightAt(23910, 10990), nw: P = [23868, 10998.6], ne: P = [23929, 11024], se: P = [23952, 10983], sw: P = [23883, 10962], w: P = [23875.5, 10980.3], e: P = [23940.5, 11003.5];
  prism(ccw([sw, se, e, w]), tz - 2, tz + 10.5, { wall: Wall.PLAIN, wc: 0xe4e2da, rc: 0xf6f6f2, roof: Roof.SEAM, plane: slope(sw, se, w, tz + 8, 2.5) });
  prism(ccw([w, e, ne, nw]), tz - 2, tz + 10.5, { wall: Wall.PLAIN, wc: 0xdbd9d2, rc: 0xc3c6c8, roof: Roof.SEAM, plane: slope(ne, nw, e, tz + 8, 2.5) });
  prism(ccw([[23919, 11010], [23935.5, 11012.5], [23928.5, 11024.3], [23914, 11018]]), tz + 8, tz + 10.6, { wall: Wall.PLAIN, wc: 0xbfb99c, rc: 0xbfb99c, roof: Roof.SEAM, plane: slope(ne, nw, e, tz + 8.05, 2.5) });
  prism(ccw([[23900, 10975], [23915, 10981], [23912, 10988], [23897, 10982]]), tz + 8, tz + 10.8, { wall: Wall.PLAIN, wc: 0xf1e9cf, rc: 0xf1e9cf, roof: Roof.SEAM, plane: slope(sw, se, w, tz + 8.05, 2.5) });
  // its low annexes and the clubhouse roofs south-west of the courts
  for (const [x, y, l, b, h, c] of [[23909, 10962.5, 10, 5, 3.4, 0xb9bec1], [23919, 10964, 9, 6, 3, 0x8a7a70]] as const) box(x, y, [0.93, 0.37], l, b, tz - 2, tz + h, { wc: 0xd9d4c8, rc: c });
  const az = heightAt(23905, 10925);
  prism(ccw(down(5, [[23887.5, 10931], [23912, 10944], [23920, 10936], [23894, 10920]])), az - 2, az + 4.5, { wall: Wall.PLAIN, wc: 0xd9d6ce, rc: 0xf1f0ea });
  prism(ccw(down(5, [[23905, 10926], [23919, 10933], [23940, 10938], [23922, 10916], [23912, 10915]])), az - 2, az + 3.8, { wall: Wall.PLAIN, wc: 0xc9c2b4, rc: 0x77726e });
  box(23915, 10920, [0.9, 0.45], 9, 6, az + 3.8, az + 4.6, plain(0x8a847c, 0x8f8880));
  // the yard behind the hall: stacked stuff, containers
  for (let k = 0; k < 90; k++) { const x = 23853 + hash(k, 3181) * 17 + (k % 5), y = 10952 + hash(k, 3182) * 34; const q = heightAt(x, y); box(x, y, [Math.cos(k), Math.sin(k)], 1 + hash(k, 3183) * 2.6, 0.8 + hash(k, 3184), q, q + 0.4 + hash(k, 3185) * 1.2, plain(pick([0xd9d6ce, 0xb9aa9c, 0x8f8880, 0xf1f0ea, 0x8a6448, 0x6d757b], hash(k, 3186)))); }
  // the pale canopy among the courts, floodlights
  const cz = heightAt(23953, 11058);
  prism(ccw([[23943.5, 11055], [23961, 11063], [23964, 11057], [23946.5, 11049]]), cz + 3, cz + 3.3, plain(0xdfe6ea, 0xb9cbd6, { roof: Roof.PLAIN }));
  for (const [x, y] of [[23946, 11052], [23961, 11060], [23948, 11049]]) rod([x, y], cz, [x, y], cz + 3, 0.12, 0x8a9096);
  for (const [x, y] of [[23857, 11040], [23874, 11018], [23891, 11053], [23910, 11032], [23930, 11060], [23948, 11036], [23970, 11063], [23986, 11040]]) if (on([x, y])) { const q = heightAt(x, y); rod([x, y], q, [x, y], q + 9, 0.14, 0x8a9096); box(x, y, [0.45, -0.89], 1.6, 0.5, q + 9, q + 9.6, plain(0xd9dcdb, 0xd9dcdb, { neon: 0xfff2d8 })); }
  // white vans and cars on the drive's end
  for (const [x, y] of [[24136.5, 11029], [24141, 11028]]) { const q = heightAt(x, y), u: P = [-0.1, 1]; box(x, y, u, 6.4, 2.2, q + 0.4, q + 2.6, plain(0xe9ebea, WHITE)); box(x - 0.3, y + 2.6, u, 1.4, 2.25, q + 1.4, q + 2.3, plain(0x39454f, WHITE, { airy: true })); box(x, y, u, 5.4, 2.3, q, q + 0.5, plain(0x2b2f33)); }
  for (const [x, y, a] of [[24150, 11025, 1.7], [24101, 11017, 1.6], [24107, 11019, 1.55], [24112.5, 11017, 1.55], [24088, 10890, 0.1], [24088, 10886, 0.1], [24089, 10882, 0.15], [24125, 10890, -1.2]] as const) s.car(x, y, [Math.cos(a), Math.sin(a)], 3190 + Math.round(x));
  prism(ccw([[24120, 11030], [24125, 11030], [24134, 11043], [24131, 11045]]), heightAt(24125, 11035) - 1, heightAt(24125, 11035) + 0.3, plain(0xd9d2c4, 0xd6cdbb, { roof: Roof.PLAIN }));
}

/** The lawns inside the villas' hedges: open, a few palms only. */
const COMPOUND: P[] = [[24192, 10736], [24196, 10780], [24206, 10792], [24240, 10794], [24262, 10782], [24270, 10755], [24245, 10742], [24215, 10727]];

/** A cream villa of one storey with a hipped roof of dark shingle. */
function villa(s: Stage, p: P[], h = 3.6) {
  const q = ccw(p), g = s.heightAt(q[0][0], q[0][1]);
  s.prism(q, g - 1, g + h, { wall: Wall.STONE, wc: VSTONE, roof: Roof.HIP, slope: 0.42, rc: VROOF, floor: 4 });
  walk([...q, q[0]], 3.4, 1.7, (x, y, dx, dy, at) => { if (dx > 0.15) s.box(x + dy * 0.1, y - dx * 0.1, [dx, dy], 2, 0.14, g + 0.3, g + 2.6, plain(0x39454f, 0x39454f, { neon: hash(Math.round(at), 3201) < 0.5 ? 0xffcf7a : undefined })); });
}

/** Six white sails on masts. */
function sail(s: Stage, q: P, size: number, z: number) {
  s.prism(rect(q, [0.707, 0.707], size, size), z + 3.4, z + 3.6, { roof: Roof.TENT, slope: 0.62, wc: WHITE, rc: 0xfbfaf6 });
  s.rod(q, z, q, z + 6.6, 0.16, 0x8a8f93);
  for (const [a, b] of [[0.7, 0], [0, 0.7], [-0.7, 0], [0, -0.7]]) s.rod([q[0] + a * size, q[1] + b * size], z, [q[0] + a * size, q[1] + b * size], z + 3.5, 0.12, 0xd9dcdb);
}

/** The pools' side: the tent bar, the round restaurant, the theatre, the slides, the villas, the crescent pool. */
function gardens(s: Stage) {
  const { box, prism, turn, rod, heightAt, person, crowd, palm, on, seats, slide, coil, shade } = s;
  // the islands of the lake pool, their palms; a small arched bridge
  const lz = heightAt(24145, 10710);
  for (const p of [LAKE, CRESCENT, SPOOL, KIDS, SPLASH, ...VILLAS.map(v => v[1])]) underwater(s, p, heightAt(...p[0]));
  for (const [i, [x, y, r]] of ISLES.entries()) {
    turn(x, y, [[lz - 0.3, r + 0.6], [lz + 0.3, r + 0.6], [lz + 0.32, r]], 0xe6dfd0); turn(x, y, [[lz - 0.3, r], [lz + 0.5, r], [lz + 0.55, r * 0.85]], LAWN);
    for (let k = 0; k < 3 + (i % 2); k++) palm([x + Math.cos(k * 2.2 + i) * r * 0.55, y + Math.sin(k * 2.2 + i) * r * 0.55], 5.5 + (k % 3), 3210 + i * 7 + k, 2.3);
  }
  // the deeper rounds on its floor, darker through the water
  for (const [i, [x, y, r]] of DEEPS.entries()) prism(ccw(arc([x, y], 1, 0, 340, 17).map(([a, b], k): P => [x + (a - x) * r * (1 + 0.22 * Math.sin(k * 0.74 + i)), y + (b - y) * r * 0.82])), lz - 0.2, lz + 0.03, plain(0x35a3c2, 0x35a3c2, { roof: Roof.PLAIN, airy: true }));
  turn(24133.5, 10704, [[lz - 0.3, 2.8], [lz + 0.45, 2.8], [lz + 0.5, 2.2]], 0xd8c4a8); turn(24153.5, 10678, [[lz - 0.3, 2.6], [lz + 0.45, 2.6], [lz + 0.5, 2.1]], 0xd8c4a8);
  s.footbridge([24158, 10727], [24150, 10734], 2, 0.6);
  // the pool bar on its island: boards, a counter, stools, the white tent with its scalloped edge
  const bar: P = [24140.5, 10686];
  turn(...bar, [[lz - 0.4, 12.4], [lz + 0.35, 12.4], [lz + 0.4, 11.8]], 0xc9a882);
  turn(...bar, [[lz + 0.4, 3.2], [lz + 1.5, 3.2], [lz + 1.6, 3.5]], 0x8a6448);
  for (let k = 0; k < 12; k++) { const a = k * 0.5236, x = bar[0] + Math.cos(a) * 10, y = bar[1] + Math.sin(a) * 10; rod([x, y], lz, [x, y], lz + 4, 0.18, WHITE); turn(bar[0] + Math.cos(a + 0.26) * 8, bar[1] + Math.sin(a + 0.26) * 8, [[lz + 0.4, 0.3], [lz + 1.1, 0.7], [lz + 1.2, 0.65]], 0xcdb99c); if (k % 3 === 0) person(bar[0] + Math.cos(a) * 5, bar[1] + Math.sin(a) * 5, 3220 + k); }
  prism(Array.from({ length: 20 }, (_, k): P => { const a = (k / 20) * 6.2832, r = k % 2 ? 11.2 : 12.4; return [bar[0] + Math.cos(a) * r, bar[1] + Math.sin(a) * r]; }), lz + 4, lz + 4.3, { roof: Roof.TENT, slope: 0.34, wc: 0xf4f2ec, rc: 0xfcfbf7, neon: 0x8a4a56 });
  turn(...bar, [[lz + 7.9, 1.6], [lz + 8.5, 1.2], [lz + 9.3, 0.1]], WHITE);
  // loungers in rows round the lake, turquoise sunshades among them
  const rows: [P, P, P][] = [[[24138, 10741], [24165, 10757], [0.5, -0.87]], [[24135.5, 10745], [24160, 10761], [0.5, -0.87]], [[24180, 10738], [24188, 10722], [-0.9, -0.44]], [[24184, 10715], [24188, 10702], [-1, 0]], [[24108, 10714], [24120, 10731], [0.8, -0.6]], [[24104, 10697], [24111, 10683], [0.9, 0.44]], [[24115, 10681], [24126, 10668], [0.75, 0.66]], [[24165, 10668], [24180, 10683], [-0.7, 0.71]]];
  for (const [i, [a, b, to]] of rows.entries()) walk([a, b], 2.9, 1, (x, y, _dx, _dy, at) => { const k = Math.round(at / 2.9); shade([x, y], to, k % 3 === 1 ? "round" : "bare", 0x5cc0c8, 3230 + i * 40 + k); });
  // the round white ring at the foot of the lake and its island of green
  const ring: P = [24147, 10649];
  turn(...ring, [[lz - 1.2, 8.2], [lz + 0.1, 8.2], [lz + 0.14, 7.4]], 0xf1eee6); turn(...ring, [[lz - 1.2, 6.2], [lz + 0.2, 6.2], [lz + 0.22, 5.8]], 0x8fd4e4); turn(...ring, [[lz - 1.2, 3.6], [lz + 0.5, 3.6], [lz + 0.55, 3]], 0xf1eee6); turn(...ring, [[lz + 0.55, 2.8], [lz + 1, 2.4]], 0x4f7a3a);
  // ---- the round restaurant: columns and glass under a broad flat ring, a white tent over its middle ------------------------------------------
  const rc: P = [24197, 10673.5], rz = heightAt(...rc);
  turn(...rc, [[rz - 1, 12.5], [rz + 4, 12.5]], 0x8a7a6c, Tex.FLUTES);
  for (let k = 0; k < 24; k++) { const a = k * 0.2618, x = rc[0] + Math.cos(a) * 15.4, y = rc[1] + Math.sin(a) * 15.4; rod([x, y], rz - 0.5, [x, y], rz + 4, 0.22, WHITE); if (k % 2) box(rc[0] + Math.cos(a) * 12.5, rc[1] + Math.sin(a) * 12.5, [-Math.sin(a), Math.cos(a)], 2.6, 0.3, rz + 0.3, rz + 3.4, plain(0x3a4650, 0x3a4650, { neon: 0xffcf7a })); }
  turn(...rc, [[rz + 4, 16.4], [rz + 4.5, 16.4], [rz + 4.6, 15.8]], 0xd9d0c0);
  for (let k = 0; k < 20; k++) { const a = k * 0.314; box(rc[0] + Math.cos(a) * 13.4, rc[1] + Math.sin(a) * 13.4, [Math.cos(a), Math.sin(a)], 4.8, 0.22, rz + 4.6, rz + 4.72, plain(0xf1ece0)); }
  prism(Array.from({ length: 20 }, (_, k): P => { const a = (k / 20) * 6.2832, r = k % 2 ? 9.6 : 11.6; return [rc[0] + Math.cos(a) * r, rc[1] + Math.sin(a) * r]; }), rz + 5.3, rz + 5.6, { roof: Roof.TENT, slope: 0.4, wc: 0xf4f2ec, rc: 0xfcfbf7, neon: 0x7a6a50 });
  for (let k = 0; k < 10; k++) { const a = k * 0.628; rod([rc[0] + Math.cos(a) * 10, rc[1] + Math.sin(a) * 10], rz + 4.5, [rc[0] + Math.cos(a) * 10, rc[1] + Math.sin(a) * 10], rz + 5.4, 0.14, WHITE); }
  turn(...rc, [[rz + 9, 1.4], [rz + 10, 0.1]], WHITE);
  // the little round bar with its white lid, the paved round beside it
  const sr: P = [24171, 10649], sz = heightAt(...sr);
  turn(...sr, [[sz - 0.6, 4.8], [sz + 3.2, 4.8]], 0x8a5a48, Tex.TILES); turn(...sr, [[sz + 3.2, 5.6], [sz + 3.7, 5.6], [sz + 3.8, 5]], 0xf1eee6);
  turn(24185, 10650, [[heightAt(24185, 10650) - 0.4, 5], [heightAt(24185, 10650) + 0.3, 5], [heightAt(24185, 10650) + 0.35, 4.4]], 0xdcd2c2);
  // ---- the theatre: rising rows fanned round a stage, the stage house under its white arch, the round drum behind it ----------------------------
  const stageAt: P = [24086, 10682], az = heightAt(24105, 10655);
  seats(stageAt, 14, 47, -86, -16, 11, 0xdcc9ae, 0.26);
  for (const a of [-68, -51, -34]) { const t = (a * Math.PI) / 180; for (let r = 15; r < 46; r += 1.6) box(stageAt[0] + Math.cos(t) * r, stageAt[1] + Math.sin(t) * r, [Math.cos(t), Math.sin(t)], 1.6, 1.5, az, az + 0.3 + ((r - 14) / 3) * 0.26, plain(0xefe8da)); }
  turn(...stageAt, [[az - 1, 10.5], [az + 1, 10.5], [az + 1.05, 10]], 0x6d5a4c);
  // the steps are edged with gold light
  for (const k of [2, 5, 8]) walk(arc(stageAt, 14 + k * 3, -84, -18, 14), 2.6, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 1.4, 0.24, az + (k + 1) * 0.26 - 0.1, az + (k + 1) * 0.26 + 0.08, plain(0xcdb99c, 0xdcc9ae, { neon: 0xffc860, airy: true })));
  const u: P = [0.62, -0.78];
  box(24078.5, 10674, left(u), 17, 9, az - 1, az + 7, { wall: Wall.PLAIN, wc: 0x3d3a3c, rc: 0x55504e });
  prism(rect([24078.5, 10674], left(u), 18, 10), az + 7, az + 7.6, { wall: Wall.PLAIN, wc: WHITE, rc: 0xf1efe9, roof: Roof.VAULT, slope: 0.34 });
  for (const e of [-7, 7]) { const q: P = [24083 + left(u)[0] * e, 10669 + left(u)[1] * e]; rod(q, az, q, az + 6, 0.3, 0x2f2f33); box(q[0], q[1], u, 0.8, 0.8, az + 6, az + 6.6, plain(0x2f2f33, 0x2f2f33, { neon: 0xff6ad0 })); }
  turn(24083, 10683.5, [[az - 1, 7.4], [az + 8, 7.4]], 0x8a5a4a, Tex.TILES); turn(24083, 10683.5, [[az + 8, 8.2], [az + 8.5, 8.2], [az + 8.8, 7], [az + 9.3, 0.2]], 0xf4f2ec);
  crowd([[24095, 10672], [24112, 10668], [24115, 10655], [24100, 10652]], 10, 3240);
  // ---- the white slides: their tower on legs, five straight lanes into the plunge pool, the coils on its west ----------------------------------
  const wz = heightAt(24075, 10655), H = 11.5;
  for (const x of [24063, 24069, 24075, 24081]) for (const y of [10653, 10661, 10668]) rod([x, y], wz - 1, [x, y], wz + H, 0.28, 0xd9dcdb);
  box(24072, 10661, [1, 0.1], 20, 16, wz + H, wz + H + 0.5, plain(0xcfd2d0, 0xeceae4));
  box(24068, 10664, [1, 0.1], 8, 6, wz + H + 0.5, wz + H + 3, { wall: Wall.PLAIN, wc: 0xf1efe9, rc: 0xdfddd6 });
  walk([[24062, 10653.5], [24082, 10655.5], [24082, 10669]], 2, 1, (x, y, dx, dy) => { box(x, y, [dx, dy], 2.05, 0.12, wz + H + 0.5, wz + H + 1.5, plain(0xe9ebea, WHITE, { airy: true })); });
  for (let k = 0; k < 10; k++) box(24063 - k * 0.7, 10668 - k * 0.2, [1, 0.2], 1, 3, wz - 1, wz + H - k * 1.1, plain(0xd9d4c8));
  for (let k = 0; k < 5; k++) { const x = 24076 + k * 2.3, y = 10654 + k * 0.9, ex = 24093.5 + k * 2.6, ey = 10621.5 + k * 1.4; slide([[x, y, H + 0.4], [x + (ex - x) * 0.25, y + (ey - y) * 0.25, H * 0.7], [x + (ex - x) * 0.55, y + (ey - y) * 0.55, H * 0.46], [x + (ex - x) * 0.8, y + (ey - y) * 0.8, 1.6], [ex, ey, 0.5]], 0xf6f4ef, 2); }
  for (const [c, r, turns, z0, z1, ex] of [[[24069.5, 10645], 4.2, 2.2, 11, 4, [24087, 10627]], [[24077.5, 10641.5], 3.8, -2, 10, 3.4, [24089, 10625]], [[24083, 10649], 3.4, 1.6, 11.5, 6, [24088, 10630]], [[24074, 10630.5], 4, -1.8, 7, 1.6, [24091, 10618]]] as const) {
    const p = coil([c[0], c[1]], r, 90, turns, z0, z1), end = p.at(-1)!;
    slide([[24073, 10656, H + 0.4], ...p, [(end[0] + ex[0]) / 2, (end[1] + ex[1]) / 2, z1 * 0.55], [ex[0], ex[1], 0.5]], 0xf4f2ec, 1.6, true);
    for (const t of [0.25, 0.6]) { const q = p[Math.floor(p.length * t)]; rod([c[0], c[1]], wz, [q[0], q[1]], wz + q[2], 0.18, 0xd9dcdb); }
    rod([c[0], c[1]], wz - 0.5, [c[0], c[1]], wz + z0, 0.3, 0xd9dcdb);
  }
  // the belt of tall pines towards the neighbour, the oleanders in flower above the villas
  for (let k = 0; k < 110; k++) { const y = 10606 + hash(k, 3251) * 82, x = 24046 - (y - 10606) * 0.2 + hash(k, 3252) * (y > 10660 ? 14 : 17); if (!inside(KIDS, x, y)) s.tree([x, y], 2 + hash(k, 3253) * 1.6, hash(k, 3254) < 0.8 ? "pine" : "leaf", 3255 + k); }
  walk([[24190, 10798], [24200, 10804], [24215, 10801.5], [24232, 10800], [24250, 10798.5], [24268, 10799]], 0.55, 0.3, (x, y, _dx, _dy, at) => { const g = heightAt(x, y), k = Math.round(at * 3), r = 0.45 + hash(k, 3259) * 0.3; turn(x + hash(k, 3256) - 0.5, y + hash(k, 3257) * 2.4 - 1.2, [[g, r], [g + 1.1, r * 1.15], [g + 1.7, r * 0.3]], pick([0xd9829a, 0x4f7a3a, 0xc96a86, 0x5f8a42, 0x67934a], hash(k, 3258))); });
  // loungers by the plunge pool
  walk([[24088, 10607], [24102, 10603]], 2.4, 1, (x, y) => shade([x, y], [0.2, -0.98], "bare", WHITE, 3250 + Math.round(x)));
  // ---- the children's pool: a mushroom, a little tower with two chutes, spouting things ---------------------------------------------------------
  const kz = heightAt(24052, 10671);
  turn(24052, 10671, [[kz, 0.4], [kz + 2.6, 0.4], [kz + 2.7, 2.4], [kz + 3.8, 0.2]], 0xf0c33c);
  box(24057, 10673, [1, 0], 3, 3, kz, kz + 2.2, plain(0x2f8f9a, 0xe9e2d4)); box(24057, 10673, [1, 0], 3.6, 3.6, kz + 4, kz + 4.3, { roof: Roof.HIP, slope: 0.7, wc: 0xd23b2e, rc: 0xd23b2e });
  slide([[24056, 10672, 2.4], [24052, 10667, 1.2], [24050, 10667.5, 0.4]], 0xd9482f, 1); slide([[24058, 10672, 2.4], [24059, 10668, 1], [24057, 10666.5, 0.4]], 0x4f9a4f, 1);
  for (const [i, [x, y]] of [[24047, 10674], [24049, 10678], [24061, 10676]].entries()) turn(x, y, [[kz, 0.18], [kz + 1.6, 0.18], [kz + 1.8, 0.9], [kz + 2.1, 0.1]], pick([0xd23b2e, 0x8a4fa8, 0x2f8fc0], i / 3));
  walk([[24041, 10683], [24057, 10686]], 2.6, 1, (x, y) => shade([x, y], [0, -1], "round", 0x5cc0c8, 3255 + Math.round(x)));
  // ---- the villas with their pools, gazebos of dark thatch ---------------------------------------------------------------------------------------
  for (const [, pool] of VILLAS) walk([...pool, pool[0]], 1.5, 0.7, (x, y, dx, dy) => { box(x, y, [dx, dy], 1.6, 0.6, heightAt(x, y) - 0.2, heightAt(x, y) + 0.22, plain(WHITE)); });
  for (const [roof] of VILLAS) { villa(s, roof); const c: P = [(roof[0][0] + roof[2][0]) / 2, (roof[0][1] + roof[2][1]) / 2]; villa(s, rect([c[0] - 0.5, c[1] + 0.5], unit(roof[3], roof[0]), 7, 8), 5); }
  for (const q of [[24239, 10757], [24265.5, 10752], [24219, 10740], [24208, 10727]] as P[]) s.cabin(q, [0.9, 0.43], 3.4, VROOF);
  // the low wall of the path round them
  walk([[24194, 10763], [24197, 10777], [24203, 10786], [24215, 10793], [24228, 10796], [24240, 10791]], 2, 1, (x, y, dx, dy) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2.1, 0.8, g - 0.5, g + 0.9, plain(0xdcd2c0)); });
  // ---- the villas of the eastern pool ------------------------------------------------------------------------------------------------------------
  for (const p of [[[24170.5, 10873], [24186, 10876], [24184, 10892], [24169, 10889]], [[24165.5, 10849], [24181, 10846], [24184, 10862], [24168, 10866]], [[24166.5, 10822], [24182, 10822], [24183, 10836], [24167, 10837]]] as P[][]) villa(s, p, 4);
  const ez = heightAt(24165, 10860);
  turn(24172, 10878.5, [[ez, 0.2], [ez + 0.5, 0.2]], 0x8a6448);
  for (const [x, y] of [[24168, 10860], [24172, 10858], [24164, 10867], [24170, 10870]]) palm([x, y], 6, 3260 + x, 2.4);
  // ---- the crescent pool: two islands, the white benches in the water, the bridge, the sails ------------------------------------------------------
  const cz = heightAt(24250, 10712);
  prism(ccw(curve([[24227, 10711], [24234, 10704.5], [24248, 10703], [24262, 10708], [24272, 10718], [24279, 10730], [24280, 10736], [24275, 10734], [24268, 10724], [24255, 10716], [24243, 10714], [24232, 10715]], 4)), cz - 0.2, cz + 0.03, plain(0x2f8fbc, 0x2f8fbc, { roof: Roof.PLAIN, airy: true }));
  for (const p of [[[24237.3, 10711.1], [24241.4, 10712], [24246.6, 10708.8], [24247.3, 10705], [24244.6, 10703.9], [24240.8, 10707.2], [24238.2, 10708.8]], [[24260.2, 10717.2], [24268.3, 10721], [24270.2, 10718.5], [24269.9, 10713.9], [24263.8, 10710.7], [24260.6, 10712.5]]] as P[][]) {
    const q = ccw(p), m: P = [q.reduce((t, w) => t + w[0], 0) / q.length, q.reduce((t, w) => t + w[1], 0) / q.length];
    prism(q, cz - 0.5, cz + 0.3, plain(0xe6dfd0, m[0] > 24250 ? LAWN : 0xdfd2ba, { roof: Roof.PLAIN }));
    if (m[0] > 24250) for (let k = 0; k < 9; k++) turn(m[0] + Math.cos(k * 2.4) * (0.6 + k * 0.3), m[1] + Math.sin(k * 2.4) * (0.5 + k * 0.25), [[cz + 0.3, 0.9], [cz + 1, 0.8], [cz + 1.4, 0.1]], 0x5f8a42); else palm(m, 5, 3270);
  }
  for (const [from, to] of [[150, 215], [330, 395]]) walk(arc([24277.5, 10731], 4.6, from, to, 8).map(([x, y]): P => [x, y]), 1.2, 0.6, (x, y, dx, dy) => box(x, y, [dx, dy], 1.3, 1.1, cz - 0.3, cz + 0.45, plain(WHITE)));
  walk([[24246.8, 10725], [24262, 10698], [24265.5, 10694]], 2, 1, (x, y, dx, dy) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2.1, 3, g + 0.2, g + 0.65, plain(0x8d6a5a, 0x9a7260)); for (const e of [-1.5, 1.5]) box(x - dy * e, y + dx * e, [dx, dy], 2.1, 0.14, g + 0.65, g + 1.3, plain(0x5a4034, 0x6e4a34, { airy: true })); });
  turn(24267.5, 10691, [[cz - 0.5, 5.6], [cz + 0.3, 5.6], [cz + 0.34, 4.8]], 0xd9cdb8);
  for (const [q, n] of [[[24242, 10692], 8], [[24234.5, 10690], 7.6], [[24244, 10684.5], 8], [[24251, 10690], 7.6], [[24258, 10694], 7.6], [[24233.5, 10681], 7]] as [P, number][]) sail(s, q, n, heightAt(...q));
  for (const [i, [a, b, to]] of ([[[24222, 10722], [24250, 10725], [0.1, -1]], [[24224, 10726], [24244, 10727.5], [0.1, -1]], [[24256, 10729], [24268, 10738], [0.6, -0.8]], [[24287, 10728], [24277, 10712], [-0.85, 0.53]], [[24220, 10705], [24228, 10697], [0.7, 0.7]]] as [P, P, P][]).entries()) walk([a, b], 3, 1, (x, y, _dx, _dy, at) => { const k = Math.round(at / 3); shade([x, y], to, k % 4 === 2 ? "round" : "bare", 0xe8883c, 3280 + i * 30 + k); });
  // a small dark kiosk with slats beside the sails
  box(24226, 10690, [0.85, 0.52], 8, 5, heightAt(24226, 10690) + 2.6, heightAt(24226, 10690) + 2.9, plain(0x8d7a6c, 0x7a685c));
  for (const [x, y] of [[24223, 10690], [24229, 10692], [24227, 10687]]) rod([x, y], heightAt(x, y), [x, y], heightAt(x, y) + 2.7, 0.14, TIMBER);
  // ---- the beach bar of the east side: a long roof of dark thatch, a slatted terrace before it -----------------------------------------------------
  const ez2 = heightAt(24295, 10702);
  prism(ccw(down(4, [[24277, 10710], [24301.6, 10723], [24307, 10716], [24282, 10703]])), ez2 - 1.5, ez2 + 3.2, { wall: Wall.STONE, wc: 0x9a8068, rc: 0x57514f, roof: Roof.HIP, slope: 0.3 });
  const deck = ccw(down(3, [[24283, 10700], [24308, 10714], [24313.5, 10704], [24288, 10689]]));
  prism(deck, ez2 + 2.6, ez2 + 2.9, plain(0x8d7a6c, 0x8b7a70, { roof: Roof.PLAIN }));
  walk([deck[0], deck[1], deck[2], deck[3], deck[0]], 5, 1, (x, y) => { if (on([x, y])) rod([x, y], heightAt(x, y) - 0.3, [x, y], ez2 + 2.7, 0.16, TIMBER); });
  for (let k = 1; k < 8; k++) { const a: P = [24283 + k * 3.1, 10697.8 + k * 1.75], b: P = [24288 + k * 3.1, 10687.3 + k * 1.85]; rod(a, ez2 + 3, b, ez2 + 3, 0.12, 0x6e5a4e); }
  // east of the sails: a pale sand terrace with palms
  for (let k = 0; k < 14; k++) palm([24286 + (k % 5) * 6 + hash(k, 3290) * 2, 10683 + Math.floor(k / 5) * 7 + (k % 5) * 2.6], 4.5 + hash(k, 3291) * 2, 3290 + k, 1.9);
}

/** Sunshades, loungers, cabanas, the white tent on the sand, the boards down to the pier and its cabins. */
function shore(s: Stage) {
  const { box, prism, turn, rod, heightAt, person, palm, shade, on } = s, to: P = [0.5, -0.866];
  for (const [i, [x, y, n]] of SHADES.entries()) for (let k = 0; k < n; k++) { const q: P = [x + k * 4.3, y + k * 2.46]; shade(q, to, "square", k % 7 === 3 ? 0xdd8a46 : ORANGE, 3300 + i * 20 + k); if (hash(i, k, 3301) < 0.1) person(q[0] + 1.8, q[1] - 1.5, 3300 + i * 20 + k); }
  for (const [a, b] of [[[24141, 10595.5], [24194, 10625.5]], [[24242, 10642], [24256, 10649]]] as [P, P][]) walk([a, b], 4.2, 1, (x, y, _dx, _dy, at) => shade([x, y], to, "bare", WHITE, 3400 + Math.round(at)));
  for (const [x, y] of [[24148, 10602], [24160, 10610], [24172, 10616], [24183, 10623], [24139, 10599], [24210, 10638], [24232, 10652]]) palm([x, y], 4.2, 3410 + x, 1.7);
  // the cabanas: four posts, a hipped roof of dark thatch, white curtains, a bed
  for (const [i, q] of CABANAS.entries()) { if (!on(q)) continue; const z = heightAt(...q), u: P = [0.86, 0.5]; prism(rect(q, u, 3.8, 3.8), z + 2.5, z + 2.75, { roof: Roof.HIP, slope: 0.5, wc: WHITE, rc: 0x938482 }); for (const e of [-1.6, 1.6]) for (const f of [-1.6, 1.6]) { const w: P = [q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f]; rod(w, z - 0.2, w, z + 2.6, 0.13, 0x7a5a3c); if (f < 0 || i % 2) box(w[0], w[1], u, 0.5, 0.2, z, z + 2.5, plain(WHITE)); } box(q[0], q[1], u, 2.2, 2, z, z + 0.6, plain(0xb99a74, WHITE)); }
  // the white tent of the water sports with its deck, boats drawn up, a red hut
  for (const [x, y, n] of [[24114, 10578, 9], [24118.5, 10573, 6]]) sail(s, [x, y], n, heightAt(x, y) - 0.4);
  for (const [x, y, l, b, c] of [[24106, 10574, 7, 5, 0x8d7a6c], [24100, 10582, 5, 4, 0xb9aa9c]] as const) { const z = heightAt(x, y); box(x, y, [0.86, 0.5], l, b, z - 0.3, z + 0.45, plain(c)); for (let k = 0; k < 5; k++) box(x - 2 + k, y + (k % 2), [0.5, -0.86], 1.4, 0.7, z + 0.45, z + 1, plain(pick([0xd9482f, 0x2f8fc0, 0xf0c33c, WHITE], hash(k, x, 3420)))); }
  for (const [x, y, c] of [[24093.5, 10592, 0xc2453c], [24118, 10607, 0xc2453c], [24100, 10596, 0xe9e2d4]]) box(x, y, [0.86, 0.5], 4, 3.4, heightAt(x, y) - 0.3, heightAt(x, y) + 2.4, { roof: Roof.HIP, slope: 0.6, wc: 0xf1ece0, rc: c });
  for (const [x, y, a, c] of [[24097, 10569, 2.6, 0xd9482f], [24102, 10566, 2.5, 0xf0c33c], [24090, 10576, 2.7, 0x2f8fc0]] as const) box(x, y, [Math.cos(a), Math.sin(a)], 3.6, 0.9, heightAt(x, y), heightAt(x, y) + 0.45, plain(c, c));
  // the boards: from the gardens over the sand
  for (const l of [[[24185, 10647], [24204, 10610]], [[24128, 10607], [24137.5, 10590]], [[24239, 10673.5], [24256, 10647]]] as P[][]) walk(l, 2, 1, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.1, 2.2, z - 0.3, z + 0.18, plain(0xb09272, 0xc2a582)); });
  // ---- the pier: a walk with rails, the boarded flower, a thatched bar in its middle, twelve cabins each with its plunge pool ---------------------
  for (const e of [0, 1]) walk([PIER[e], PIER[3 - e]], 3, 1, (x, y) => { rod([x, y], 0.2, [x, y], 1.9, 0.09, 0x8a6448); });
  for (const [a, b] of [[PIER[0], PIER[3]], [PIER[1], PIER[2]]]) rod([a[0], a[1]], 1.8, [b[0], b[1]], 1.8, 0.06, 0xd9c6a0);
  for (const l of [[PIER[0], PIER[3]], [...PLATFORM, PLATFORM[0]]]) walk(l, 6, 2, (x, y) => { rod([x, y], 0.3, [x, y], 2.3, 0.08, 0x6e4c34); box(x, y, [1, 0], 0.35, 0.35, 2.3, 2.65, plain(0xf6e2b0, 0xf6e2b0, { neon: 0xffc870, airy: true })); });
  const hut: P = [24234.6, 10555.5], hu: P = [0.83, -0.56];
  box(...hut, hu, 4.2, 4.2, 0.3, 1.6, plain(0x8a6448, 0x9a7a58));
  for (const e of [-2.6, 2.6]) for (const f of [-2.6, 2.6]) rod([hut[0] + hu[0] * e - hu[1] * f, hut[1] + hu[1] * e + hu[0] * f], 0.3, [hut[0] + hu[0] * e - hu[1] * f, hut[1] + hu[1] * e + hu[0] * f], 3.6, 0.16, 0x7a5a3c);
  prism(rect(hut, hu, 6.6, 6.6), 3.5, 3.8, { roof: Roof.HIP, slope: 0.6, wc: 0xa08662, rc: 0x8d7458 });
  rod(hut, 3.8, hut, 10, 0.1, 0xd9dcdb); s.add({ k: "flag", x: hut[0], y: hut[1], t: 10, g: 1.6 });
  for (const [x, y] of [[24229, 10560], [24239, 10562], [24243.5, 10552], [24228, 10550], [24238, 10546]]) shade([x, y], hu, "bare", WHITE, 3430 + x);
  for (const [i, [a, b]] of PETALS.entries()) {
    const u = unit(a, b), n = left(u), L = Math.hypot(b[0] - a[0], b[1] - a[1]), mid: P = [a[0] + u[0] * (L / 2 - 0.6), a[1] + u[1] * (L / 2 - 0.6)];
    if (!on(a)) continue;
    box(mid[0], mid[1], u, L + 6, 5.4, 0.5, 0.95, plain(0xb08a66, 0xd9bd98));
    for (const e of [-2.6, 2.6]) for (const t of [-1.5, L + 1.5]) turn(a[0] + u[0] * t + n[0] * e, a[1] + u[1] * t + n[1] * e, [[-0.5, 0.22], [0.6, 0.22]], 0x7a5a3c);
    // the tent over the daybed
    for (const e of [-2, 2]) for (const f of [-2, 2]) { const w: P = [a[0] + u[0] * e + n[0] * f, a[1] + u[1] * e + n[1] * f]; rod(w, 0.9, w, 3.4, 0.12, 0x8a6448); }
    prism(rect(a, u, 4.6, 4.6), 3.3, 3.5, { roof: Roof.TENT, slope: 0.5, wc: WHITE, rc: 0xfaf8f2 });
    box(a[0], a[1], u, 2, 2.2, 0.95, 1.5, plain(0xd9d2c4, i % 3 ? 0xf1ece0 : 0x8fc0dc));
    // the plunge pool at the tip
    box(b[0], b[1], u, 3.2, 3.4, 0.95, 1.35, plain(WHITE, WHITE)); box(b[0], b[1], u, 2.2, 2.4, 1.35, 1.4, plain(WATER, 0x3f9fc4, { neon: 0x35b8e8 }));
    // a ladder into the sea
    rod([b[0] + u[0] * 1.9, b[1] + u[1] * 1.9], -0.3, [b[0] + u[0] * 1.9, b[1] + u[1] * 1.9], 1.9, 0.08, 0xd9dcdb);
    if (i % 4 === 1) person(a[0] + u[0] * 3, a[1] + u[1] * 3, 3440 + i);
  }
}

const POOLS: Pool[] = [
  { p: LAKE }, { p: CRESCENT }, { p: SPOOL }, { p: KIDS, c: C.AZURE }, { p: SPLASH }, { p: POND, c: C.SPRING, rim: 0.9 },
  ...VILLAS.map(([, p]) => ({ p })), { p: [[24170, 10823], [24180, 10820], [24181.5, 10826], [24172, 10829]] },
  ...LAGOONS.map(p => ({ p, c: C.SPRING, rim: 0.5, bathers: false })),
];

/** Where no crown from space may become a tree: what stands or lies there is drawn by hand. */
const BARE: P[][] = [
  ...[WEST, MIDDLE, EAST].map(r => [...r.map((q): P => [q[0], q[1]]), ...r.map((q): P => [q[2], q[3]]).reverse()]),
  COURT_WALL, WEST_DECK, LAKE, CRESCENT, SPOOL, ...TERRACES.map(t => down(4, t[0])), ...VILLAS.map(v => v[0]),
  [[24104, 10700], [24125, 10762], [24172, 10765], [24190, 10742], [24192, 10690], [24170, 10655], [24135, 10655], [24112, 10690]],
  [[24056, 10720], [24056, 10612], [24098, 10603], [24135, 10640], [24128, 10690], [24095, 10695], [24075, 10690], [24040, 10690], [24040, 10662], [24060, 10662]],
  [[24100, 10748], [24036, 10700], [24060, 10695], [24098, 10715], [24112, 10735], [24120, 10752]],
  [[23868, 10998], [23883, 10960], [23954, 10983], [23930, 11026]], [[23838, 11012], [23975, 11064], [23992, 11045], [23865, 11000]],
  [[24123, 10910], [24184, 10910], [24184, 11014], [24123, 11014]], PARKING_NORTH, BEACH,
  [[24185, 10658], [24200, 10690], [24215, 10690], [24222, 10672], [24200, 10655]],
];

export const palazzo: Resort = {
  name: "Kaya Palazzo", zone: ZONES.palazzo,
  decks: [
    { p: ccw([[23988, 10712], [24055, 10704], [24098, 10735], [24170, 10762], [24186, 10800], [24185, 10905], [24035, 10912], [23998, 10850]]), z: 8.4, out: 8 },
    { p: ccw([[24102, 10690], [24110, 10735], [24135, 10762], [24190, 10755], [24192, 10690], [24178, 10640], [24135, 10642]]), z: 5.2, out: 7 },
    { p: ccw([[24038, 10662], [24100, 10686], [24128, 10668], [24135, 10638], [24112, 10606], [24060, 10610]]), z: 5.2, out: 7 },
    { p: ccw([[24192, 10735], [24196, 10782], [24240, 10796], [24268, 10780], [24276, 10748], [24240, 10735]]), z: 5.6, out: 6 },
    { p: ccw([[24218, 10695], [24222, 10732], [24290, 10744], [24290, 10715], [24268, 10690], [24232, 10680]]), z: 3.6, out: 6 },
    { p: ccw([[23916, 10880], [23975, 10830], [24045, 10880], [24108, 10905], [24108, 11015], [24020, 11000], [23960, 10975]]), z: 8.6, out: 8 },
    { p: ccw([[24123, 10908], [24185, 10908], [24185, 11015], [24123, 11015]]), z: 8.8, out: 6 },
    { p: ccw([[23840, 11012], [23870, 10955], [23958, 10978], [23995, 11045], [23975, 11070], [23842, 11055]]), z: 6.6, out: 8 },
  ],
  pools: POOLS,
  courts: TENNIS.map(at => ({ kind: "tennis" as const, at, u: [0.45, -0.893] as P, l: 34, w: 16, round: C.HARD, inner: C.CLAY })),
  lots: [{ l: [[24150, 11019], [24176, 11014]], full: 0.6 }],
  edges: [
    // the walls to the neighbours, the hedges round the villas, the flowering one above them
    { l: [[23842, 11062], [23852, 10962], [23916, 10900], [23927, 10857], [23935, 10806], [23988, 10791], [24003, 10720], [24022, 10668]], kind: "wall", h: 1.8, c: 0xd9d2c4 },
    { l: [[24040, 10622], [24045, 10611], [24068, 10574]], kind: "wall", h: 1.8, c: 0xd9d2c4 },
    { l: [[24187, 10830], [24193, 10808], [24230, 10803], [24270, 10801], [24302, 10741], [24318, 10690]], kind: "hedge", h: 2.2, w: 2.4 },
    { l: [[24189, 10796], [24186, 10765], [24191, 10735], [24200, 10722], [24215, 10724]], kind: "hedge", h: 2.6, w: 3 },
    { l: [[24222, 10734], [24245, 10740], [24262, 10748], [24280, 10748], [24292, 10735], [24288, 10722]], kind: "hedge", h: 1.8, w: 3 },
    { l: [[24186, 10770], [24190, 10790], [24200, 10800], [24225, 10800]], kind: "hedge", h: 2, w: 2 },
    { l: [[24045, 10699], [24070, 10701], [24087, 10711], [24102, 10727], [24114, 10744]], kind: "hedge", h: 1, w: 1.6 },
    { l: [[23960, 10980], [23990, 10988], [24020, 11003], [24045, 11013], [24070, 11018], [24104, 11017]], kind: "hedge", h: 2.2, w: 1.8 },
    { l: [[24110, 11000], [24110, 10960], [24108, 10928], [24100, 10910], [24095, 10896]], kind: "hedge", h: 1.6, w: 1.6 },
    { l: [[23843, 11012], [23975, 11062], [23990, 11042], [23860, 10996], [23843, 11012]], kind: "fence", h: 3, c: 0x2f5a4a },
  ],
  piers: [{ p: PIER, rail: false }, { p: PLATFORM }],
  lamps: [WALK.slice(3), SPINE, [[24045, 10697], [24072, 10700], [24092, 10713], [24108, 10737], [24120, 10760]], [[24182, 10820], [24192, 10796], [24185, 10765], [24188, 10735], [24188, 10690], [24180, 10655]], [[24120, 11016], [24112, 10960], [24114, 10900]]],
  palmRows: [[[24181, 10830], [24181, 10905]], [[24108, 10762], [24128, 10763], [24150, 10764], [24172, 10766]], [[24100, 10640], [24118, 10650], [24134, 10645]]],
  palms: [[24123, 10706], [24106, 10679], [24120, 10662], [24132, 10658], [24158, 10655], [24182, 10687], [24187, 10745], [24120, 10745], [24104, 10725], [24186, 10706], [24140, 10757], [24163, 10766], [24215, 10690], [24210, 10655], [24220, 10668], [24262, 10687], [24272, 10694], [24292, 10733], [24060, 10605], [24128, 10613]],
  tree: (x, y, r, k) => {
    if (BARE.some(p => inside(p, x, y))) return null;
    if (inside(COMPOUND, x, y)) return k < 0.22 ? "palm" : null;
    if (x < 24060 && y < 10720) return k < 0.6 ? "pine" : "leaf";
    if (y > 10825 && x > 23975) return k < 0.5 ? "pine" : "leaf";
    if (y > 10890) return k < 0.75 ? "pine" : "leaf";
    return r < 2.6 && k < 0.6 ? "palm" : k < 0.3 ? "pine" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ZONES.palazzo, C.LAWN);
    paint(BEACH, C.SAND);
    // ---- the north: the drive and its round car park, the service road past the tennis hall, the yard ----------------------------------------
    way([[24115, 11046], [24115, 11005], [24117, 10950], [24114, 10905], [24100, 10890], [24090, 10877], [24105, 10868]], 8, C.ASPHALT);
    paint(PARKING_NORTH, C.ASPHALT);
    paint([[24120, 10908], [24186, 10908], [24186, 11016], [24120, 11016]], C.PAVE);
    way([[24185, 10900], [24186, 11015]], 5, C.ASPHALT);
    way([[24090, 10877], [24078, 10872], [24066, 10866]], 10, C.ASPHALT);
    way([[23918, 10953], [23935, 10960], [23955, 10968], [23975, 10980], [23995, 10990], [24005, 11008], [24030, 11018], [24070, 11024], [24092, 11024]], 6, C.GRAVEL);
    paint([[23846, 10948], [23868, 10945], [23886, 10966], [23876, 10990], [23860, 11000], [23848, 10990]], C.EARTH);
    paint([[23884, 10918], [23912, 10912], [23945, 10940], [23930, 10962], [23886, 10950]], C.PAVE);
    paint([[23868, 10999], [23929, 11026], [23954, 10982], [23882, 10960]], C.PAVE);
    paint([[23838, 11014], [23860, 10998], [23992, 11044], [23976, 11064]], C.HARD);
    // ---- the villa gardens: paths of pale stone between the terraces, timber decks by the water, lawns ---------------------------------------
    for (const l of [SPINE, [[24035, 10930], [24045, 10912], [24040, 10898], [24030, 10890], [24018, 10878], [24012, 10896], [24005, 10916]], [[24035, 10930], [24060, 10917], [24096, 10896]], [[23996, 10925], [24010, 10935], [24020, 10930], [24035, 10930]], [[23958, 10975], [23985, 10990], [24015, 11000], [24030, 11010]], [[23920, 10887], [23930, 10860], [23950, 10842], [23975, 10824], [23995, 10812]]] as P[][]) way(l, 2.6, C.PATH);
    for (const p of LAGOONS) ring(p, 3, C.PATH);
    // ---- round the blocks: paving, the court's stone floor ------------------------------------------------------------------------------------
    paint([[24066, 10790], [24075, 10812], [24092, 10820], [24112, 10808], [24128, 10785], [24128, 10755], [24115, 10740], [24095, 10748], [24075, 10772]], C.FLAGS);
    paint([[24146, 10778], [24160, 10772], [24176, 10782], [24180, 10812], [24170, 10812], [24160, 10796]], C.PAVE);
    way([[24181, 10908], [24181, 10840], [24183, 10820], [24190, 10806], [24194, 10795], [24191, 10780], [24186, 10768], [24188, 10745], [24188, 10725]], 4, C.PATH);
    way([[24165, 10806], [24170, 10790], [24168, 10772], [24140, 10766], [24122, 10756]], 3, C.PATH);
    paint([[23983, 10790], [23996, 10788], [24004, 10760], [24012, 10757], [24004, 10768]], C.PAVE);
    paint([[24006, 10752], [24024, 10738], [24032, 10712], [24028, 10690], [24012, 10705], [24004, 10722]], C.EARTH);
    // the curved walks and the thin channel round the long restaurant
    way([[24030, 10702], [24050, 10699], [24070, 10700.5], [24086, 10709], [24100, 10724], [24112, 10742], [24120, 10754]], 2.6, C.AZURE);
    way([[24030, 10694], [24050, 10692], [24072, 10693], [24092, 10704], [24108, 10722], [24120, 10745]], 4, C.PATH);
    way([[24032, 10686], [24060, 10688], [24083, 10697], [24100, 10710], [24112, 10732]], 2, C.PATH);
    // ---- the pools' floor of pale tiles, the walks of the south gardens ---------------------------------------------------------------------------
    paint([[24100, 10697], [24104, 10720], [24120, 10738], [24133, 10757], [24164, 10766], [24182, 10757], [24190, 10742], [24191, 10712], [24186, 10690], [24172, 10675], [24164, 10658], [24150, 10639], [24134, 10655], [24128, 10667], [24112, 10672]], C.PAVE);
    way([[24123, 10752], [24106, 10732], [24100, 10712], [24096, 10695], [24104, 10680], [24122, 10662], [24132, 10645], [24150, 10636], [24170, 10640], [24186, 10648]], 3.6, C.FLAGS);
    way([[24186, 10648], [24192, 10660], [24210, 10668], [24222, 10680], [24234, 10674], [24255, 10684], [24272, 10697]], 3, C.FLAGS);
    way([[24096, 10695], [24080, 10694], [24062, 10692], [24045, 10690], [24032, 10694]], 3, C.FLAGS);
    paint([[24036, 10688], [24052, 10690], [24070, 10684], [24070, 10674], [24060, 10662], [24046, 10662], [24038, 10672]], C.PAVE);
    way([[24100, 10697], [24098, 10672], [24088, 10655]], 4, C.PAVE);
    paint([[24082, 10618], [24092, 10624], [24104, 10602], [24092, 10598]], C.PAVE);
    paint([[24088, 10612], [24112, 10606], [24116, 10620], [24098, 10632]], C.PAVE);
    way([[24112, 10618], [24126, 10612], [24130, 10606]], 3, C.FLAGS);
    way([[24060, 10610], [24078, 10606], [24094, 10598], [24110, 10600], [24128, 10610], [24142, 10624], [24160, 10634], [24180, 10646]], 2.6, C.PATH);
    // the decks round the crescent pool and the reddish curve of boards above it
    paint([[24214, 10714], [24222, 10724], [24245, 10727], [24262, 10733], [24272, 10745], [24285, 10746], [24290, 10733], [24285, 10718], [24270, 10703], [24255, 10695], [24232, 10695], [24218, 10702]], C.FLAGS);
    way([[24244, 10728], [24258, 10733], [24270, 10744], [24283, 10745], [24289, 10736]], 3.4, C.BARK);
    paint([[24193, 10728], [24196, 10782], [24228, 10794], [24262, 10784], [24274, 10752], [24240, 10742], [24214, 10728]], C.LAWN);
    way([[24240, 10727], [24232, 10742], [24228, 10752], [24236, 10760], [24240, 10790]], 2.4, C.PATH);
    for (const [, pool] of VILLAS) ring(pool, 3, C.FLAGS);
    way([[24297, 10730], [24305, 10715], [24312, 10700], [24316, 10690]], 3, C.FLAGS);
    paint([[24283, 10680], [24318, 10698], [24322, 10690], [24290, 10668]], C.PAVE);
  },

  shapes(s) {
    north(s);
    hotel(s);
    courtyard(s);
    gardens(s);
    shore(s);
  },
};
