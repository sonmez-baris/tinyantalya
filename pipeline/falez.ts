// Along the cliffs from the top of Varyant to the old town: Konyaaltı Caddesi, Atatürk Parkı with its cafés and terraces,
// Kadınyarı's little canyon and Cumhuriyet Meydanı. Measured on straightened satellite images (local metres).
import { builder, dot, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { onIsland } from "./meydan.ts";
import { area, centroid, clamp, disc, hash, inside, noise, slice, smooth, thick, walk } from "./grid.ts";
import { C, Roof, Tex, Wall } from "./shapes.ts";

type Row = number[];
type Paint = Kit["paint"];
/** What stands on the ground here is put up with these. */
export interface Tools extends Kit {
  car(x: number, y: number, u: P, seed: number): void;
  person(x: number, y: number, k: number): void;
  palm(x: number, y: number, seed: number): void;
  tree(x: number, y: number, r: number, kind: "leaf" | "citrus" | "pine" | "cypress" | "bush", seed: number): void;
  clear(x: number, y: number, r: number): boolean;
}

/** OpenStreetMap ways: the boulevard's two sides, drawn from west to east and from east to west. */
const SEAWARD = 158786665, LANDWARD = 24289257, PARK = 159082483, CAR_PARK = 1432767256, SHEDS = 155716173;
/** The outline of a whole block of hotels, drawn as the houses it is made of. */
export const BLOCK = 675624818;

/** What a building is made of: tiles, a flat roof, metal sheets, a canopy on posts, a row of little pyramids. */
export const TILES = 0, SLAB = 1, SHEET = 2, CANOPY = 3, PORCH = 4;
/** Cafés and restaurants: one side [x, y, x, y], how deep to the left of it, kind, colour, height. */
const VENUES: Row[] = [
  // the white sheds by the museum, and round the tram's loop
  [-1896.2, -949.6, -1877.9, -939.4, 28, SHEET, 0xf4f4f0, 6], [-1906.7, -954.8, -1896.6, -948.8, 30, SHEET, 0xeceeec, 5.4], [-1923, -1066, -1912.4, -1067, 9.5, SLAB, 0x9c726a, 3.4], [-1863, -1062, -1857, -1059, 6, SLAB, 0xf4f4f0, 3],
  [-1833.6, -1079.3, -1813.1, -1068.6, 17, TILES, 0xc06a4c, 4], [-1830.7, -1085.5, -1811.4, -1075.4, 6, SHEET, 0x80868a, 3.2], [-1836.5, -1062, -1829.5, -1058, 5, TILES, 0xb0665a, 3.4],
  // the white terraces above the point, and Boğazköy beside them
  [-1752.5, -1048.6, -1745.5, -1048.6, 20, SLAB, 0xf0ebe0, 3.4], [-1742.4, -1026, -1731.5, -1023.6, 6, SLAB, 0x4d545c, 3.6], [-1754.6, -1054.5, -1739, -1053.4, 4.6, SLAB, 0xf4f0e6, 3.2],
  [-1712.1, -1030.7, -1692.9, -1024.3, 14.5, CANOPY, 0xefe0c4, 3.8], [-1716, -1016, -1701, -1010.5, 4, CANOPY, 0xf2e6cf, 3.4],
  [-1737, -987, -1732.5, -985.5, 4.6, SLAB, 0x8a8f8c, 3], [-1716, -990, -1709.5, -987, 6, SLAB, 0xc9b9a0, 3], [-1645.7, -1006.4, -1628.6, -1000, 13, SLAB, 0x7f8488, 4],
  // Paşam and the glasshouses round it
  [-1637.9, -942.1, -1630, -938.6, 9.5, SHEET, 0x62708a, 3.6], [-1626.5, -929.4, -1617.5, -927.4, 5.5, CANOPY, 0xefe0c4, 3.2], [-1617.9, -921.9, -1600, -907.8, 7.5, SHEET, 0xb4d2ce, 3.6],
  [-1612, -923.8, -1600.9, -925.2, 9, CANOPY, 0xf2e6cf, 3.6], [-1597.6, -919.6, -1585, -911.4, 6, CANOPY, 0xefe0c4, 3.6], [-1597.4, -911.6, -1586.6, -908.4, 5, SHEET, 0xb4d2ce, 3.4], [-1586, -913.6, -1578.6, -912.2, 4.5, CANOPY, 0xe0484a, 3],
  // Dip, and the low pale building across the path
  [-1555.7, -916.4, -1541.4, -907.1, 12, SLAB, 0x6f7478, 4.4], [-1517.1, -897.9, -1500.7, -887.1, 14.5, SLAB, 0xb7ab95, 4], [-1507.5, -896.5, -1499.6, -891.4, 6, SHEET, 0xc9d2d2, 4.3],
  // Kır Kahvesi on the edge, its red tents along the cliff
  [-1593.6, -984.3, -1572.9, -982.1, 12, TILES, 0xb5624a, 4.2], [-1604.6, -985.7, -1594, -984.6, 11.5, CANOPY, 0xefe6d2, 3.6], [-1589.5, -973, -1577.5, -971, 5, PORCH, 0xb5624a, 3.4],
  [-1429.3, -810, -1411.4, -807.1, 12.5, TILES, 0xb8735a, 4], [-1429, -797, -1420.5, -795.5, 4.6, CANOPY, 0xf6f5f1, 3.2], [-1417.6, -796, -1410.6, -794, 6.5, CANOPY, 0xf6f5f1, 3.2], [-1364.5, -720, -1357.5, -718, 6.5, TILES, 0xb5624a, 3],
  // from the fountain to the car park
  [-1257, -783.5, -1235.5, -774, 17, TILES, 0xc4755a, 4.2], [-1258.5, -765.5, -1246.5, -760, 5, PORCH, 0xc4755a, 3.8], [-1261.4, -790.4, -1241.4, -780.9, 7, CANOPY, 0xefe2c8, 3.4],
  [-1225.7, -715.7, -1213.6, -705, 14, TILES, 0xc4755a, 4.2], [-1242.1, -700.7, -1225.7, -688.6, 6, PORCH, 0xc4755a, 3.8], [-1240, -703.6, -1224.4, -692.2, 3, CANOPY, 0xf4f0e6, 3], [-1212, -708.5, -1202, -702, 9, CANOPY, 0xa49a90, 3],
  [-1183.6, -703.6, -1170.7, -696.4, 15.5, TILES, 0xc4755a, 4.4], [-1199, -697.5, -1187.6, -698.8, 12, SHEET, 0x6f767c, 3.4], [-1189, -678, -1171.5, -669, 5.4, PORCH, 0xb8684e, 3.6], [-1190.6, -708.4, -1183.6, -706.4, 6, CANOPY, 0xf4f0e6, 3.2],
  [-1170.4, -698.4, -1151, -690.6, 9, SHEET, 0x747b81, 4], [-1175.4, -690, -1150, -681, 9, SHEET, 0x868c90, 4.4], [-1172, -681, -1158, -674, 7, SHEET, 0x747b81, 3.8],
  [-1178.6, -749.3, -1163.6, -740, 16.5, TILES, 0xc4755a, 4.2], [-1194.2, -730.9, -1171.4, -719.3, 5.4, PORCH, 0xc4755a, 3.8], [-1192, -734, -1169.6, -722.6, 3, CANOPY, 0xf4f0e6, 3], [-1216.4, -783.6, -1200, -772.1, 7, CANOPY, 0xefe2c8, 3.4],
  [-1104.3, -672.9, -1089.3, -665, 27, TILES, 0xc4755a, 4.4], [-1121, -665.5, -1110, -661.4, 8, SLAB, 0xf4f4f0, 3.6], [-1127, -652.6, -1109, -644.6, 5.6, PORCH, 0xb8684e, 3.6], [-1114, -647, -1108, -644, 7, SLAB, 0xf4f4f0, 3.8],
  [-1116, -683.6, -1086, -667.8, 5, CANOPY, 0xdfd0b0, 3.4], [-1112, -690, -1088, -676.4, 5, CANOPY, 0xe6d8bb, 3], [-1130, -695.7, -1114.3, -688.6, 6.5, CANOPY, 0xf4f0e6, 3.2],
  [-1074.7, -653.6, -1055.6, -644.4, 11, TILES, 0xc4755a, 4.2], [-1072.4, -659.9, -1055.6, -652.2, 6.2, SHEET, 0x8f9494, 3.4], [-1073.5, -641, -1064.5, -636, 5, PORCH, 0xb8684e, 3.4],
  [-1070.1, -619.1, -1041, -611.5, 11.5, TILES, 0xc4755a, 4.2], [-1069, -625.6, -1043, -619, 6, SHEET, 0x8f9494, 3.4], [-1074, -606.6, -1050, -599.6, 5.4, PORCH, 0xb8684e, 3.6], [-1023.6, -593, -1019.4, -584, 7, SLAB, 0xf4f4f0, 3.2],
  [-1038.7, -534.2, -1027.2, -526.5, 10, SLAB, 0x9a9f9f, 3.6], [-954, -541, -949.5, -533.6, 6, SHEET, 0xb9c6cc, 3.2], [-960, -533, -954.6, -524, 5, SLAB, 0x9fa4a4, 3],
];
/** Square tents [x, y, side, colour]. */
const TENTS: Row[] = [
  ...[[-1917.1, -1076], [-1910.7, -1078], [-1905, -1077.4], [-1909.3, -1071], [-1903.6, -1082.3], [-1897.6, -1082.6], [-1892.4, -1082.4], [-1914.6, -1071.4]].map(q => [...q, 4.4, 0xf4ecdc]),
  ...[[-1610.7, -992.1], [-1605, -989.3], [-1594.3, -989.3], [-1585.7, -987.1], [-1580, -986.4], [-1572.1, -987.4], [-1565.7, -985], [-1558.8, -981.4], [-1558.8, -975.4], [-1553.8, -975], [-1551.4, -960.7]].map(q => [...q, 4.6, 0xe0484a]),
  ...[[-1535.4, -905.6], [-1523, -906.4], [-1518.6, -912.4], [-1527.4, -915.2], [-1534.6, -924], [-1541.4, -926.2]].map(q => [...q, 3.4, 0x353a5e]), [-1041, -590, 4.4, 0xd8484a],
];
/** Round sunshades along a line [x, y, x, y, how many, colour]. */
const SHADES: Row[] = [
  [-1743.5, -1036, -1744.5, -1047, 4, 0xf6f5f1], [-1741, -1050.5, -1729, -1047.4, 5, 0xf6f5f1], [-1726, -1043.4, -1723.6, -1034, 4, 0xf6f5f1], [-1736, -1031, -1732.4, -1026.4, 3, 0xf6f5f1], [-1752.6, -1057.6, -1744, -1062.8, 3, 0xe9e4da], [-1753.4, -1062, -1746, -1057.6, 2, 0xe9e4da],
  [-1198, -765.6, -1184.2, -751.4, 8, 0xf6f5f1], [-1201, -762.6, -1187.4, -749.4, 7, 0xf6f5f1], [-1176.4, -752.6, -1159, -744, 8, 0xf6f5f1], [-1273.4, -789.6, -1265.4, -786, 3, 0xf6f5f1], [-1271.4, -793.6, -1263.4, -791, 3, 0xf6f5f1], [-1268, -797, -1262.4, -795, 2, 0xf6f5f1],
  [-1250.6, -672, -1243, -678.4, 4, 0xe6d3b4], [-1253, -674.6, -1245.6, -681, 4, 0xe6d3b4], [-1238.4, -676.4, -1228.4, -668.6, 5, 0xe6d3b4], [-1051.6, -641, -1050, -649.6, 3, 0xf2ead8], [-1626, -951, -1616, -946.8, 3, 0xefe0c4],
];
/** Paved, planted and planked ground, in the order it is laid. */
const GROUND: [number, P[]][] = [
  // the round of the old tram, its square and the car park beyond
  [C.PAVE, [[-1935, -1040], [-1912, -1037], [-1880, -1019], [-1861, -1009], [-1855, -1030], [-1848, -1062], [-1862, -1076], [-1880, -1082], [-1905, -1086], [-1920, -1076], [-1925, -1056]]],
  [C.BRICKS, [[-1951.4, -1069.6], [-1926, -1070], [-1923, -1078], [-1950, -1080.6]]],
  [C.PLAZA, [[-1861, -1010], [-1846.6, -1013], [-1841.4, -1030], [-1833.6, -1048], [-1839.6, -1052], [-1853, -1041]]],
  [C.LAWN, [[-1822.9, -1002.9], [-1781.4, -982.9], [-1780, -988.6], [-1792.9, -998.6], [-1781.4, -1001.4], [-1794.3, -1008.6], [-1797.1, -1018.6], [-1802.9, -1018.6], [-1821.4, -1014.3]]],
  [C.LAWN, [[-1822, -1040], [-1812, -1038], [-1806, -1057], [-1812, -1060]]], [C.PLAZA, [[-1798, -1058.6], [-1788, -1056], [-1787, -1066], [-1797, -1068]]],
  // Kuğulu Park
  [C.PLAZA, [[-1752.9, -962.9], [-1741.4, -955.7], [-1720, -941.4], [-1695.7, -931.4], [-1680, -920], [-1661.4, -913], [-1650, -915], [-1640, -937], [-1633, -956], [-1644.3, -963], [-1652.9, -957.1], [-1664, -937.1], [-1680, -927.9], [-1701.4, -950], [-1715.7, -970], [-1727.1, -977.1], [-1741.4, -985], [-1745.7, -980]]],
  [C.LAWN, [[-1656.6, -932], [-1654.4, -933], [-1647.4, -951], [-1649.6, -951]]], [C.BRICKS, disc(-1678.6, -976.4, 5, 20)],
  [C.PAVERS, [[-1747.9, -1027.9], [-1742.9, -1025], [-1731.4, -1022.9], [-1727.9, -1026.4], [-1722.1, -1032.9], [-1724.3, -1041.4], [-1730, -1048.6], [-1738.6, -1052.1], [-1745.7, -1048.6]]],
  [C.PAVERS, [[-1755.7, -1054.3], [-1738.6, -1052.9], [-1740, -1065.7], [-1750, -1066.4], [-1757.1, -1063.6]]], [C.PAVERS, disc(-1710, -1037.4, 6, 20)], [C.PLAZA, [[-1691, -1010], [-1699, -1006], [-1704, -985], [-1712, -970], [-1707, -970], [-1697, -988], [-1690, -1005]]],
  // round Paşam, and the drives up from the boulevard
  [C.PARKING, [[-1638.6, -898.6], [-1622.9, -888.6], [-1607.1, -894.3], [-1615.7, -904.3], [-1634.3, -918.6], [-1640, -911.4]]], [C.BRICKS, [[-1619.3, -930.7], [-1608.6, -932.9], [-1607.1, -943.6], [-1615.7, -944.3]]], [C.PLAZA, [[-1636, -943], [-1618, -945], [-1612, -952], [-1632, -955]]],
  [C.PLAZA, [[-1578.6, -902.9], [-1570, -898.6], [-1557.1, -922.9], [-1558.6, -940], [-1562.9, -941.4], [-1562.9, -922.9], [-1572.9, -911.4]]], [C.PLAZA, disc(-1541.4, -900, 9, 24)],
  [C.DECK, [[-1535.7, -898.6], [-1514.3, -902.9], [-1514.3, -918.6], [-1527.1, -921.4], [-1549, -930], [-1552, -924], [-1530, -912]]],
  [C.PLAZA, [[-1558.6, -932.9], [-1541.4, -934.3], [-1535.7, -928.6], [-1511.4, -925.7], [-1510, -932.9], [-1521.4, -940], [-1541.4, -942.9], [-1558.6, -941.4]]], [C.BRICKS, [[-1534.3, -930], [-1512.9, -927.1], [-1510.7, -931.4], [-1524.3, -940.7], [-1537.1, -940]]],
  [C.PLAZA, [[-1608, -960], [-1600, -955], [-1590, -951], [-1580, -956], [-1576, -961], [-1590, -958.6], [-1600, -962]]], [C.PARKING, [[-1637, -971], [-1624, -967], [-1622, -986], [-1634, -985]]], [C.PLAZA, [[-1611, -988], [-1573, -984], [-1555, -971], [-1551, -976], [-1560, -985], [-1580, -990], [-1608, -995]]],
  [C.LAWN, [[-1594.3, -881.4], [-1570, -867.1], [-1558.6, -870], [-1564.3, -890], [-1582.9, -898.6], [-1594.3, -892.9]]], [C.LAWN, [[-1555.7, -861.4], [-1525.7, -835.7], [-1512.9, -837.1], [-1538.6, -858.6], [-1550, -865.7]]], [C.LAWN, [[-1510, -825.7], [-1464.3, -792.9], [-1445.7, -804.3], [-1478.6, -822.9]]],
  [C.PLAZA, [[-1563.6, -875.7], [-1555.7, -870], [-1542.9, -874.3], [-1544.3, -881.4], [-1552, -880], [-1562, -883]]], [C.LAWN, [[-1555, -872.6], [-1547, -875], [-1550, -880.6]]],
  [C.DECK, [[-1441.4, -801.4], [-1429, -800], [-1429.6, -811.4], [-1436.4, -813.6]]], [C.LAWN, [[-1387.1, -847.1], [-1368.6, -835], [-1361.4, -847.1], [-1380, -861.4]]],
  // the square with the long fountain, and the car park behind it
  [C.PAVE, [[-1366, -706], [-1361.4, -701.4], [-1320, -685.7], [-1303.4, -673], [-1274.3, -685.7], [-1251.4, -702.9], [-1262.9, -732.9], [-1281.4, -737.9], [-1338.6, -714.3]]],
  [C.PLAZA, [[-1279, -690], [-1262, -697], [-1268, -711], [-1284, -706.6]]], [C.PLAZA, [[-1294, -716], [-1271, -721.4], [-1281.4, -737], [-1294, -732]]],
  [C.RIM, [[-1291, -706], [-1267, -713.2], [-1268.6, -721], [-1291, -715.4]]], [C.RIM, disc(-1297.9, -705.7, 7.3, 28)], [C.WATER, [[-1296, -707.2], [-1267.8, -714], [-1269.2, -720.2], [-1296, -714]]], [C.WATER, disc(-1297.9, -705.7, 6.5, 28)],
  [C.BRICKS, [[-1311.4, -754.3], [-1294.3, -738.6], [-1281.4, -740], [-1283.6, -765.7], [-1291.4, -772.9], [-1308.6, -775.7]]], [C.PLAZA, [[-1281.4, -740], [-1272.9, -734.3], [-1268.6, -745.7], [-1274.3, -754.3], [-1282.9, -754.3]]],
  // the cafés' car park, and the terraces between them and the edge
  [C.PLAZA, [[-1239.3, -660], [-1235.7, -645.7], [-1222.9, -632.9], [-1201.4, -621.4], [-1212.9, -605.7], [-1207.1, -601.4], [-1190, -607.1], [-1178.6, -625.7], [-1190, -631.4], [-1195.7, -631.4], [-1198.6, -637.1], [-1194.3, -650], [-1201.4, -651.4], [-1208.6, -661.4], [-1225.7, -670], [-1228.6, -671.4]]],
  [C.PLAZA, [[-1190, -611], [-1176, -627], [-1162, -633], [-1148, -632], [-1150, -638], [-1168, -639], [-1182, -634]]], [C.PAVE, [[-1270, -664], [-1255, -667], [-1240, -683], [-1246, -689], [-1261, -687], [-1270, -680]]],
  [C.PAVE, [[-1246, -693], [-1262, -696], [-1255, -711], [-1244, -705]]], [C.PLAZA, [[-1245, -720], [-1236, -716], [-1231, -728], [-1240, -733]]],
  [C.LAWN, [[-1210, -742], [-1196, -734], [-1186, -752], [-1206, -764], [-1222, -760]]], [C.PLAZA, [[-1218, -765], [-1203, -758], [-1184, -747], [-1180, -754], [-1198, -770], [-1212, -769]]], [C.PLAZA, [[-1178, -751], [-1160, -741], [-1157, -746], [-1175, -755]]],
  [C.PAVE, [[-1278, -778], [-1263, -782], [-1259, -800], [-1272, -799]]],
  [C.PLAZA, [[-1053, -640], [-1048, -638], [-1047, -652], [-1053, -652]]], [C.PARKING, [[-1051, -574], [-1040, -567], [-1034, -575], [-1046, -581]]],
  // the two football pitches share a fence
  [C.PLAZA, [[-1036, -510], [-993, -484.6], [-966, -528], [-1008.6, -554.4]]],
  // Yavuz Özcan Parkı: paving round the horseman, the open-air stage
  [C.PAVERS, [[-633, -200], [-606, -180], [-589, -166], [-570, -176], [-574, -200], [-596, -212], [-616, -206]]], [C.SLATE, disc(-590.6, -188.4, 9.4, 32)], [C.PLAZA, disc(-589.6, -188, 3.6, 20)], [C.PLAZA, disc(-565.8, -197.9, 11, 30)],
  // the old cinema's park above Kadınyarı
  [C.PAVERS, disc(-553.5, -28.5, 17, 32)], [C.PAVERS, disc(-532, -37, 18, 32)], [C.LAWN, disc(-531, -37.6, 8.6, 24)], [C.BRICKS, [[-560, -48], [-545, -48], [-543, -62], [-549, -65], [-558, -56]]],
  // Cumhuriyet Meydanı's long slabs, on down to the lift, and the terrace north of the street
  [C.SLABS, [[-303, 147], [-231, 235], [-192, 178.5], [-203, 168], [-216, 165], [-231, 133], [-243, 110], [-256, 99], [-299, 102]]], [C.SLABS, [[-299, 103], [-272, 100], [-280, 82], [-300, 76], [-318, 58], [-334, 52], [-346, 58], [-330, 74]]],
  [C.SLABS, [[-321, 257], [-302, 270], [-262, 278], [-240, 252], [-255, 235], [-262, 226], [-280, 243], [-307, 229]]],
];
/** The two football pitches. */
const PITCHES: P[][] = [[[-1031.1, -510.5], [-993.6, -488.3], [-981.3, -508.9], [-1019.3, -530.4]], [[-1018.1, -531.9], [-980.6, -510.5], [-969.8, -527.3], [-1008.1, -550.3]]];
/** Paths and steps the map lacks [width, what, line]. */
const WALKS: [number, number, P[]][] = [
  [3, C.PATH, [[-1640, -972], [-1655, -985], [-1684, -1004], [-1692, -1012]]], [2.4, C.PATH, [[-1597.1, -1018.6], [-1589, -1006]]], [4, C.PLAZA, [[-1181.4, -731], [-1191, -747], [-1183, -757]]], [3, C.PATH, [[-1000, -590], [-985, -600], [-960, -598], [-942, -586], [-930, -575]]],
  [4.4, C.WOOD, [[-569.8, -36], [-573.7, -53.5], [-570.8, -65], [-563, -75.6], [-551, -85], [-541, -95]]],
];
/** Cars nose in along a line [x, y, x, y, how many]. */
const PARKED: Row[] = [
  [-1856, -1024, -1848, -1038, 7], [-1845, -1019, -1842, -1028, 4], [-1631, -974, -1628, -989, 5], [-1604, -957.4, -1591, -954.6, 5], [-1635, -905, -1622, -896, 5], [-1588.6, -914.6, -1583, -920, 3],
  [-1306, -757, -1296, -747, 5], [-1301, -768, -1286, -763, 6], [-1300, -773.6, -1287.6, -768.6, 5], [-1291, -746, -1285, -742.6, 3], [-1139, -574.6, -1128, -567, 5], [-1101, -555, -1093, -567, 4], [-1172, -624, -1160, -616.6, 4], [-1236, -637.6, -1231, -635, 3], [-1215.6, -638.6, -1204, -631, 5], [-1214.6, -658.4, -1207, -651.6, 4], [-1200, -648.6, -1195, -643, 3], [-1235, -671.6, -1230, -667, 3],
  [-1222, -725.6, -1203.6, -714.6, 9], [-1185, -710.6, -1172, -704.4, 5], [-1048, -577, -1040, -572, 4], [-1105, -613, -1100, -616, 2],
];
/** A hedge or a row of bushes [x, y, x, y]. */
const HEDGES: Row[] = [[-1284.3, -702.9, -1275.7, -687.1], [-1266.4, -710, -1260.7, -695.7], [-1295.7, -728.6, -1290, -717.1], [-1280, -737.1, -1273.6, -725], [-1649, -951, -1656, -932], [-1282.4, -756, -1281, -742], [-1035, -508, -1010, -553]];
/** The big trees of the old tram's square, and a few more that stand by themselves [x, y, radius]. */
const SINGLE: Row[] = [[-1886.4, -1056, 7], [-1892, -1050, 4], [-1890, -1064, 4], [-1920, -1045, 6], [-1912, -1041, 5], [-1927, -1046, 5], [-1858, -1048, 5], [-1852, -1053, 5], [-1700, -958, 4], [-1716, -962, 4], [-1734, -972, 4], [-1262, -700, 3], [-1181, -640, 5], [-1196, -640, 4], [-1186, -622, 4], [-1215, -616, 5], [-1208, -624, 4], [-1236, -655, 4]];
const PALMS: P[] = [[-1881, -1028], [-1892, -1032], [-1901, -1036], [-1899, -1047], [-1873, -1027], [-1736, -952], [-1729, -948], [-1721, -944], [-1713, -939], [-1703, -934], [-1748, -957], [-1339, -708], [-1331, -712], [-1323, -716], [-1315, -720], [-1307, -724], [-1299, -728], [-1312, -677], [-1306, -674], [-1294, -683], [-1287, -686], [-1294.3, -692.9], [-1271, -684], [-1264, -688]];

/** Kadınyarı: down its middle, half its width at the top, how high its floor lies. */
const CANYON: Row[] = [[-553, -48, 6, 17], [-549, -58, 9, 15.5], [-543, -72, 10.5, 13], [-534, -86, 11, 11], [-524.5, -99, 11.5, 9], [-514, -112, 12, 6.5], [-504, -123, 12.5, 3], [-496, -132, 13, 1.4], [-489, -142, 13, 0.4]];

/** How wide a strip of bare rock runs along the cliff's edge, by x. */
const RIMS: P[] = [[-1880, 9], [-1700, 12], [-1560, 9], [-1300, 11], [-1080, 9], [-1050, 46], [-985, 42], [-940, 16], [-800, 12], [-745, 26], [-560, 30], [-505, 14], [-420, 12], [-360, 8], [-330, 0], [-60, 0], [-50, 12], [60, 13], [130, 12], [300, 17], [520, 14], [620, 12]];
function rock(x: number) { let i = 1; while (i < RIMS.length - 1 && RIMS[i][0] < x) i++; const [a, b] = [RIMS[i - 1], RIMS[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); }
/** Quads between two offsets from a line, to its right, where its x lies in [x0, x1]. */
function band(paint: Paint, line: P[], a: number, b: number, x0: number, x1: number, c: number, only: (o: number) => boolean) {
  walk(line, 3, 0, (x, y, dx, dy) => { if (x > x0 && x < x1) paint([[a, -0.1], [a, 3.1], [b, 3.1], [b, -0.1]].map(([o, k]): P => [x + dx * k + dy * o, y + dy * k - dx * o]), c, only); });
}
const street = new Set<number>([C.ASPHALT, C.LINE, C.RAIL, C.BALLAST, C.SETTS, C.COBBLE]), offStreet = (o: number) => !street.has(o);
/** Long narrow basins between the boulevard's two sides [x, y]. */
const BASINS: P[] = [[-1621, -866.1], [-1452, -752.3], [-1311, -659.3]], ALONG: P = [0.832, 0.555];
const basin = ([x, y]: P, l: number, w: number): P[] => disc(0, 0, 1, 30).map(([u, v]) => { const a = u * l, c = v * w + Math.sin(u * 7) * w * 0.35; return [x + ALONG[0] * a - ALONG[1] * c, y + ALONG[1] * a + ALONG[0] * c]; });

export function falezGround(paint: Paint, ter: Float32Array, coastD: Float32Array, line: (id: number) => P[]) {
  const sea = line(SEAWARD);
  // between the boulevard's sides: planted, but where the trams stop paved from kerb to kerb
  band(paint, sea, -9.6, -3.6, -1645, -890, C.LAWN, o => o === C.SIDEWALK); band(paint, sea, -14, 22, -1950, -1655, C.PLAZA, o => o === C.SIDEWALK || o === C.GRASS);
  band(paint, sea, 9.4, 10.6, -1655, -1010, C.LAWN, offStreet); band(paint, sea, 10.6, 18, -1655, -1010, C.PLAZA, offStreet); band(paint, sea, 10.6, 14, -1010, -890, C.PLAZA, offStreet);
  // the walks beside the boulevard lie level with it, and the planting slopes up to its other side
  const level = new Map<number, [number, number]>(), at = (x: number, y: number) => (Math.round(y - GY) * TW + Math.round(x - GX));
  walk(sea, 0.7, 0, (x, y, dx, dy) => {
    if (x < -1950 || x > -890 || x < GX + 40 || y < GY + 40 || x > GX + TW - 40 || y > GY + TH - 40) return;
    const h = ter[at(x, y)], other = ter[at(x - dy * 12.5, y + dx * 12.5)];
    for (let o = x > -1640 ? -8.4 : 0; o < 28; o += 0.7) { const k = at(x + dy * o, y - dx * o), was = level.get(k); if (!was || Math.abs(o) < was[1]) level.set(k, [h + (other - h) * smooth(-3.6, -8.4, o), Math.abs(o)]); }
  });
  for (const [k, [h, o]] of level) ter[k] += (h - ter[k]) * (1 - smooth(17, 28, o));
  // pale concrete drives in the park, and a car park that is mostly the trees in its middle
  const lot = line(CAR_PARK).slice(0, -1), [mx, my] = [-1140.5, -590.5];
  paint(line(PARK), C.KORDON, o => o === C.ASPHALT || o === C.PARKING); paint(lot, C.KORDON); paint([[-1194, -608], [-1104, -548], [-1087, -574], [-1177, -632]].map(([x, y]): P => [mx + (x - mx) * 0.82, my + (y - my) * 0.62]), C.GRASS);
  paint(line(SHEDS), C.PAVE);
  // the bare rock of the rim
  for (let iy = 0; iy < TH; iy++) for (let ix = 0; ix < TW; ix++) {
    const d = coastD[iy * TW + ix], x = GX + ix, y = GY + iy;
    if (d <= 0 || d > 70 || x < -1880 || x > 620 || y > 0 || y < -720 + (x < -700 ? -400 : 0)) continue;
    if (d < rock(x) * (0.55 + noise(x / 7, y / 7, 613) * 0.9)) paint([[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.5, y + 0.5], [x - 0.5, y + 0.5]], C.ROCK, o => o === C.GRASS || o === C.LAWN || o === C.WOODS || o === C.PLOT || o === C.FIELD || o === C.COURT);
  }
  for (const [c, p] of GROUND) paint(p, c, offStreet);
  for (const [w, c, l] of WALKS) for (const q of thick(l, w)) paint(q, c, offStreet);
  for (const q of BASINS) { paint(basin(q, 13.6, 2.1), C.RIM, offStreet); paint(basin(q, 13, 1.5), C.WATER, offStreet); }
  for (const s of PITCHES) {
    paint(s, C.PITCH);
    const c: P = [s.reduce((m, q) => m + q[0] / 4, 0), s.reduce((m, q) => m + q[1] / 4, 0)], q = s.map(([x, y]): P => [c[0] + (x - c[0]) * 0.94, c[1] + (y - c[1]) * 0.92]), mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    for (const l of [[...q, q[0]], [mid(q[0], q[1]), mid(q[2], q[3])], [...disc(...c, 4.4, 24), [c[0] + 4.4, c[1]] as P]]) for (const t of thick(l, 0.34, false)) paint(t, C.LINE);
  }
  // Yavuz Özcan Parkı: benches and beds in rings round a pool
  const ring = (x: number, y: number, r: number, w: number, a0: number, a1: number, c: number) => { const l: P[] = []; for (let a = a0; a <= a1 + 0.01; a += 0.1) l.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); for (const q of thick(l, w, false)) paint(q, c, offStreet); };
  paint(disc(-671, -239, 25, 48), C.PLAZA, offStreet);
  for (const r of [12.6, 14.2, 15.8]) ring(-565.8, -197.9, r, 1.1, 1.9, 4.2, C.AZURE);
  for (const [x, y, r] of [[-553.5, -28.5, 9], [-553.5, -28.5, 12], [-553.5, -28.5, 15], [-532, -37, 11], [-532, -37, 14], [-532, -37, 17]]) ring(x, y, r, 0.9, 0, 6.3, C.PLAZA);

  // Kadınyarı's walls, steep and broken, except where the street crosses on its bridge
  const x0 = GX, y0 = GY;
  for (let i = 0; i + 1 < CANYON.length; i++) {
    const [a, b] = [CANYON[i], CANYON[i + 1]], reach = Math.max(a[2], b[2]) + 3, ex = b[0] - a[0], ey = b[1] - a[1], l2 = ex * ex + ey * ey;
    for (let y = Math.floor(Math.min(a[1], b[1]) - reach); y <= Math.max(a[1], b[1]) + reach; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - reach); x <= Math.max(a[0], b[0]) + reach; x++) {
      const ix = x - x0, iy = y - y0, k = iy * TW + ix;
      if (ix < 0 || iy < 0 || ix >= TW || iy >= TH || coastD[k] <= 0) continue;
      const t = ((x - a[0]) * ex + (y - a[1]) * ey) / l2;
      if ((t < 0 && i > 0) || t > 1.02) continue;
      const at = (n: number) => a[n] + (b[n] - a[n]) * clamp(t, 0, 1), d = Math.hypot(x - at(0), y - at(1)) / at(2) + (noise(x / 3.4, y / 3.4, 612) - 0.5) * 0.34;
      if (d >= 1.05 || BRIDGE(x, y)) continue;
      ter[k] = Math.min(ter[k], at(3) + (ter[k] - at(3)) * smooth(0.34, 0.98, d) ** 0.8);
      const p: P[] = [[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.5, y + 0.5], [x - 0.5, y + 0.5]];
      paint(p, d < 0.2 ? C.RIVER : d < 0.55 ? C.WOODS : C.ROCK, o => offStreet(o) && o !== C.SEA && o !== C.WOOD);
    }
  }
}
/** The street's own ground over the canyon. */
const BRIDGE = (x: number, y: number) => { const o = (x + 532) * 0.66 - (y + 99) * 0.75; return o > -8.5 && o < 13; };

/** Puts up what a table of venues lists. */
export function venues(kit: Kit, rows: Row[]) {
  const { box, heightAt } = kit, { prism, turn } = builder(kit);
  for (const [xa, ya, xb, yb, deep, kind, c, tall] of rows) {
    const l = Math.hypot(xb - xa, yb - ya), u: P = [(xb - xa) / l, (yb - ya) / l], n: P = [-u[1], u[0]], at = (a: number, d: number): P => [xa + u[0] * a + n[0] * d, ya + u[1] * a + n[1] * d], quad = (a: number, b: number, d: number, e: number): P[] => [at(a, d), at(b, d), at(b, e), at(a, e)];
    const hs = quad(0, l, 0, deep).map(q => heightAt(...q)), low = Math.min(...hs), b = (low + Math.max(...hs)) / 2, t = b + tall, s = Math.round(xa * 3 + ya);
    if (kind === CANOPY) {   // cloth in strips on posts, a glazed room set back under it
      const m = Math.max(1, Math.round(l / 3.4)), w = l / m;
      if (deep > 4) prism(quad(0.7, l - 0.7, 0.8, deep - 0.4), low - 1, t - 0.5, { wall: Wall.GLASS, wc: 0xd9cdb8, rc: 0x8a6a4a, floor: tall });
      for (let k = 0; k < m; k++) { const [x, y] = at((k + 0.5) * w, deep / 2); box(x, y, n, deep, w - 0.18, t - 0.15, t + (k & 1 ? 0.12 : 0.26), { wc: c, rc: k & 1 ? c : c - 0x0b0b0b }); }
      for (let k = 0; k <= m; k++) { const [x, y] = at(clamp(k * w, 0.2, l - 0.2), 0.2); turn(x, y, [[low - 0.5, 0.11], [t - 0.1, 0.11]], 0x7a5a42); }
    } else if (kind === PORCH) {   // one little pyramid beside the other
      const m = Math.max(2, Math.round(l / deep)), w = l / m;
      prism(quad(0.5, l - 0.5, 0.5, deep - 0.2), low - 1, t - 0.3, { wall: Wall.GLASS, wc: 0xe9d9bd, floor: tall });
      for (let k = 0; k < m; k++) prism(quad(k * w + 0.05, (k + 1) * w - 0.05, 0, deep), t - 0.4, t, { wc: 0xe9d9bd, rc: c, roof: Roof.HIP, slope: 0.62, seed: s + k });
    } else {
      prism(quad(0, l, 0, deep), low - 1, t, { wall: kind === TILES ? Wall.OLD : Wall.GLASS, wc: 0xf0e6d4, rc: c, roof: kind === TILES ? Roof.HIP : kind === SHEET ? Roof.METAL : Roof.FLAT, slope: 0.4, floor: tall, seed: s });
      if (kind === TILES) { const [x, y] = at(l * 0.64, deep * 0.5); box(x, y, u, 0.9, 0.7, t, t + deep * 0.2 + 1.3, { wc: 0xe9ddc6, rc: 0x8a5a44 }); }
      if (kind === SLAB && l * deep > 60) for (let k = 0; k < 3; k++) { const [x, y] = at(l * (0.2 + k * 0.3), deep * (0.35 + hash(s, k) * 0.35)); box(x, y, u, 1.6, 1, t, t + 0.9, { wc: 0xb9bec1, rc: 0xdfe3e4 }); }
    }
  }
}
/** A square tent, or a round sunshade with two chairs. */
export function tent({ box, heightAt }: Kit, x: number, y: number, side: number, c: number, u: P = [0.94, 0.34]) {
  const b = heightAt(x, y);
  box(x, y, u, side, side, b + 2.3, b + 2.5, { roof: Roof.HIP, slope: 0.5, wc: c, rc: c }); box(x, y, u, side * 0.6, side * 0.6, b, b + 0.75, { wc: 0x8a6242, rc: 0xe9dcc2 });
}
export function shades(kit: Kit, rows: Row[]) {
  const { box, heightAt } = kit, { turn } = builder(kit);
  for (const [xa, ya, xb, yb, n, c] of rows) for (let k = 0; k < n; k++) {
    const t = n > 1 ? k / (n - 1) : 0.5, x = xa + (xb - xa) * t, y = ya + (yb - ya) * t, b = heightAt(x, y);
    turn(x, y, [[b, 0.1], [b + 2.1, 0.1]], 0x6b4a33); turn(x, y, [[b + 2.1, 1.2], [b + 2.3, 1.15], [b + 2.8, 0.1]], c);
    for (const e of [-0.8, 0.8]) box(x + e, y - 0.5, [1, 0], 0.6, 0.6, b, b + 0.7, { wc: 0x8a6242, rc: 0xe9dcc2 });
  }
}
/** Someone in bronze on a plinth; with `horse`, on horseback. */
export function statue(kit: Kit, x: number, y: number, size: number, horse = false) {
  const { box, heightAt } = kit, { turn } = builder(kit), b = heightAt(x, y), h = b + size * 0.6, c = 0x5a5240;
  box(x, y, [0.8, 0.6], size * 1.1, size * 0.7, b, b + 0.5, { wc: 0xd9d2c4, rc: 0xe9e4da }); box(x, y, [0.8, 0.6], size * 0.62, size * 0.4, b + 0.5, h, { wall: Wall.STONE, wc: 0xcfc4b0, rc: 0xe3dccd });
  let top = h;
  if (horse) { box(x, y, [0.8, 0.6], size * 0.62, size * 0.17, h + size * 0.2, h + size * 0.42, { wc: c, rc: 0x6e6450 }); for (const e of [-0.22, 0.2]) box(x + e * size * 0.8, y + e * size * 0.6, [0.8, 0.6], size * 0.09, size * 0.14, h, h + size * 0.24, { wc: c, rc: c }); box(x + size * 0.27, y + size * 0.2, [0.8, 0.6], size * 0.16, size * 0.12, h + size * 0.3, h + size * 0.62, { wc: c, rc: 0x6e6450 }); top = h + size * 0.38; }
  turn(x, y, [[top, size * 0.09], [top + size * 0.3, size * 0.11], [top + size * 0.34, size * 0.04]], c); turn(x, y, [[top + size * 0.34, size * 0.05], [top + size * 0.44, size * 0.05]], 0x6e6450);
}
/** Cars nose in along lines [x, y, x, y, how many]. */
export function park(car: Tools["car"], rows: Row[]) {
  for (const [xa, ya, xb, yb, n] of rows) {
    const l = Math.hypot(xb - xa, yb - ya), u: P = [-(yb - ya) / l, (xb - xa) / l];
    for (let k = 0; k < n; k++) { const s = Math.round(xa * 5 + ya * 3) + k * 13, t = n > 1 ? k / (n - 1) : 0; car(xa + (xb - xa) * t, ya + (yb - ya) * t, hash(s, 620) < 0.5 ? u : [-u[0], -u[1]], s); }
  }
}

export function falezShapes(kit: Tools & { line(id: number): P[]; outline(id: number): P[] }) {
  const { add, box, heightAt, car, person, palm, tree, clear, line, outline } = kit, { turn, prism, dome, foot } = builder(kit), sea = line(SEAWARD), land = line(LANDWARD);
  venues(kit, VENUES); shades(kit, SHADES); park(car, PARKED);
  for (const [x, y, side, c] of TENTS) tent(kit, x, y, side, c);
  // Dip's fan of canvas
  for (let k = 0; k < 8; k++) {
    const a = -1.75 + k * 0.27, z = a + 0.25, b = heightAt(-1541, -916), at = (r: number, v: number): P => [-1545.4 + Math.cos(v) * r, -909.4 + Math.sin(v) * r];
    prism([at(7, a), at(18, a), at(18, z), at(7, z)], b + 3.6, b + 3.9, { roof: Roof.PLAIN, wc: 0xe6d8bb, rc: k & 1 ? 0xefe2c8 : 0xe3d3b3 }); turn(...at(17.4, a), [[b, 0.12], [b + 3.6, 0.12]], 0x7a5a42);
  }
  for (const [xa, ya, xb, yb] of HEDGES) for (let k = 0, l = Math.hypot(xb - xa, yb - ya); k <= l; k += 1.3) { const x = xa + ((xb - xa) * k) / l, y = ya + ((yb - ya) * k) / l; add({ k: "tree", x, y, b: heightAt(x, y), r: 0.95, h: 1.3, kind: "bush", seed: Math.round(k * 7 + xa) }); }
  for (const [x, y, r] of SINGLE) tree(x, y, r, "leaf", Math.round(x * 3 + y));
  for (const [x, y] of PALMS) palm(x, y, Math.round(x * 3 + y));
  // the terminus: a long white roof between the tracks, a kiosk at each end, and one of the white trams' neighbours
  { const u: P = [0.876, 0.482], b = heightAt(-1836, -990); box(-1836, -989.6, u, 66, 3.4, b + 3.4, b + 3.7, { wc: 0xe9e9e4, rc: 0xf8f7f3 }); for (let k = -31; k <= 31; k += 6.2) turn(-1836 + u[0] * k, -989.6 + u[1] * k, [[b, 0.16], [b + 3.4, 0.16]], 0xb9bec1); for (const [x, y] of [[-1872.9, -1006.6], [-1886.4, -1013.4]]) { const g = heightAt(x, y); box(x, y, u, 4.6, 3.6, g, g + 3.2, { wall: Wall.GLASS, wc: 0xf4f4f0, rc: 0xf4f0e6, floor: 3.2 }); } }
  // palms and low flowers between the boulevard's sides; cars along the houses
  walk(sea, 13.5, 4, (x, y, dx, dy, at) => {
    if (x < -1640 || x > -892 || BASINS.some(q => Math.hypot(q[0] - x, q[1] - y) < 17)) return;
    const px = x - dy * 6.5, py = y + dx * 6.5, s = Math.round(at) + 6400;
    if (hash(s, 621) < 0.62) palm(px, py, s); else tree(px, py, 1.9, "leaf", s);
    for (const k of [3, 5, 7.5, 9.5]) add({ k: "tree", x: px + dx * k, y: py + dy * k, b: heightAt(px, py), r: 0.7, h: 0.75, kind: "bush", seed: s + k });
  });
  walk(land, 5.4, 6, (x, y, dx, dy, at) => { const s = Math.round(at) + 6900; if (x > -1640 && x < -900 && hash(s, 622) < 0.66) car(x + dy * 5, y - dx * 5, [dx, dy], s); });
  walk(sea, 8, 3, (x, y, dx, dy, at) => { const s = Math.round(at) + 7400, o = 11.6 + hash(s, 623) * 5; if (x > -1650 && x < -1010 && hash(s, 624) < 0.7) person(x + dy * o, y - dx * o, 52000 + s); });
  // the glass dome in the corner of the fountain's square
  { const b = heightAt(-1255.7, -723.6); dome(-1255.7, -723.6, b, 3.8, 0x7fa6bd, Tex.LEAD); }
  // football: floodlights
  for (const [x, y] of [[-1033, -513], [-992, -486], [-968, -528], [-1009, -553]]) { const b = heightAt(x, y); turn(x, y, [[b, 0.24], [b + 13, 0.16]], 0xc9ced0); box(x, y, [0.86, 0.5], 2.4, 0.6, b + 12.6, b + 13.6, { wc: 0xe9ebea, rc: 0xf4f4f0 }); }

  // Yavuz Özcan Parkı: Sultan Keyhüsrev on his horse, the stage's shell
  statue(kit, -589.6, -188, 6.4, true);
  { const b = heightAt(-565.8, -197.9); prism(disc(-562, -196, 5.4, 18), b, b + 0.9, { wc: 0xd9d2c4, rc: 0xf0e6d2 }); for (let k = 0; k < 7; k++) { const a = -0.75 + k * 0.27; turn(-565.8 + Math.cos(a) * 10, -197.9 + Math.sin(a) * 10, [[b, 0.24], [b + 5, 0.24]], 0xe9e4da); box(-565.8 + Math.cos(a) * 8.4, -197.9 + Math.sin(a) * 8.4, [Math.cos(a), Math.sin(a)], 4.6, 2.2, b + 4.8, b + 5.1, { wc: 0xf6f3ea, rc: 0xfaf8f2 }); } }
  for (let r = 0; r < 7; r++) for (let k = 0; k < 30; k++) {   // benches and planted beds in arcs round the pool, aisles between them
    const a = -2.75 + k * 0.128, q = 9.8 + r * 2.2, x = -671 + Math.cos(a) * q, y = -239 + Math.sin(a) * q, b = heightAt(x, y);
    if (k % 6 === 5) continue;
    box(x, y, [-Math.sin(a), Math.cos(a)], q * 0.13, 1.05, b - 0.4, b + 0.5, { wc: 0xd9c4a4, rc: r % 2 ? 0x6a9a3c : 0xe9dcc4 });
    if (hash(r, k, 625) < 0.1) person(x, y, 57000 + r * 40 + k);
  }
  // Kadınyarı: the bridge's arch over the dark, rails along the wooden walk, ivy down the rock, the trickle's fall at its head
  {
    const u: P = [0.75, 0.66], n: P = [0.66, -0.75], top = heightAt(-527, -108), at = (a: number, o: number): P => [-526 + u[0] * a + n[0] * o, -103 + u[1] * a + n[1] * o];
    for (const [side, floor] of [[6.6, 7], [-15.8, 10]]) {
      const [x, y] = at(2.4, side); box(x, y, u, 23, 1.2, floor - 1, top + 0.9, { wall: Wall.STONE, wc: 0xc9b492, rc: 0xe6d8bb });
      if (side > 0) for (const [w, h] of [[11, 0.58], [9, 0.72], [5.6, 0.82]]) { const [px, py] = at(2.4, side + 0.66); box(px, py, u, w, 0.14, floor - 1, floor + (top - floor) * h, { wc: 0x2f3a34, rc: 0x2f3a34 }); }
    }
    for (const l of [WALKS.at(-1)![2]]) walk(l, 1.6, 0.4, (x, y, dx, dy) => { for (const o of [-2.1, 2.1]) { const px = x - dy * o, py = y + dx * o, b = Math.max(heightAt(x, y), heightAt(px, py)); box(px, py, [dx, dy], 1.62, 0.16, b + 0.2, b + 1.15, { wc: 0x9a4f32, rc: 0xb5623f }); } });
    const w = heightAt(-556, -42); add({ k: "fall", x: -554, y: -47, dx: 0.4, dy: -0.92, w: 2.6, t: w, out: 4, seed: 77 });
    for (let k = 0; k < 90; k++) {
      const c = CANYON[Math.floor(hash(k, 626) * 7)], a = hash(k, 627) * 6.283, r = c[2] * (0.55 + hash(k, 628) * 0.5), x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r;
      if (!BRIDGE(x, y) && clear(x, y, 0.6)) add({ k: "tree", x, y, b: heightAt(x, y) - 0.4, r: 1 + hash(k, 629) * 1.3, h: 2.1, kind: "bush", seed: 6600 + k });
    }
  }
  // the square: a canvas star north of the street, and people
  for (let k = 0; k < 4; k++) { const a = 0.5 + k * 1.571, x = -250 + Math.cos(a) * 5, y = 254 + Math.sin(a) * 5, b = heightAt(x, y); box(x, y, [Math.cos(a), Math.sin(a)], 9, 9, b + 3, b + 3.3, { roof: Roof.HIP, slope: 0.7, wc: 0xf6f5f1, rc: 0xfbfaf6 }); }
  for (let k = 0; k < 90; k++) { const t = hash(k, 631), o = (hash(k, 632) - 0.5) * 62, x = -290 + t * 74 + o * 0.6, y = 118 + t * 88 - o * 0.7; if (clear(x, y, 0.6) && !onIsland(x, y)) person(x, y, 56000 + k); }
  // the block on the edge between Kadınyarı and Varyant Sokak: hotels and bars built one against the other
  {
    const p = outline(BLOCK), u: P = [0.777, 0.629], n: P = [-0.629, 0.777], { low, mid: b } = foot(p), a = p.map(q => dot(q, u)), c = p.map(q => dot(q, n)), a0 = Math.min(...a), c0 = Math.min(...c), long = Math.max(...a) - a0, deep = Math.max(...c) - c0;
    [[4, 5, 6, 4], [3, 4, 3, 2]].forEach((row, j) => row.forEach((floors, i) => {
      const q = slice(slice(p, u, a0 + (long * i) / 4 - 0.01, a0 + (long * (i + 1)) / 4 + 0.01), n, c0 + (deep * (1 - j)) / 2 - 0.01, c0 + (deep * (2 - j)) / 2 + 0.01), s = i * 7 + j * 31 + 5, t = b + floors * 3.1;
      if (q.length < 3 || area(q) < 20) return;
      prism(q, low - 2, t, { wall: Wall.FLATS, wc: [0xf4efe6, 0xe9dcc8, 0xf0e6d4, 0xf8f6f1][(i + j) % 4], rc: [0xe9e4da, 0xd6ccc0, 0xe3ddd2, 0xcdbfb0][(i * 2 + j) % 4], floor: 3.1, seed: s, shop: j === 0 });
      const [x, y] = centroid(q); box(x, y, u, 4, 3.2, t, t + 2.6, { wc: 0xe9e2d4, rc: 0xd9d3ca }); for (let k = 0; k < 6; k++) { const px = x + u[0] * (k % 3 - 1) * 4.6 + n[0] * (k < 3 ? 4 : -4), py = y + u[1] * (k % 3 - 1) * 4.6 + n[1] * (k < 3 ? 4 : -4); if (inside(q, px, py)) box(px, py, u, 2.6, 2, t, t + (k & 1 ? 1.1 : 2.2), { roof: k & 1 ? Roof.PANEL : Roof.METAL, wc: 0xb9bec1, rc: k & 1 ? 0x27466b : 0xe3e6e6 }); }
    }));
  }
  // the lift down to the harbour: a glass deck, its shaft, and the stairs beside it
  {
    const b = heightAt(-323, 49.6), low = heightAt(-294, 17), u: P = [0.72, -0.69];
    prism(disc(-322.9, 49.6, 7.2, 26), b, b + 0.4, { wc: 0xd9cdb8, rc: 0xe9dfca }); for (let k = 0; k < 20; k++) { const a = k * 0.314; box(-322.9 + Math.cos(a) * 7, 49.6 + Math.sin(a) * 7, [-Math.sin(a), Math.cos(a)], 2.2, 0.14, b + 0.4, b + 1.4, { wc: 0x9fc0c6, rc: 0xe3eef0 }); }
    for (let k = 0; k < 9; k++) { const t = k / 8, x = -316 + u[0] * k * 2.9, y = 43 + u[1] * k * 2.9, z = b + 1.5 - (b - low) * t; box(x, y, u, 3, 5, Math.min(z - 1, heightAt(x, y) - 0.5), Math.max(z, heightAt(x, y) + 2.6), { wall: Wall.GLASS, wc: 0x9fb6bd, rc: k & 1 ? 0xcfdfe2 : 0xb9ced3, floor: 3 }); }
  }
}
