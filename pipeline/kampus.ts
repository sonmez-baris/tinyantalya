// Akdeniz Üniversitesi: its halls, gates, fence, courts and gardens. Outlines read off satellite images (local metres), names and
// gates off the university's own plan of 2026, fronts off photographs. What stands where OpenStreetMap has it right only gets its looks here.
import { builder, type Kit, long } from "./build.ts";
import type { P } from "./geo.ts";
import { area, centroid, disc, hash, inside, lengthOf, nearestEdge, near, noise, offset, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Known, Roof, type Tree, Wall } from "./shapes.ts";
import { metres } from "./storeys.ts";

/** The edge of the grounds. */
const RING: P[] = [[-6286, -1635], [-6282, -1647], [-6269, -1657], [-6005, -1842], [-5893, -1922], [-5855, -1949], [-5747, -2029], [-5682, -2097], [-5643, -2131], [-5588, -2166], [-5377, -2316], [-5373, -2318], [-5351, -2331], [-5314, -2357], [-5192, -2445], [-5176, -2456], [-5143, -2501], [-5124, -2524], [-5018, -2463], [-4968, -2420], [-4887, -2349], [-4859, -2325], [-4785, -2263], [-4700, -2196], [-4691, -2189], [-4681, -2182], [-4675, -2178], [-4606, -2133], [-4534, -2074], [-4464, -2008], [-4448, -1996], [-4434, -1988], [-4419, -1980], [-4245, -1901], [-4026, -1800], [-3992, -1785], [-3977, -1809], [-3891, -1760], [-3849, -1761], [-3763, -1767], [-3708, -1765], [-3561, -1758], [-3498, -1756], [-3430, -1753], [-3421, -1740], [-3401, -1715], [-3355, -1663], [-3353, -1644], [-3369, -1603], [-3480, -1269], [-3560, -1033], [-3680, -704], [-3753, -534], [-3762, -507], [-3851, -358], [-3910, -268], [-3974, -255], [-4046, -250], [-4130, -279], [-4203, -322], [-4592, -620], [-4640, -650], [-4690, -671], [-4838, -726], [-5187, -864], [-5487, -999], [-5565, -1051], [-5635, -1109], [-6063, -1479], [-6154, -1543], [-6251, -1608], [-6282, -1629], [-6286, -1635]];
export const onCampus = (x: number, y: number) => x > -6290 && x < -3350 && y > -2530 && y < -245 && inside(RING, x, y);

interface Hall { p: P[]; f: number; h: number; wc: number; rc: number; wall?: number; roof?: number; slope?: number }
/** Buildings the map lacks or has wrong. */
const HALLS: Hall[] = [
  { p: [[-4261, -569], [-4150, -508], [-4167, -485], [-4272, -549]], f: 4, h: 3.9, wc: 0xe6dcc8, rc: 0xcfc4b2 },   // hospital, H block: the north wing
  { p: [[-4281, -581], [-4261, -569], [-4272, -549], [-4292, -561]], f: 2, h: 4, wc: 0xe6dcc8, rc: 0x9a958e },   // its low west end
  { p: [[-4269, -601], [-4191, -552], [-4203, -537], [-4281, -581]], f: 2, h: 4.4, wc: 0xe6dcc8, rc: 0xd3c6ac, roof: Roof.VAULT, slope: 0.3 },   // the vaulted hall between the wings
  { p: [[-4251, -632], [-4222, -618], [-4241, -585], [-4269, -601]], f: 3, h: 3.9, wc: 0xe6dcc8, rc: 0x94645a },   // the south wing, part of it under a brown roof
  { p: [[-4222, -618], [-4169, -585], [-4189, -554], [-4241, -585]], f: 3, h: 3.9, wc: 0xe6dcc8, rc: 0xcfc4b2 },
  { p: [[-4150, -508], [-4124, -499], [-4141, -457], [-4167, -485]], f: 4, h: 3.9, wc: 0xe6dcc8, rc: 0xd3c9b8 },
  { p: [[-4148, -620], [-4103, -590], [-4138, -528], [-4189, -554]], f: 5, h: 3.9, wc: 0xf4f4f0, rc: 0xf1f1ec, roof: Roof.METAL },   // the white theatre block
  { p: [[-4112, -575], [-4094, -555], [-4115, -515], [-4138, -528]], f: 3, h: 3.9, wc: 0xf1ede4, rc: 0xe3ded2 },
  { p: [[-4094, -555], [-4042, -528], [-4072, -477], [-4120, -502]], f: 3, h: 3.9, wc: 0xe6dcc8, rc: 0xb0a798 },
  { p: [[-4143, -622], [-4153, -607], [-4169, -633]], f: 2, h: 4.5, wall: Wall.CURTAIN, wc: 0x8fb8c4, rc: 0xb9d3da },   // the glass porch
  { p: [[-4081, -607], [-4002, -560], [-4011, -545], [-4090, -593]], f: 10, h: 3.6, wall: Wall.BANDS, wc: 0xf4f2ec, rc: 0xd6cfc2 },   // the ten storeys of A block, two slabs in a V
  { p: [[-4046, -685], [-4024, -673], [-4053, -598], [-4081, -613]], f: 10, h: 3.6, wall: Wall.BANDS, wc: 0xf4f2ec, rc: 0xd6cfc2 },
  { p: [[-4398, -532], [-4389, -542], [-4377, -547], [-4363, -546], [-4351, -537], [-4341, -537], [-4336, -528], [-4317, -520], [-4308, -508], [-4294, -509], [-4295, -501], [-4288, -494], [-4298, -459], [-4322, -469], [-4360, -490], [-4386, -505], [-4396, -509], [-4400, -518]], f: 4, h: 3.8, wall: Wall.RIBBON, wc: 0xf0e8d8, rc: 0xe6dcc8 },   // dentistry
  { p: [[-4327, -589], [-4313, -581], [-4300, -604], [-4279, -580], [-4296, -551], [-4338, -572]], f: 3, h: 3.6, wc: 0xe6dcc8, rc: 0xcbc0ae },   // its neighbour
  { p: [[-4115, -683], [-4094, -680], [-4072, -652], [-4084, -633], [-4131, -656]], f: 2, h: 3.8, wc: 0xe6dcc8, rc: 0xb5a494 },
  { p: [[-4112, -732], [-4085, -711], [-4101, -686], [-4127, -704]], f: 2, h: 4, wc: 0xf4f4f0, rc: 0xefeee8 },   // plastic surgery
  { p: [[-4081, -713], [-4068, -705], [-4077, -693], [-4090, -702]], f: 1, h: 4, wc: 0xf4f4f0, rc: 0xf6f6f2, roof: Roof.METAL },
  { p: [[-4074, -756], [-3987, -705], [-4000, -685], [-4086, -735]], f: 6, h: 3.6, wc: 0xe6dcc8, rc: 0xd3c9b8 },   // emergency
  { p: [[-4067, -802], [-3997, -752], [-4015, -727], [-4091, -771]], f: 3, h: 3.8, wc: 0xe6dcc8, rc: 0xd9d0c0 },
  { p: [[-3817, -644], [-3790, -630], [-3801, -605], [-3829, -619]], f: 2, h: 4.2, wc: 0xb9c3cb, rc: 0xe9e9e4 },   // neurology, opened in 2026
  { p: [[-4378, -863], [-4340, -847], [-4395, -751], [-4432, -771]], f: 5, h: 3.8, wall: Wall.RIBBON, wc: 0xf1efe9, rc: 0xe3dccf },   // medicine, opened in December 2026
  { p: [[-4363, -877], [-4342, -875], [-4340, -847], [-4363, -867]], f: 2, h: 4, wc: 0xf1ede4, rc: 0xdcd5c8 },
  { p: [[-4573, -715], [-4548, -752], [-4539, -749], [-4562, -708]], f: 2, h: 3.6, wc: 0xe6dcc8, rc: 0xd9ccb4 },   // science
  { p: [[-4300, -977], [-4265, -957], [-4275, -943], [-4308, -963]], f: 9, h: 3.4, wall: Wall.RIBBON, wc: 0xe3e0c8, rc: 0xcfcabc },   // the rectorate: a tower of nine storeys behind a low block
  { p: [[-4270, -987], [-4231, -964], [-4242, -950], [-4282, -972]], f: 3, h: 3.4, wall: Wall.RIBBON, wc: 0xf4f4f2, rc: 0xe6e3da },
  { p: [[-4253, -994], [-4245, -988], [-4250, -975], [-4260, -981]], f: 1, h: 4, wc: 0xe9e6de, rc: 0xe3dfd4 },
  { p: [[-4303, -955], [-4275, -940], [-4290, -926], [-4310, -937]], f: 3, h: 3.4, wc: 0xf1ede4, rc: 0x8d9296 },
  { p: [[-4068, -936], [-4035, -915], [-4073, -860], [-4086, -865], [-4097, -873], [-4107, -885]], f: 2, h: 4, wc: 0xe3ded2, rc: 0xe6e0d4 },
  { p: [[-5292, -1101], [-5275, -1090], [-5293, -1063], [-5309, -1073]], f: 1, h: 4, wc: 0xd9d3c6, rc: 0x9a6e60, roof: Roof.METAL },
  { p: [[-5275, -1090], [-5250, -1077], [-5280, -1052], [-5293, -1063]], f: 1, h: 4, wc: 0xd9d3c6, rc: 0xb4b9b8, roof: Roof.METAL },
  { p: [[-4144, -1539], [-4064, -1496], [-4076, -1476], [-4153, -1523]], f: 5, h: 3.2, wc: 0xf0ece2, rc: 0xe9e6de, roof: Roof.HIP, slope: 0.12 },   // KYK dormitories
  { p: [[-4126, -1573], [-4045, -1528], [-4058, -1511], [-4133, -1557]], f: 5, h: 3.2, wc: 0xf0ece2, rc: 0xe9e6de, roof: Roof.HIP, slope: 0.12 },
  { p: [[-4169, -1579], [-4141, -1563], [-4162, -1523], [-4192, -1541]], f: 1, h: 10, wall: Wall.PLAIN, wc: 0xe9ebea, rc: 0xf1f1ec, roof: Roof.METAL },   // their sports hall
  { p: [[-4128, -1623], [-4119, -1616], [-4137, -1594], [-4146, -1601]], f: 1, h: 4, wc: 0xe9e6de, rc: 0xe9e6de, roof: Roof.METAL },
  { p: [[-3987, -1290], [-3951, -1274], [-3958, -1256], [-3996, -1276]], f: 5, h: 3.3, wc: 0xf4f2ec, rc: 0xf1f1ec, roof: Roof.METAL },   // the new dormitories north of them
  { p: [[-3949, -1274], [-3925, -1256], [-3934, -1240], [-3958, -1256]], f: 5, h: 3.3, wc: 0xf4f2ec, rc: 0xf1f1ec, roof: Roof.METAL },
  { p: [[-3926, -1285], [-3914, -1274], [-3925, -1256], [-3939, -1264]], f: 5, h: 3.3, wc: 0xf4f2ec, rc: 0xf1f1ec, roof: Roof.METAL },
  { p: [[-3924, -1313], [-3897, -1301], [-3910, -1275], [-3939, -1287]], f: 5, h: 3.3, wc: 0xf4f2ec, rc: 0xf1f1ec, roof: Roof.METAL },
  { p: [[-3962, -1334], [-3928, -1314], [-3940, -1290], [-3974, -1309]], f: 2, h: 4.4, wc: 0xe3e6e6, rc: 0xa9b2ba, roof: Roof.METAL },
  { p: [[-3960, -1245], [-3934, -1231], [-3939, -1222], [-3965, -1237]], f: 1, h: 4, wc: 0xe3e6e6, rc: 0xe6ecee, roof: Roof.METAL },
  { p: [[-3955, -1381], [-3917, -1360], [-3924, -1348], [-3962, -1369]], f: 5, h: 3.3, wc: 0xf4f2ec, rc: 0xf1f1ec, roof: Roof.METAL },
  { p: [[-3906, -1352], [-3868, -1331], [-3879, -1319], [-3917, -1337]], f: 5, h: 3.3, wc: 0xf4f2ec, rc: 0xf1f1ec, roof: Roof.METAL },
  { p: [[-3935, -1413], [-3859, -1366], [-3867, -1351], [-3944, -1394]], f: 5, h: 3.3, wc: 0xe9dfcc, rc: 0xd3c8ba },
  { p: [[-3915, -1442], [-3875, -1412], [-3885, -1399], [-3926, -1424]], f: 4, h: 3.3, wc: 0xe9dfcc, rc: 0x70757b },
  { p: [[-3869, -1409], [-3839, -1387], [-3844, -1367], [-3881, -1389]], f: 3, h: 3.3, wc: 0xe9dfcc, rc: 0x6c7177 },
  { p: [[-3899, -1477], [-3816, -1427], [-3822, -1412], [-3910, -1462]], f: 5, h: 3.3, wc: 0xe9dfcc, rc: 0xd3c8ba },
  { p: [[-5148, -1840], [-5070, -1798], [-5078, -1784], [-5148, -1818], [-5152, -1827]], f: 6, h: 3.4, wall: Wall.RIBBON, wc: 0xe9e0ce, rc: 0xb9aea0 },   // education
  { p: [[-5126, -1879], [-5054, -1843], [-5067, -1822], [-5132, -1859]], f: 6, h: 3.4, wall: Wall.RIBBON, wc: 0xe9e0ce, rc: 0xb9aea0 },
  { p: [[-5074, -1827], [-5061, -1820], [-5070, -1804], [-5084, -1811]], f: 3, h: 3.4, wc: 0xe9e0ce, rc: 0x8d9296 },
  { p: [[-5284, -1845], [-5269, -1834], [-5264, -1831], [-5273, -1819], [-5292, -1830]], f: 4, h: 3.5, wc: 0xeae2d2, rc: 0xcfc6b8, roof: Roof.PLAIN },   // foreign languages, round a court half under glass
  { p: [[-5260, -1849], [-5229, -1832], [-5214, -1805], [-5269, -1834]], f: 4, h: 3.5, wc: 0xeae2d2, rc: 0xcfc6b8, roof: Roof.PLAIN },
  { p: [[-5229, -1832], [-5213, -1859], [-5174, -1870], [-5214, -1805]], f: 4, h: 3.5, wc: 0xeae2d2, rc: 0xcfc6b8, roof: Roof.PLAIN },
  { p: [[-5213, -1859], [-5246, -1877], [-5247, -1909], [-5174, -1870]], f: 4, h: 3.5, wc: 0xeae2d2, rc: 0xcfc6b8, roof: Roof.PLAIN },
  { p: [[-5246, -1877], [-5260, -1849], [-5269, -1834], [-5247, -1909]], f: 4, h: 3.5, wc: 0xeae2d2, rc: 0xcfc6b8, roof: Roof.PLAIN },
  { p: [[-5246, -1877], [-5213, -1859], [-5223, -1849], [-5252, -1866]], f: 2, h: 3.5, wall: Wall.CURTAIN, wc: 0x9fc0c8, rc: 0xa9c4cc },
  { p: [[-5141, -2089], [-5027, -1995], [-5039, -1980], [-5153, -2074]], f: 5, h: 3.7, wc: 0xf6f5f0, rc: 0xe3ddd0, roof: Roof.PLAIN },   // letters: white, round two courts
  { p: [[-5166, -2059], [-5052, -1965], [-5061, -1953], [-5175, -2047]], f: 5, h: 3.7, wc: 0xf6f5f0, rc: 0xe3ddd0, roof: Roof.PLAIN },
  { p: [[-5153, -2074], [-5132, -2057], [-5145, -2042], [-5166, -2059]], f: 5, h: 3.7, wc: 0xf6f5f0, rc: 0xe3ddd0, roof: Roof.PLAIN },
  { p: [[-5107, -2037], [-5088, -2021], [-5101, -2005], [-5120, -2021]], f: 5, h: 3.7, wc: 0xf6f5f0, rc: 0xe3ddd0, roof: Roof.PLAIN },
  { p: [[-5067, -2004], [-5039, -1980], [-5052, -1965], [-5080, -1988]], f: 5, h: 3.7, wc: 0xf6f5f0, rc: 0xe3ddd0, roof: Roof.PLAIN },
  { p: [[-4392, -1160], [-4357, -1140], [-4361, -1134], [-4356, -1131], [-4359, -1126], [-4354, -1123], [-4372, -1092], [-4383, -1098], [-4389, -1088], [-4427, -1110], [-4421, -1120], [-4426, -1123], [-4408, -1154]], f: 2, h: 4.4, wall: Wall.RIBBON, wc: 0xdcd2c0, rc: 0x787c80 },   // the central cafeteria
  { p: [[-5171, -1176], [-5142, -1178], [-5141, -1155], [-5117, -1156], [-5116, -1137], [-5146, -1136], [-5145, -1110], [-5162, -1109], [-5163, -1132], [-5172, -1132], [-5171, -1123], [-5190, -1122], [-5191, -1140], [-5203, -1144], [-5203, -1162], [-5188, -1162], [-5189, -1169], [-5208, -1168], [-5209, -1186], [-5198, -1187], [-5198, -1203], [-5172, -1204]], f: 2, h: 3.7, wc: 0xe6d9c2, rc: 0x8f766a },   // fisheries
  { p: [[-4016, -302], [-3991, -331], [-3969, -296], [-3996, -277]], f: 1, h: 9, wall: Wall.PLAIN, wc: 0xe9ebea, rc: 0xf1f1ec, roof: Roof.METAL },   // the heating plant
];
/** Kiosks, sheds and annexes: middle, angle in degrees, length, width, height. */
const SHEDS: [number, number, number, number, number, number][] = [[-3988, -1587, 6, 40.2, 17.2, 4.9], [-4767, -749, -27, 41.1, 15.8, 6.5], [-3978, -1504, 29, 62.1, 9.2, 5.4], [-4951, -1330, 24, 46.1, 9.5, 3.8], [-3866, -1698, 29, 64, 6.2, 3], [-4924, -1384, 44, 37.5, 10.2, 4.1], [-5216, -1907, 24, 65.8, 5.5, 5.3], [-3989, -868, 72, 25.3, 14.1, 4.4], [-5599, -1639, 18, 35.7, 8.9, 2], [-4861, -1111, 30, 69.5, 4.5, 3.3], [-4398, -673, -68, 48.5, 6.2, 2.9], [-4770, -901, -33, 29.7, 9.2, 6.7], [-4123, -773, 31, 17.7, 14.8, 3], [-5520, -1665, -80, 33.5, 7.6, 2.8], [-4267, -1265, -85, 24.1, 10.5, 3.9], [-5372, -1050, 77, 22.6, 10.9, 2.7], [-5249, -2012, -74, 32.3, 7.3, 0.1], [-4106, -1322, 55, 24.4, 9.5, 4.3], [-4445, -533, 42, 28.3, 7.3, 0.6], [-5574, -1721, -20, 20.2, 10, 2.8], [-4732, -721, 20, 37.3, 5.4, 2.5], [-4982, -2254, -31, 21.1, 8.7, 0.8], [-4039, -1322, -30, 19.7, 9, 3.7], [-4429, -742, 74, 18.7, 9.4, 6.7], [-3809, -1510, 90, 19, 8.2, 0.5], [-4279, -900, 18, 25.3, 5.6, 6.7], [-5273, -1183, -73, 24, 5.8, 3.4], [-4216, -400, 33, 17.1, 8.1, 5.1], [-5258, -2059, 51, 19.2, 7.1, 1.8], [-3961, -588, -87, 22, 5.5, 3.7], [-4985, -912, 27, 14.3, 8.1, 7.6], [-5227, -2110, 32, 22.5, 5.1, 1.4], [-4139, -1458, -41, 18.4, 6.1, 4.5], [-5202, -1665, 49, 21.3, 5.2, 6.3], [-3930, -830, 20, 23.4, 4.7, 2.5], [-3959, -627, -27, 13.4, 8.1, 3.8], [-5449, -2158, -8, 15.1, 7.1, 1.7], [-4989, -2178, 11, 15.3, 6.9, 2.8], [-5986, -1481, -83, 17.1, 5.8, 6.1], [-3989, -848, -17, 13.6, 7.1, 2.7], [-5511, -1121, 45, 18.4, 4.9, 2.5], [-4810, -754, -86, 15, 6, 3.1], [-3999, -600, 63, 13.4, 6.6, 5], [-3714, -1190, 72, 12.6, 6.9, 3], [-4739, -943, 76, 12.4, 7, 6.6], [-5397, -997, -68, 16.2, 4.9, 2.2], [-5556, -1625, -14, 12.4, 6.2, 1.5], [-4810, -1299, -75, 15.5, 4.6, 3.1], [-3973, -1588, -24, 12.1, 5.7, 3.2], [-5523, -1104, 43, 17.7, 3.8, 4], [-5420, -1025, 70, 11.7, 5.4, 3.6], [-5547, -1614, -27, 11.2, 5.6, 2.5], [-3969, -1637, -42, 13.5, 4.5, 2.5], [-5421, -1060, 13, 13.3, 4.5, 1.9], [-5191, -1330, -5, 11, 5.3, 2.5], [-4657, -1192, 15, 15.5, 3.7, 5.1], [-4518, -742, 5, 12, 4.8, 4.8], [-4957, -1308, 38, 22.8, 2.5, 2.4], [-5840, -1677, -11, 10.2, 5.6, 0.7], [-4177, -1120, -81, 12.2, 4.7, 0.6], [-3907, -1724, 68, 10.8, 5.2, 2.7], [-4434, -779, -10, 11.2, 5, 5.3], [-4466, -1985, 79, 10.2, 5.2, 1.5], [-5197, -1312, -11, 10.2, 5.2, 2.5], [-5406, -985, 66, 9.8, 5.4, 2.3], [-4045, -1311, 68, 10.8, 4.9, 2.3], [-4716, -946, -84, 10, 5.1, 7.2], [-4496, -725, 5, 12, 4.2, 4.2], [-4513, -746, 13, 13.3, 3.7, 3.3], [-4766, -726, 32, 9.4, 5.3, 4.2], [-4651, -750, -45, 11.3, 4.3, 4.2], [-5848, -1667, -17, 10.4, 4.4, 1.6], [-4167, -1442, -90, 10, 4.5, 3.8], [-5470, -1697, 84, 10, 4.4, 3.3], [-4452, -1980, 41, 10.6, 4.1, 1.9], [-4568, -769, -24, 9.8, 4.5, 8], [-4791, -889, -11, 10.2, 4.3, 6.6], [-5924, -1498, -18, 9.5, 4.5, 1.9], [-3950, -622, -90, 9, 4.6, 4], [-5935, -1715, 84, 9.1, 4.4, 0.8], [-5467, -1091, 0, 10, 4, 1.2], [-5009, -1281, -67, 7.6, 5.1, 1.1], [-5459, -1087, 61, 10.3, 3.8, 2.1], [-3943, -820, 49, 10.6, 3.7, 3.3], [-4545, -668, 72, 9.5, 4.1, 3], [-4487, -1454, 6, 9.1, 4.2, 3.3], [-4328, -923, 17, 10.4, 3.4, 4.3], [-5497, -2231, 6, 9.1, 3.8, 0.5], [-5453, -1722, 63, 8.9, 3.8, 2.8], [-5904, -1536, -37, 10, 3.4, 2.7], [-4906, -1389, 83, 8.1, 4.2, 3.3], [-5812, -1722, -84, 9.1, 3.8, 0.6], [-4914, -957, 0, 9, 3.8, 3], [-5376, -1024, 63, 8.9, 3.7, 1.7], [-5457, -1687, 14, 8.2, 3.9, 3.1], [-4713, -1456, -8, 7.1, 4.4, 2], [-4060, -481, -84, 9.1, 3.3, 3.2], [-4459, -907, 76, 8.2, 3.6, 1], [-5459, -1692, -23, 7.6, 3.8, 3.9], [-5282, -2008, -36, 8.6, 3.4, 0.2], [-5969, -1654, 0, 8, 3.5, 0.8], [-5392, -964, 74, 7.3, 3.7, 1.1], [-5575, -1630, 63, 6.7, 3.7, 2], [-5346, -1182, 0, 7, 3.6, 1.4], [-4671, -2168, 21, 8.5, 2.8, 0.5], [-4612, -1146, 69, 8.5, 2.7, 3.6], [-5204, -1303, -83, 8.1, 2.9, 3.4], [-5849, -1584, 0, 7, 3.1, 4], [-5073, -2131, 45, 7.1, 3, 3.4], [-5495, -1111, 72, 6.3, 3.2, 1.5], [-5239, -2080, -74, 7.3, 2.7, 0.4], [-5356, -1189, 8, 7.1, 2.8, 1.4], [-5317, -2066, 0, 7, 2.9, 1.1], [-5035, -947, -90, 7, 2.9, 4.4], [-4700, -1417, 0, 6, 3.3, 2.9], [-5801, -1806, 81, 6.1, 3.1, 0.8], [-5079, -1608, 56, 7.2, 2.6, 1.9], [-4756, -977, 9, 6.1, 3.1, 6.1], [-5950, -1433, -90, 8, 2.3, 4.9], [-3937, -813, 59, 5.8, 2.7, 4.1], [-5012, -1275, 79, 5.1, 2.9, 0.5]];
/** The new hospital of 900 beds, a concrete frame in 2026: blocks as middle, length, width and floors poured, square to its grid. */
const SITE: P[] = [[-3990, -440], [-3885, -362], [-3850, -392], [-3812, -440], [-3768, -520], [-3835, -572], [-3862, -600], [-3915, -590], [-3950, -552], [-3990, -470]];
const FRAMES: [number, number, number, number, number, number][] = [[-3916, -433, 118, 51, 5, 0x6b655e], [-3926, -483, 30, 33, 4, 0xd3cec2], [-3903, -524, 50, 47, 3, 0x6f6a63], [-3846, -527, 50, 24, 4, 0xd9d4c8], [-3868, -470, 62, 66, 1, 0xc6bca9], [-3885, -555, 36, 20, 1, 0xb9b2a4]];
/** Architecture's own building, a frame as well. */
const UNFINISHED = 1148058460;

// Olbia: Cengiz Bektaş's market street of 1999, tiled roofs on stone walls along a channel, with a theatre at its end
const TILED: P[][] = [[[-4149.6, -1108.7], [-4130.2, -1110.6], [-4117.2, -1114.3], [-4110.7, -1119.8], [-4106.1, -1117], [-4109.8, -1110.6], [-4118.1, -1104.1], [-4127.4, -1105.9], [-4140.4, -1105], [-4150.6, -1101.9]], [[-4152.4, -1124.4], [-4142.2, -1126.3], [-4126.5, -1132.8], [-4106.1, -1144.8], [-4103.3, -1137.4], [-4120.9, -1130], [-4139.4, -1119.8], [-4152.4, -1118]], [[-4105.2, -1122.6], [-4090.4, -1127.2], [-4074.6, -1132.8], [-4070.9, -1125.4], [-4088.5, -1119.8], [-4104.3, -1115.2]], [[-4102.4, -1141.1], [-4089.4, -1144.8], [-4086.7, -1137.4], [-4101.5, -1132.8]], [[-4086.7, -1148.5], [-4066.3, -1155], [-4049.6, -1158.7], [-4046.9, -1152.2], [-4058.9, -1147.6], [-4085.7, -1141.1]], [[-4069.1, -1123.5], [-4060.7, -1128.5], [-4057, -1121.7], [-4051.5, -1115.2], [-4041.9, -1109.6], [-4042.2, -1096.7], [-4055.2, -1098.5], [-4066.3, -1105.9], [-4071.9, -1115.2]], [[-4036.7, -1109.6], [-4027.4, -1119.8], [-4025.6, -1131.9], [-4009.8, -1132.8], [-4010.7, -1118.9], [-4018.1, -1107.8], [-4027.4, -1100.4], [-4036.7, -1100.4]], [[-4013, -1146.7], [-3987.6, -1148.9], [-3987.6, -1142], [-4012.6, -1138.3]], [[-4033.9, -1172.6], [-4029.3, -1188.3], [-4014.4, -1192], [-4014.4, -1183.7], [-4023.7, -1172.6], [-4030.2, -1158.7], [-4035.7, -1155.9]]];
const AWNINGS: P[][] = [[[-4015.4, -1151.3], [-3984.8, -1154.1], [-3983.9, -1149.4], [-4015.4, -1147]], [[-4014.8, -1157.4], [-3996.9, -1159.6], [-3995.9, -1155], [-4014.4, -1153.1]], [[-4120.4, -1128.5], [-4104.3, -1134.6], [-4103.3, -1130], [-4120, -1124.4]], [[-4020.9, -1176.3], [-4012.6, -1182.8], [-4010.7, -1178.1], [-4021.9, -1168.9]], [[-3994.1, -1179.1], [-3986.7, -1165.2], [-3992.2, -1161.5], [-4001.5, -1172.6]], [[-4033, -1182.8], [-4029.3, -1183.7], [-4033.9, -1172.6], [-4037.6, -1172.6]]];
const DARK: P[] = [[-4049.6, -1142], [-4046.3, -1133.7], [-4049.6, -1126.3], [-4055.2, -1127.2], [-4058, -1137.4]];
const CHANNEL: P[] = [[-4170, -1107], [-4153, -1112], [-4135, -1115], [-4118, -1122], [-4101, -1134], [-4083, -1137], [-4061, -1143], [-4040, -1149], [-4018, -1153]];
const STAGE: P = [-3960.4, -1116.7], OLBIA: P[] = [[-4156, -1098], [-4070, -1090], [-3990, -1078], [-3930, -1110], [-3940, -1150], [-3990, -1192], [-4040, -1196], [-4110, -1160], [-4158, -1128]];

const ROUND: P = [-4123.7, -973.3], TENT: P = [-4597.5, -1109];   // the round square between library and rectorate; the students' white tent
const LOTS: P[][] = [[[-4322, -685], [-4257, -652], [-4355, -618]], [[-4177, -637], [-4167, -614], [-4188, -590], [-4232, -621]], [[-4272, -499], [-4249, -494], [-4284, -440], [-4298, -449]], [[-4010, -1641], [-3989, -1634], [-4028, -1544], [-4053, -1555]], [[-4979, -1821], [-4938, -1809], [-4950, -1744], [-5003, -1756]]];
const SQUARES: P[][] = [[[-4969, -2030], [-4930, -2036], [-4919, -2010], [-4921, -1984], [-4936, -1979], [-4945, -1991], [-4960, -1999]], [[-5216, -1734], [-5187, -1716], [-5111, -1672], [-5116, -1659], [-5194, -1704], [-5226, -1718]]];
const SAND: P[] = [[-4814, -1470], [-4777, -1449], [-4799, -1410], [-4837, -1432]], RED: P[] = [[-4400, -704], [-4392, -700], [-4412, -668], [-4425, -672]], LANES: P[] = [[-4453, -577], [-4440, -600], [-4409, -580], [-4420, -557], [-4441, -522], [-4466, -534]];
/** Curved walks the map lacks. */
const WALKS: P[][] = [[[-5207, -1507], [-5213, -1531], [-5207, -1554], [-5185, -1567], [-5180, -1581], [-5171, -1591]], [[-5176, -1516], [-5188, -1534], [-5178, -1561], [-5182, -1588]], [[-5185, -1588], [-5169, -1577], [-5150, -1573]], [[-5167, -1611], [-5150, -1634], [-5112, -1656]], [[-5150, -1634], [-5155, -1670]], [[-4923, -2010], [-4904, -1991], [-4936, -1979]], [[-4921, -2028], [-4897, -2037], [-4852, -2049]], [[-4915, -2018], [-4886, -2002]]];
const CIRCLE: P = [-5168, -1600], GARDEN: P = [-5250, -2087];
/** The ready-mixed concrete plant west of the language school. */
const PLANT: P[] = [[-5452, -1770], [-5455, -1850], [-5400, -1890], [-5345, -1915], [-5312, -1893], [-5340, -1830], [-5385, -1765]];
/** The middle of the grounds: a park with lawns between its trees; the woods in it stay dense. */
const PARK: P[] = [[-5330, -1000], [-5420, -1560], [-5080, -1760], [-4330, -1380], [-4010, -1130], [-4020, -860], [-4330, -640], [-4480, -590]], THICKETS: [number, number, number][] = [[-5090, -1290, 95], [-4560, -810, 75], [-5050, -1450, 90], [-4700, -1290, 60]];
// the botanical garden: conifers in rows, a nursery, dry ground with a chain of ponds, a hedge maze
const ROWS: P[] = [[-3579, -1321], [-3625, -1356], [-3617, -1405], [-3637, -1414], [-3629, -1433], [-3675, -1417], [-3700, -1455], [-3690, -1488], [-3700, -1513], [-3670, -1553], [-3657, -1615], [-3575, -1632], [-3558, -1622], [-3600, -1532], [-3583, -1504], [-3538, -1493], [-3540, -1457], [-3502, -1440], [-3494, -1382], [-3519, -1343]];
const NURSERY: P[] = [[-3701, -1342], [-3676, -1415], [-3629, -1433], [-3637, -1414], [-3617, -1405], [-3625, -1356], [-3673, -1335]];
const DRY: P[] = [[-3494, -1382], [-3502, -1440], [-3540, -1457], [-3538, -1493], [-3583, -1504], [-3600, -1532], [-3558, -1622], [-3494, -1618], [-3479, -1663], [-3444, -1690], [-3412, -1676], [-3419, -1605], [-3456, -1403]];
const PONDS: P[] = [[-3467, -1480], [-3460, -1497], [-3451, -1507], [-3454, -1530], [-3450, -1547]];
const MAZE: P = [-3470.4, -1635.4];
const MOUND: P = [-3775, -578];

/** Ways of OpenStreetMap drawn here instead, in parts or where they stand now. */
export const REPLACED_CAMPUS = [543976474, 543977437, 757696944, 748815730, UNFINISHED, 432403610, 432403611, 846418472];
const CLEARED: P[][] = [...HALLS.map(h => offset(h.p, 2.5)), offset(SITE, 4), OLBIA, SAND, disc(...TENT, 19, 16), [[-4035, -1262], [-3931, -1216], [-3889, -1269], [-3814, -1426], [-3899, -1484], [-3967, -1380]], disc(-5083, -2292, 17)];
/** Is this a footprint of something drawn here? */
export const clearedCampus = (x: number, y: number) => onCampus(x, y) && CLEARED.some(p => inside(p, x, y));

const CREAM = 0xeee6d6, WHITE = 0xf4f2ec, BRICK = 0xb4623f;
const look = (floors: number, wc: number, rc: number, o: Partial<Known> = {}): Known => ({ floors, wc, rc, wall: Wall.SCHOOL, roof: Roof.FLAT, floor: 3.6, ...o });
const brown = look(3, 0xe9dcc6, 0x9a5b52, { roof: Roof.HIP, slope: 0.16 }), dorm = look(6, CREAM, 0xcfc4b6, { floor: 3.1 }), tower = look(12, WHITE, 0xa87868, { floor: 3.05 }), long5 = look(5, 0xf0ece2, 0xe9e6de, { floor: 3.2, roof: Roof.HIP, slope: 0.12 }), arena = (h: number, rc: number) => look(1, 0xe9ebea, rc, { floor: h, wall: Wall.PLAIN, roof: Roof.METAL });
const LOOKS: Record<number, Known> = {
  321804044: look(3, 0xe6e1d6, 0xddd6c8, { floor: 3.3, wall: Wall.DECKS }),                               // the hospital's car park
  543976934: look(5, 0xe0d6c2, 0xbdb1a1), 431526018: look(2, 0xe0d6c2, 0xd9d0c0, { floor: 4.2 }), 543980471: look(3, 0xeceae4, 0xc3c9cc, { roof: Roof.METAL }), 543980160: look(3, WHITE, 0xe3ddd0), 543979463: look(1, CREAM, 0x7f746c, { floor: 4 }),
  431526061: brown, 431526064: brown, 431526063: look(3, 0xe9dcc6, 0xb9ab98), 544101850: brown, 932030: brown, 431526062: look(4, CREAM, 0xdfe0da),
  431525975: look(3, CREAM, 0xe3d9c6), 686158652: look(4, WHITE, 0x787d81), 686158288: look(3, WHITE, 0xe0d8c8), 869138702: look(2, 0xe9e2d2, 0x74797d, { floor: 5 }), 748815725: look(3, CREAM, 0x7c8084), 872720632: look(1, CREAM, 0x7c8084),
  748815726: look(5, 0xe9e0ce, 0xd9cfbe, { wall: Wall.RIBBON }), 276138735: look(3, 0xe9dfcc, 0xddd3c2), 228251143: look(4, WHITE, 0xe3ddd2), 543980841: look(4, 0xe6dac2, 0xd9cdb8, { wall: Wall.RIBBON }), 748818214: look(2, CREAM, 0x6f7478),
  1148056554: look(2, 0xe9dcc6, 0xb5654c, { roof: Roof.METAL }), 1148056555: look(3, CREAM, 0xddd5c6), 1148056553: look(3, CREAM, 0xe0d7c7),
  975649274: look(4, 0xf4f1ea, 0x978a82, { wall: Wall.BRICK, wc: 0xc56a50 }), 1432330294: look(1, WHITE, 0xdfe3e4, { roof: Roof.METAL }), 1432330295: look(1, WHITE, 0xdfe3e4, { roof: Roof.METAL }),
  431240548: look(4, 0xdfe6ec, 0x7a7e82), 431240549: look(4, 0xdfe6ec, 0xe6e0d4), 431245385: look(4, 0xdfe6ec, 0x8f867d),
  405970561: look(2, 0xe6dac2, 0xb3a798, { floor: 4.4, roof: Roof.METAL }), 403185364: look(2, WHITE, 0xeeeae0), 402958403: look(3, CREAM, 0xc9b9a6), 1159176165: look(2, CREAM, 0xcfc0a9), 748806764: look(2, CREAM, 0x7f7974), 493712813: look(2, 0xe6d6bd, 0x84766e), 493716574: look(3, WHITE, 0xe3dacb), 931371: look(3, WHITE, 0xe0d8ca), 931372: look(3, WHITE, 0xe0d8ca),
  350787167: look(3, WHITE, 0xe9e4d9), 350787172: look(3, WHITE, 0xe9e4d9), 350787175: look(3, WHITE, 0xe9e4d9), 350787207: look(3, WHITE, 0xe0d6c6), 872720633: look(3, WHITE, 0xe3dacb),
  431526065: look(3, 0xf0e6d2, 0xe6ddcc), 748815728: look(3, 0xe9e4d9, 0x9aa1a4, { wall: Wall.RIBBON }), 719567578: look(4, 0xeee6d4, 0x92989b, { roof: Roof.METAL }), 1550598368: look(4, 0x4c545b, 0x8b9195, { wall: Wall.GLASS }),
  ...Object.fromEntries([431525968, 431525969, 431525992, 431526027, 431526030].map(id => [id, look(5, 0xf0e6d4, 0xcfc5b5, { wall: Wall.RIBBON, floor: 3.4 })])), 431526026: look(3, 0xf0e6d4, 0xc9bfb0),
  431236619: look(3, BRICK, 0xaaa49b), 431236610: look(2, 0xe3dccf, 0xece8de, { roof: Roof.METAL }), 431236613: look(2, BRICK, 0xb3ada3), 431236616: look(2, BRICK, 0xb3ada3),   // law: brick wings in a half ring
  748810827: tower, 748810828: tower, 748810829: tower, 748810830: tower, 425188381: look(4, CREAM, 0xe0d8ca), 432403602: look(5, CREAM, 0x9a6a60),
  894730509: dorm, 894730510: dorm, 894730511: dorm, 894730512: dorm, 997760010: dorm, 997760011: dorm,
  1148056458: long5, 1148058458: long5, 1148056559: long5, 1148056560: long5, 1148056561: long5, 1148056562: long5, 1148056563: look(3, WHITE, 0xe6e2d9, { roof: Roof.METAL }), 432403636: look(3, WHITE, 0xe6e2d9, { roof: Roof.METAL }),
  1458168227: arena(12, 0xeeece5), 1148056557: arena(11, 0xc3c7c8), 431240539: arena(10, 0xe3e6e6), 431240535: arena(8, 0x8fa3b4), 431240543: arena(7, 0xe9e6de), 894730508: arena(11, 0xbcc3c6),
  431240544: look(3, 0xd9d5cb, 0xb4babc, { wall: Wall.RIBBON, roof: Roof.METAL }),                          // the stand round the track
};
/** How a building on the grounds looks when its shape is just its outline. */
export function knownCampus(id: number, c: P, a: number, kind = ""): Known | undefined {
  if (!onCampus(...c) || kind === "greenhouse" || kind === "mosque") return;
  if (LOOKS[id]) return LOOKS[id];
  const v = hash(id % 1000003, 910), h = metres[id] ?? 4, shed = a < 260 && h < 6;
  return look(a < 60 ? 1 : Math.min(6, Math.max(1, Math.round(h / 3.6))), pick([CREAM, WHITE, 0xe9dcc6, 0xe3e0d8], v), pick(shed ? [0xb9c6cc, 0xe6ecee, 0xb5654c, 0xd9d3c6] : [0xe0d8ca, 0xd3c8b8, 0xc9c1b4], v * 7 % 1), { roof: shed ? Roof.METAL : Roof.FLAT, wall: a < 40 ? Wall.PLAIN : Wall.SCHOOL, floor: a < 60 ? 2.8 : 3.6 });
}

const soft = new Set<number>([C.PLOT, C.COURT, C.FIELD]), green = new Set<number>([C.GRASS, C.WOODS, C.LAWN]);
/** Lawns, squares, courts and car parks. `halls` are the outlines of the buildings the map has. */
export function campusGround(paint: Kit["paint"], halls: P[][]) {
  const town = RING.map(([x, y]): P => [Math.max(x, -5420), y]);   // west of that the farm keeps its fields
  paint(town, C.GRASS, o => soft.has(o));
  for (let x = -5418; x < -4008; x += 3) for (let y = -1758; y < -588; y += 3) if (inside(PARK, x, y) && noise(x / 27, y / 27, 917) > 0.36 && !THICKETS.some(t => Math.hypot(x - t[0], y - t[1]) < t[2])) paint([[x - 1.5, y - 1.5], [x + 1.5, y - 1.5], [x + 1.5, y + 1.5], [x - 1.5, y + 1.5]], C.LAWN, o => green.has(o));
  const all = [...halls.filter(p => inside(town, ...p[0]) && area(p) > 60), ...HALLS.map(h => h.p)];
  for (const p of all) for (const q of thick([...p, p[0]], 20)) paint(q, C.LAWN, o => green.has(o));
  for (const p of all) for (const q of thick([...p, p[0]], 6.4)) paint(q, C.PAVE, o => green.has(o));
  paint(offset(SITE, 3), C.SOIL); paint(disc(...MOUND, 27, 20), C.SOIL, o => o !== C.ASPHALT && o !== C.LINE);
  for (const p of LOTS) paint(p, C.PARKING, o => o !== C.ASPHALT && o !== C.LINE);
  for (const p of SQUARES) paint(p, C.PAVE);
  for (const l of WALKS) for (const q of thick(l, 3)) paint(q, C.PATH, o => green.has(o));
  paint(disc(...CIRCLE, 11, 28), C.PLAZA); paint(disc(...CIRCLE, 6.4, 24), C.LAWN); paint(disc(...GARDEN, 21, 32), C.PLAZA); for (let k = 0; k < 4; k++) paint(disc(GARDEN[0] + Math.cos(k * 1.571 + 0.6) * 11, GARDEN[1] + Math.sin(k * 1.571 + 0.6) * 11, 6, 16), C.LAWN);
  paint(PLANT, C.DUNE, o => o !== C.ASPHALT && o !== C.LINE && o !== C.SIDEWALK); paint(disc(-5083, -2292, 15, 20), C.PLAZA, o => o === C.LAWN || o === C.PAVE);
  for (const q of thick([[-4915, -2130], [-4935, -2160], [-4990, -2160], [-5010, -2130]], 16)) paint(q, C.SOIL, o => green.has(o));
  paint(SAND, C.SAND); paint(RED, C.CLAY); paint(LANES, C.ASPHALT);
  { const n = long(SAND), m: P = [-n[1], n[0]], [x, y] = centroid(SAND); for (const e of [-11, 11]) { const q = [[-8, -4], [8, -4], [8, 4], [-8, 4]].map(([a, c]): P => [x + n[0] * e + m[0] * a - n[0] * c, y + n[1] * e + m[1] * a - n[1] * c]); for (const s of thick([...q, q[0]], 0.3, false)) paint(s, C.LINE); } }
  // the round square, spokes of pale stone from a disc in its middle
  paint(disc(...ROUND, 31.5, 48), C.RIM); paint(disc(...ROUND, 29.6, 48), C.PLAZA);
  for (let k = 0; k < 16; k++) { const a = k * 0.3927; for (const q of thick([[ROUND[0] + Math.cos(a) * 5, ROUND[1] + Math.sin(a) * 5], [ROUND[0] + Math.cos(a) * 29, ROUND[1] + Math.sin(a) * 29]], 0.6, false)) paint(q, C.RIM); }
  paint(disc(...ROUND, 5, 24), C.RIM); paint(disc(...ROUND, 4, 24), C.MARBLE); paint(disc(-4139, -948, 5, 20), C.MARBLE);
  // Olbia's paved street and its channel, the theatre's floor
  paint(OLBIA, C.PAVE, o => green.has(o) || o === C.PATH);
  for (const p of [disc(-4058, -1099, 15, 16), disc(-4040, -1131, 10, 14), disc(-4125, -1147, 13, 14), disc(-4005, -1188, 13, 14)]) paint(p, C.LAWN, o => o === C.PAVE);
  for (const q of thick(CHANNEL, 3.6)) paint(q, C.RIM); for (const q of thick(CHANNEL, 2.4)) paint(q, C.WATER);
  { const q: P[] = [STAGE]; for (let a = 1.75; a <= 4.42; a += 0.1) q.push([STAGE[0] + Math.cos(a) * 37, STAGE[1] + Math.sin(a) * 37]); paint(q, C.CONCRETE); } paint(disc(...STAGE, 6.6, 28), C.CONCRETE); paint(disc(-4007, -1166.7, 8.2, 28), C.RIM); paint(disc(-4007, -1166.7, 7, 28), C.SLABS);
  paint(ROWS, C.ORCHARD, o => green.has(o) || soft.has(o)); paint(NURSERY, C.SOIL, o => green.has(o) || soft.has(o)); paint(DRY, C.DUNE, o => green.has(o) || soft.has(o));
  for (const q of thick(PONDS, 7)) paint(q, C.POND); paint(disc(-3446, -1551, 12, 20), C.POND); paint(disc(-3446, -1551, 4, 14), C.LAWN);
  { const u: P = [0.98, -0.2], at = frame(MAZE, u); paint([at(-20, -20), at(20, -20), at(20, 20), at(-20, 20)], C.PATH); }
  // the east gate's long basin between the two carriageways
  for (const q of thick([[-3638, -1027], [-3612, -1013.4]], 5.4, false)) paint(q, C.PAVE); for (const q of thick([[-3636.6, -1026.3], [-3613.4, -1014.1]], 2.8, false)) paint(q, C.WATER);
}

interface Hands extends Kit {
  clear(x: number, y: number, r: number): boolean; inView(p: P[], m?: number): boolean; classAt(x: number, y: number): number;
  car(x: number, y: number, u: P, seed: number): void; tree(x: number, y: number, r: number, kind: Tree["kind"], seed: number): void; person(x: number, y: number, k: number): void;
  outline(id: number): P[]; roads: { p: P[]; width: number; rank: number }[]; paths: P[][]; stops: P[];
}
const NAVY = 0x24356e, STONE = 0xe0cfae, PALE = 0xeadcc0, DARKER = 0x2b3036;
const frame = (o: P, u: P) => (a: number, c = 0): P => [o[0] + u[0] * a - u[1] * c, o[1] + u[1] * a + u[0] * c];

/** Chillers, vents and roof lights on a flat roof. */
export function rooftop({ box }: Pick<Kit, "box">, p: P[], t: number) {
  const q = offset(p, -2.4), u = long(p), n: P = [-u[1], u[0]], [cx, cy] = centroid(p), r = Math.max(...p.map(e => Math.hypot(e[0] - cx, e[1] - cy)));
  for (let a = -Math.floor(r / 7.5) * 7.5; a < r; a += 7.5) for (let c = -Math.floor(r / 6.5) * 6.5; c < r; c += 6.5) {
    const s = Math.round(cx * 3 + a * 7 + c * 13), v = hash(s, 911), x = cx + u[0] * a + n[0] * c, y = cy + u[1] * a + n[1] * c;
    if (v > 0.5 || !inside(q, x, y)) continue;
    nearestEdge(q, x, y); if (near.d < 1.6) continue;
    if (v < 0.09 && near.d > 3) box(x, y, u, 5, 3.6, t - 0.1, t + 2.6, { wc: 0xe9e4d9, rc: 0xd9d3c6, roof: Roof.FLAT });
    else if (v < 0.24) box(x, y, u, 2.6, 1.7, t, t + 1.3, { wc: 0xaab2b6, rc: 0xd3d9db });
    else if (v < 0.34 && near.d > 2.6) box(x, y, u, 4.6, 1.8, t, t + 0.6, { wc: 0xc9d0d2, rc: 0x7f9fae });
    else if (v < 0.44) box(x, y, u, 0.8, 0.8, t, t + 0.9, { wc: 0xb9bec1, rc: 0xe3e6e6 });
    else box(x, y, n, 2.2, 1.4, t, t + 0.5, { roof: Roof.PANEL, rc: 0x27466b, wc: 0x9aa3a8 });
  }
}

export function campusShapes(kit: Hands) {
  const { add, box, heightAt, paint, clear, inView, classAt, car, tree, person, outline, roads, paths, stops } = kit, { prism, turn, foot, crane } = builder(kit);
  const rod = (from: [number, number, number], to: [number, number, number], r: number, c: number, airy = true) => add({ k: "limb", from, to, r0: r, r1: r, c, airy });
  const lamp = (x: number, y: number, h: number) => { if (inView([[x, y]], -2) && clear(x, y, 0.3)) add({ k: "lamp", x, y, b: heightAt(x, y), h, warm: true }); };

  for (const { p, f, h, wc, rc, wall = Wall.SCHOOL, roof = Roof.FLAT, slope = 0 } of HALLS) if (inView(p)) {
    const { low, mid } = foot(p), t = mid + f * h + 0.4;
    prism(p, low - 1, t, { wall, roof, wc, rc, slope, floor: h });
    if ((roof === Roof.FLAT || roof === Roof.PLAIN) && area(p) > 260 && wall !== Wall.CURTAIN) rooftop(kit, p, t);
  }
  for (const [x, y, d, l, w, h] of SHEDS) if (inView([[x, y]]) && clear(x, y, 1)) {
    const a = d * Math.PI / 180, b = heightAt(x, y), v = hash(x, y, 912);
    box(x, y, [Math.cos(a), Math.sin(a)], l, w, b - 0.6, b + Math.max(2.8, Math.min(h, 6.5)), { wall: l * w > 90 ? Wall.SCHOOL : Wall.PLAIN, floor: 3.2, wc: pick([WHITE, CREAM, 0xdfe3e4], v), rc: pick([0xe9ebe6, 0xb9c6cc, 0xb5654c, 0xd9d3c6, 0xf1f1ec], v * 9 % 1), roof: v < 0.75 ? Roof.METAL : Roof.FLAT });
  }

  // the hospital's roof light and the dentists' glass pyramids; neurology's yellow fin; the law school's copper box
  const over = (x: number, y: number, u: P, l: number, w: number, b: number, t: number, wc: number, rc = wc, o = {}) => { if (inView([[x, y]])) { const g = heightAt(x, y); box(x, y, u, l, w, g + b, g + t, { wc, rc, ...o }); } };
  const E: P = [0.866, 0.5], S: P = [0.5, -0.866];
  over(-4144, -570, S, 37, 11, 19, 22, 0xc9d3d8, 0x4f6f88, { roof: Roof.PANEL });
  for (const [x, y, w] of [[-4340, -496, 17], [-4306, -478, 9], [-4365, -521, 8]]) over(x, y, E, w, w, 15, 15.6, 0xd9d3c4, 0x86a6b6, { roof: Roof.PYRAMID, slope: 0.35 });
  over(-3805, -627, S, 17, 2.4, 0, 10.6, 0xf0a93c, 0xf3b850); over(-3812, -640, E, 20, 3, 3.6, 4.4, 0x4b5258, 0x596066);
  over(-4411, -1398, [0.82, 0.57], 22, 13, 3.4, 13.6, 0x8a4234, 0x9a5142, { wall: Wall.MALL }); over(-4411, -1398, [0.82, 0.57], 38, 10, 6, 11.4, 0xeceae4, 0xe0dcd2);
  over(-4391, -1118, E, 15, 15, 9, 9.8, 0x596066, 0x7f9fae, { roof: Roof.PYRAMID, slope: 0.3 });
  if (inView([TENT], 20)) { const b = heightAt(...TENT); turn(...TENT, [[b - 0.5, 15.6], [b + 3, 15.6], [b + 5.6, 13], [b + 8, 8], [b + 9.4, 3], [b + 10.4, 0.3]], 0xf4f3ee); }
  // the hospital's name in red over its wards
  if (inView([[-4075, -596]])) { const b = heightAt(-4075, -596) + 37.4; for (let k = 0; k < 20; k++) if (k !== 7 && k !== 12) box(-4090 + 0.866 * k * 1.7, -596 + 0.5 * k * 1.7, E, 1.1, 0.3, b, b + 1.9, { wc: 0xc8322c, rc: 0xd8443c }); }
  // the concrete plant: heaps of sand and gravel, silos, a belt
  if (inView(PLANT)) {
    for (const [x, y, r, c] of [[-5405, -1790, 15, 0xe0cfa6], [-5375, -1806, 17, 0xd9c69a], [-5420, -1822, 13, 0xcfc8ba], [-5392, -1842, 14, 0xc4beb2], [-5358, -1845, 10, 0xe0cfa6]]) { const b = heightAt(x, y); turn(x, y, [[b - 0.8, r], [b + r * 0.24, r * 0.72], [b + r * 0.5, r * 0.3], [b + r * 0.58, 0.4]], c); }
    for (const [x, y] of [[-5372, -1874], [-5366, -1871], [-5360, -1868]]) { const b = heightAt(x, y); turn(x, y, [[b, 0.5], [b + 4, 2.3], [b + 14, 2.3], [b + 15.4, 0.6]], 0xe3e6e6); }
    { const a = heightAt(-5396, -1862), z = heightAt(-5368, -1876); rod([-5396, -1862, a + 1], [-5370, -1875, z + 11], 0.9, 0xd9a03c, false); box(-5368, -1880, E, 7, 5, z, z + 7, { wc: 0x4f7fae, rc: 0xb9c6cc, roof: Roof.METAL }); box(-5345, -1893, E, 16, 7, z, z + 3.6, { wall: Wall.SCHOOL, wc: WHITE, rc: 0xb9c6cc, roof: Roof.METAL, floor: 3.4 }); }
  }
  if (inView([GARDEN])) for (let k = 0; k < 28; k++) { const a = 1.3 + k * 0.13, x = GARDEN[0] + Math.cos(a) * 17.5, y = GARDEN[1] + Math.sin(a) * 17.5, b = heightAt(x, y); box(x, y, [Math.cos(a), Math.sin(a)], 4.4, 0.25, b + 3, b + 3.25, { wc: 0xf0ece2, rc: 0xf4f1ea, airy: true }); if (k % 4 === 0) for (const e of [-1.9, 1.9]) turn(x + Math.cos(a) * e, y + Math.sin(a) * e, [[b, 0.16], [b + 3, 0.16]], 0xf0ece2); }
  // flags before the rectorate
  for (const [k, [x, y]] of ([[-4262, -998], [-4258, -1001], [-4254, -1004]] as P[]).entries()) if (inView([[x, y]])) { const b = heightAt(x, y); turn(x, y, [[b, 0.14], [b + 11, 0.1]], 0xe3e6e6); if (k === 1) add({ k: "flag", x, y, t: b + 11, g: 1.9 }); }

  // concrete frames: the new hospital and architecture
  const floorsOf = (x: number, y: number, l: number, w: number, f: number, rc: number) => {
    const b = heightAt(-3900, -480), n: P = [-E[1], E[0]], at = frame([x, y], E);
    for (let k = 0; k < f; k++) {
      if (f > 1) box(x, y, E, l - 3, w - 3, b + k * 4 - (k ? 0 : 3), b + k * 4 + 3.5, { wc: 0x6f6a63, rc: 0x8d887f });
      box(x, y, E, l, w, b + k * 4 + (f > 1 ? 3.4 : -2), b + k * 4 + (f > 1 ? 4 : 0.6), { wc: 0xb9b4aa, rc: k === f - 1 ? rc : 0xc6c1b7 });
      if (f > 1) for (const [d, o, m, half] of [[E, n, l, w / 2], [n, E, w, l / 2]] as [P, P, number, number][]) for (let e = -m / 2 + 1; e <= m / 2; e += 7.5) for (const s of [-1, 1]) box(x + d[0] * e + o[0] * s * (half - 0.7), y + d[1] * e + o[1] * s * (half - 0.7), E, 0.9, 0.9, b + k * 4 - 0.5, b + k * 4 + 3.5, { wc: 0xc4bfb5, rc: 0xc4bfb5 });
    }
    const t = b + (f > 1 ? f * 4 : 0.6);
    for (let e = -l / 2 + 3; e < l / 2 - 1; e += 7.5) for (let c = -w / 2 + 3; c < w / 2 - 1; c += 7.5) { const [px, py] = at(e, c), v = hash(Math.round(px * 3), Math.round(py), 913); if (v < (f > 1 ? 0.45 : 0.85)) box(px, py, E, 0.8, 0.8, t, t + (f > 1 ? 1.6 : 3.4), { wc: v < 0.2 ? 0xa85a3c : 0xc9c4ba, rc: 0xd3cec4 }); }
  };
  if (inView(SITE, 60)) {
    for (const q of FRAMES) floorsOf(...q);
    crane(-3944, -392, -0.6, 44); crane(-3952, -503, 0.5, 40); crane(-3838, -452, 2.4, 42);
    walk([...SITE, SITE[0]], 3, 1.5, (x, y, dx, dy, at) => { if (Math.abs(at - 128) < 8 || Math.abs(at - 330) < 7) return; const b = heightAt(x, y); box(x, y, [dx, dy], 3.02, 0.16, b - 0.4, b + 2.3, { wc: 0x8a3a30, rc: 0xa04a3e }); });
    for (const [x, y, c] of [[-3845, -402, 0x2f6fae], [-3838, -409, 0xe9ebea], [-3820, -452, 0xd98a3c], [-3800, -505, 0xe9ebea], [-3960, -540, 0x2f6fae], [-3940, -558, 0x3f8a5a], [-3868, -588, 0xe9ebea]]) { const b = heightAt(x, y); box(x, y, S, 6, 2.5, b, b + 2.6, { wc: c, rc: c, roof: Roof.METAL }); }
    for (const [x, y, r] of [[-3812, -470, 7], [-3806, -482, 5], [-3850, -580, 6]]) { const b = heightAt(x, y); turn(x, y, [[b - 0.5, r], [b + 1.2, r * 0.72], [b + r * 0.55, 0.4]], 0xcdbb97); }
  }
  if (inView([[-4957, -2099]], 90)) {
    const p = outline(UNFINISHED), q = offset(p, -1.4), { low, mid: b } = foot(p);
    for (let k = 0; k < 4; k++) { prism(q, k ? b + k * 3.8 : low - 1, b + k * 3.8 + 3.4, { wc: 0x7a756d, rc: 0x8d887f }); prism(p, b + k * 3.8 + 3.3, b + k * 3.8 + 3.8, { wc: 0xb9b4aa, rc: 0xbfbab0, roof: Roof.PLAIN }); walk([...p, p[0]], 6, 2, (x, y, dx, dy) => box(x - dy * 0.6, y + dx * 0.6, [dx, dy], 0.8, 0.8, b + k * 3.8 - 0.5, b + k * 3.8 + 3.4, { wc: 0xc9c4ba, rc: 0xc9c4ba })); }
  }

  // ---- Olbia ----
  if (inView(OLBIA, 40)) {
    for (const p of TILED) { const { low, mid } = foot(p); prism(p, low - 1, mid + 3.3, { wall: Wall.STONE, wc: 0xcdb48c, rc: 0xb75c40, roof: Roof.HIP, slope: 0.24, floor: 3 }); }
    { const { low, mid } = foot(DARK); prism(DARK, low - 1, mid + 5, { wall: Wall.STONE, wc: 0xcdb48c, rc: 0x6e625e, roof: Roof.HIP, slope: 0.12, floor: 3 }); }
    for (const p of AWNINGS) { const { mid } = foot(p); prism(p, mid + 3, mid + 3.25, { wc: 0xf4f3ee, rc: 0xf6f5f0, roof: Roof.METAL }); for (const q of p) turn(q[0], q[1], [[mid, 0.12], [mid + 3, 0.12]], 0x7a5236); }
    // a pergola over the street, on pairs of stone posts
    walk(CHANNEL, 3.2, 4, (x, y, dx, dy, at) => {
      const b = heightAt(x, y);
      if (at > 60 && at < 84) { for (const e of [-0.5, 0, 0.5]) box(x + dx * e * 2, y + dy * e * 2, [-dy, dx], 6.6, 0.3, b + 3.3, b + 3.55, { wc: 0x7a5236, rc: 0xa9794c, airy: true }); for (const s of [-2.9, 2.9]) box(x - dy * s, y + dx * s, [dx, dy], 0.6, 0.6, b, b + 3.3, { wall: Wall.STONE, wc: 0xd9c7a8, rc: 0xe3d6bc }); }
      else if (Math.round(at / 3.2) % 6 === 0) box(x, y, [-dy, dx], 5, 1.8, b + 0.15, b + 0.4, { wc: 0x7a5236, rc: 0xb98a5c });
    });
    // the theatre: rows of stone round its stage, a colonnade behind the last, the stage house opposite
    const [sx, sy] = STAGE, g = heightAt(sx, sy), arc = (r: number, a0: number, a1: number, step: number, f: (x: number, y: number, d: P, a: number) => void) => { for (let a = a0; a < a1; a += step / r) f(sx + Math.cos(a) * r, sy + Math.sin(a) * r, [-Math.sin(a), Math.cos(a)], a); };
    for (let k = 0; k < 10; k++) arc(9.6 + k * 2.3, 1.85, 4.3, 2.2, (x, y, d, a) => { const stair = Math.abs(((a - 1.85) % 0.49) - 0.245) > 0.225; box(x, y, d, 2.3, 2.4, g - 1, g + 0.4 + k * 0.62 - (stair ? 0.25 : 0), { wc: 0xb9ab92, rc: stair ? 0xb3a68e : k & 1 ? 0xe0d5bf : 0xd6cab2 }); });
    arc(33.4, 1.85, 4.3, 3, (x, y, d) => { box(x, y, d, 0.8, 0.8, g, g + 9.6, { wall: Wall.STONE, wc: 0xd9c7a8, rc: 0xe3d6bc }); box(x, y, d, 3.2, 3.4, g + 9.4, g + 9.9, { wc: 0xb06a4c, rc: 0xb9654a }); });
    { const q: P[] = []; for (let a = -1.15; a <= 1.3; a += 0.175) q.push([sx + Math.cos(a) * 14, sy + Math.sin(a) * 14]); for (let a = 1.3; a >= -1.15; a -= 0.175) q.push([sx + Math.cos(a) * 7.6, sy + Math.sin(a) * 7.6]); prism(q, g - 1, g + 4, { wall: Wall.STONE, wc: 0xcdb48c, rc: 0xb75c40, roof: Roof.HIP, slope: 0.24, floor: 3 }); }
    for (let k = 0; k < 26; k++) { const a = 1.95 + hash(k, 914) * 2.2, r = 9.6 + Math.floor(hash(k, 915) * 10) * 2.3; if (k < 12) person(sx + Math.cos(a) * r, sy + Math.sin(a) * r, 91500 + k); }
  }

  // ---- the gates ----
  const boom = (x: number, y: number, d: P, l: number) => { const b = heightAt(x, y); box(x, y, d, 0.45, 0.45, b, b + 1.1, { wc: 0xe0662c, rc: 0xf0813c }); for (let e = 0; e < l; e += 0.8) box(x + d[0] * (e + 0.6), y + d[1] * (e + 0.6), d, 0.8, 0.14, b + 0.95, b + 1.12, { wc: Math.round(e / 0.8) & 1 ? 0xd23b2e : 0xf4f4f0, rc: Math.round(e / 0.8) & 1 ? 0xd23b2e : 0xf4f4f0, airy: true }); };
  const booth = (x: number, y: number, d: P, l = 3.4, w = 2.2) => { const b = heightAt(x, y); box(x, y, d, l, w, b - 0.3, b + 2.7, { wall: Wall.RIBBON, wc: 0xeceae4, rc: 0xeceae4, floor: 2.8 }); box(x, y, d, l + 1, w + 1, b + 2.7, b + 3, { wc: 0x596066, rc: 0x7d868c }); };
  const bollards = (a: P, z: P) => walk([a, z], 2.2, 0, (x, y) => { const b = heightAt(x, y); turn(x, y, [[b, 0.16], [b + 0.35, 0.14], [b + 0.95, 0.1]], 0xd23b2e); });
  /** The name on a gate: dark strokes the length of letters. */
  const words = (at: (a: number, c?: number) => P, u: P, from: number, n: number, w: number, h: number) => { for (let k = 0; k < n; k++) box(...at(from + k * 1.02), u, 0.62, w, h, h + 1, { wc: 0x5b5145, rc: 0x5b5145 }); };
  const crest = (at: P, u: P, w: number, h: number) => { for (const [l, d] of [[1.4, 1.5], [2.3, 1.05], [2.7, 0.55]]) box(...at, u, l, w, h - d, h + d, { wc: NAVY, rc: NAVY }); box(...at, u, 1, w + 0.12, h - 0.45, h + 0.45, { wc: 0xe0813c, rc: 0xe0813c }); };
  const cut = { wall: Wall.STONE, wc: STONE, rc: PALE, floor: 3 };

  // south, towards Pınarbaşı: a wall of pale stone with two pointed arches
  if (inView([[-4771, -2109]], 40)) {
    const u: P = [0.746, 0.666], at = frame([-4769, -2107.5], u), b = heightAt(-4769, -2107.5);
    for (const s of [-1, 1]) {
      box(...at(s * 16.7), u, 4.2, 4.4, b - 1, b + 12.4, cut);
      for (let a = 3.2; a < 14.8; a += 0.5) { const k = Math.abs(a - 8.85) / 5.75, open = k > 1 ? 0 : 4.4 + 5.2 * (1 - k ** 1.6); box(...at(s * (a + 0.02)), u, 0.54, 4, b + open - (open ? 0 : 1), b + 12.4, cut); }
      box(...at(s * 16.7), u, 1.5, 4.7, b, b + 3.2, { wc: 0x8d7f66, rc: STONE }); bollards(at(s * 8.8, -4), at(s * 8.8, -18)); boom(...at(s * 4.4, 3.6), [u[0] * s, u[1] * s], 4.6);
    }
    box(...at(0), u, 34.8, 4.8, b + 12.4, b + 13.1, { wc: PALE, rc: 0xf0e6d0 }); box(...at(0), u, 6.4, 5.4, b - 1, b + 15, cut); box(...at(0), u, 6.9, 5.9, b + 15, b + 15.6, { wc: PALE, rc: 0xf0e6d0 });
    box(...at(0), u, 4.4, 5.8, b, b + 3.4, { wall: Wall.CURTAIN, wc: 0x54717c, rc: PALE }); crest(at(0), u, 5.8, b + 11.6); words(at, u, -11.6, 7, 4.3, b + 10.9); words(at, u, 4.4, 11, 4.3, b + 10.9);
  }
  // west, towards Uncalı: three towers under one beam
  if (inView([[-5308, -2281]], 40)) {
    const u: P = [0.68, -0.733], at = frame([-5308, -2281.5], u), b = heightAt(-5308, -2281.5);
    for (const s of [-1, 1]) {
      box(...at(s * 15.4), u, 4.4, 4.8, b - 1, b + 12.4, cut); box(...at(s * 15.4), u, 4.9, 5.3, b + 12.4, b + 13, { wc: PALE, rc: 0xf0e6d0 }); box(...at(s * 12.4), u, 1.2, 3, b - 1, b + 8, cut); box(...at(s * 3.6), u, 1.2, 3, b - 1, b + 8, cut);
      box(...at(s * 8), u, 11.4, 3.4, b + 8, b + 11, cut); box(...at(s * 8), u, 11.4, 4, b + 11, b + 11.6, { wc: PALE, rc: 0x8a6e52 });
      boom(...at(s * 4.4, -3.4), [u[0] * s, u[1] * s], 4.4); bollards(at(s * 8, 4), at(s * 8, 18)); bollards(at(s * 8, -4), at(s * 8, -14));
    }
    box(...at(0), u, 5.2, 5.2, b - 1, b + 14, cut); box(...at(0), u, 5.8, 5.8, b + 14, b + 14.7, { wc: PALE, rc: 0xf0e6d0 }); box(...at(0), u, 4, 5.5, b, b + 3.4, { wall: Wall.CURTAIN, wc: 0x54717c, rc: PALE });
    crest(at(0), u, 5.6, b + 11); words(at, u, -12.4, 7, 3.7, b + 9); words(at, u, 3.2, 9, 3.7, b + 9);
  }
  // east, on Dumlupınar: a stone pylon with two dark wings over the carriageways, walls that widen towards the street
  if (inView([[-3650, -1030]], 60)) {
    const u: P = [-0.5, 0.866], at = frame([-3653, -1036.3], u), b = heightAt(-3653, -1036.3);
    box(...at(0), u, 3.8, 3, b - 1, b + 11.4, { ...cut, wc: 0xe3cfa8 }); crest(at(0), u, 3.4, b + 8.4); box(...at(0), u, 2.6, 3.4, b, b + 2.6, { wall: Wall.CURTAIN, wc: 0x54717c, rc: PALE });
    for (const s of [-1, 1]) {
      const top = (a: number) => (a < 6 ? 9.4 + 2.4 * Math.sin((a / 6) * 1.571) : 11.8 - 2.2 * ((a - 6) / 14) ** 1.3 + (a > 17 ? (a - 17) * 0.22 : 0));
      for (let a = 0.6; a < 20.4; a += 0.6) box(...at(s * a), u, 0.64, 6.6 - Math.max(0, a - 8) * 0.24, b + top(a) - 0.75, b + top(a), { wc: DARKER, rc: 0x3f464d });
      for (const c of [-1.2, 1.2]) { const [x0, y0] = at(s * 1.9, c), [x1, y1] = at(s * 7.4, c * 2); rod([x0, y0, b + 4.6], [x1, y1, b + 10.9], 0.18, DARKER); }
      boom(...at(s * 2.6, 2.4), [u[0] * s, u[1] * s], 5.6); bollards(at(s * 7, 3), at(s * 7, 14));
    }
    for (const l of [[[-3657, -1021], [-3600, -990]], [[-3633, -1049], [-3600, -1031]]] as P[][]) walk(l, 3, 1.5, (x, y, dx, dy) => { const h = heightAt(x, y); box(x, y, [dx, dy], 3.05, 0.9, h - 1, h + 1.9, { ...cut, wc: 0xe3cfa8 }); });
    for (const s of [-1.6, 1.6]) walk([[-3637, -1026.5], [-3613, -1013.9]], 3, 1.5, (x, y, dx, dy) => { const h = heightAt(x, y); box(x - dy * s, y + dx * s, [dx, dy], 3.02, 0.4, h - 0.3, h + 0.4, { wc: STONE, rc: PALE }); });
    walk([[-3636, -1026], [-3614, -1014.4]], 4.4, 2, (x, y) => { const h = heightAt(x, y); turn(x, y, [[h, 0.14], [h + 1.1, 0.18], [h + 1.4, 0.08]], 0xe2f7fb); });
  }
  // north, off the D400: a steel roof over four lanes
  if (inView([[-4451, -533]], 40)) {
    const p: P[] = [[-4461.4, -544], [-4436, -531], [-4441.4, -522], [-4467, -534]], b = heightAt(-4451, -533), d: P = [0.52, -0.854], n: P = [0.89, 0.456];
    prism(p, b + 6.2, b + 7.1, { wc: 0x596066, rc: 0x66727b, roof: Roof.METAL });
    for (const [x, y] of [[-4458, -538], [-4450.6, -534.4], [-4443.6, -530.6]] as P[]) { for (const [e, f] of [[-3.4, -3], [3.4, -3], [-3.4, 3], [3.4, 3]]) rod([x, y, b], [x + n[0] * e + d[0] * f, y + n[1] * e + d[1] * f, b + 6.3], 0.2, 0x6f7a82); booth(x + d[0] * 2, y + d[1] * 2, d, 3.4, 1.7); boom(x + d[0] * 5, y + d[1] * 5, n, 4.6); walk([[x + d[0] * 5, y + d[1] * 5], [x + d[0] * 24, y + d[1] * 24]], 3, 1.5, (px, py, dx, dy) => { const h = heightAt(px, py); box(px, py, [dx, dy], 3.02, 0.7, h - 0.2, h + 0.22, { wc: 0xd9a03c, rc: 0xe3ded2 }); }); }
  }
  // the technopark's gate, and the smaller ones of the hospital
  if (inView([[-5390, -972]], 30)) { const d: P = [0.5, -0.866], n: P = [0.866, 0.5], at = frame([-5390, -970], n); booth(...at(0), d, 5, 3.2); for (const s of [-1, 1]) { boom(...at(s * 2.4, -2), [n[0] * s, n[1] * s], 4.4); bollards(at(s * 6.6, 3), at(s * 6.6, 20)); for (const c of [-3, 3]) { const [x, y] = at(s * 9.4, c), b = heightAt(x, y); box(x, y, d, 0.35, 0.35, b, b + 3.2, { wc: 0xf4f4f0, rc: 0xf4f4f0 }); } const [x, y] = at(s * 9.4), b = heightAt(x, y); box(x, y, d, 6.6, 1.4, b + 3.1, b + 3.4, { wc: 0xf4f4f0, rc: 0xe3e6e6 }); } }
  for (const [x, y, dx, dy] of [[-3772, -546, 0.866, 0.5], [-3812, -412, 0.866, 0.5], [-4287, -386, 0.5, -0.866]]) if (inView([[x, y]])) { const n: P = [-dy, dx]; booth(x + n[0] * 5, y + n[1] * 5, [dx, dy]); boom(x + n[0] * 3.4, y + n[1] * 3.4, [-n[0], -n[1]], 5.4); }

  // the fence: green mesh between posts on a low pale wall, open where a street goes through
  walk([...RING, RING[0]], 2.6, 1.3, (x, y, dx, dy) => {
    if (!inView([[x, y]], 2)) return;
    const c = [-2.4, 0, 2.4].map(e => classAt(x + dx * e, y + dy * e));
    if (c.some(k => k === C.ASPHALT || k === C.LINE || k === 255) || Math.hypot(x + 3640, y + 1030) < 48 || !clear(x, y, 0.4)) return;
    const b = heightAt(x, y);
    box(x, y, [dx, dy], 2.65, 0.32, b - 0.6, b + 0.6, { wc: 0xe3ddd0, rc: 0xf0ece2 });
    for (const h of [0.95, 1.4, 1.85, 2.3]) box(x, y, [dx, dy], 2.65, 0.1, b + h, b + h + 0.09, { wc: 0x3f7a55, rc: 0x4f9268, airy: true });
    box(x + dx * 1.3, y + dy * 1.3, [dx, dy], 0.16, 0.16, b, b + 2.6, { wc: 0x35684a, rc: 0x4f9268 });
  });

  // benches with bins along the paths and round the squares, lamps along the drives, cars on the extra car parks
  const bench = (x: number, y: number, u: P) => {
    const b = heightAt(x, y);
    if (!inView([[x, y]], -3) || !clear(x, y, 1.2) || classAt(x, y) === C.ASPHALT || classAt(x, y) === C.PARKING) return;
    box(x, y, u, 1.9, 0.5, b + 0.32, b + 0.48, { wc: 0x7a5236, rc: 0xb98a5c }); box(x - u[1] * 0.28, y + u[0] * 0.28, u, 1.9, 0.12, b + 0.48, b + 0.95, { wc: 0x8a5f3c, rc: 0xb98a5c });
    for (const e of [-0.7, 0.7]) box(x + u[0] * e, y + u[1] * e, u, 0.14, 0.5, b, b + 0.34, { wc: 0x3f464d, rc: 0x3f464d });
  };
  for (const l of [...paths, ...WALKS]) if (lengthOf(l) > 18) walk(l, 24, 9, (x, y, dx, dy, at) => {
    const s = Math.round(at / 24) & 1 ? 1 : -1, px = x - dy * s * 2.2, py = y + dx * s * 2.2;
    if (!onCampus(px, py)) return;
    bench(px, py, s > 0 ? [dx, dy] : [-dx, -dy]);
    if (hash(Math.round(px), Math.round(py), 916) < 0.5 && clear(px + dx * 1.8, py + dy * 1.8, 0.4)) { const b = heightAt(px, py); turn(px + dx * 1.8, py + dy * 1.8, [[b, 0.28], [b + 0.85, 0.3]], 0x3f7a55); }
  });
  for (let k = 0; k < 20; k++) { const a = k * 0.314; if (k % 5) bench(ROUND[0] + Math.cos(a) * 27.6, ROUND[1] + Math.sin(a) * 27.6, [Math.sin(a), -Math.cos(a)]); if (k % 4 === 0) lamp(ROUND[0] + Math.cos(a + 0.16) * 28, ROUND[1] + Math.sin(a + 0.16) * 28, 5); }
  for (let k = 0; k < 12; k++) { const a = k * 0.5236; bench(-4239.5 + Math.cos(a) * 21, -1011 + Math.sin(a) * 21, [Math.sin(a), -Math.cos(a)]); }
  for (const r of roads) if (r.rank === 0) walk(r.p, 26, 9, (x, y, dx, dy, at) => { const s = Math.round(at / 26) & 1 ? 1 : -1, o = s * (r.width / 2 + 0.8); if (onCampus(x, y) && classAt(x - dy * o, y + dx * o) !== C.ASPHALT) lamp(x - dy * o, y + dx * o, 5.4); });
  for (const p of LOTS) if (inView(p)) {
    const u = long(p), v: P = [-u[1], u[0]], [cx, cy] = centroid(p), on = (x: number, y: number) => inside(p, x, y) && classAt(x, y) === C.PARKING;
    for (let row = -44; row < 44; row += 11) for (const k of [0, 5]) for (let a = -60; a < 60; a += 2.6) {
      const x = cx + u[0] * a + v[0] * (row + k), y = cy + u[1] * a + v[1] * (row + k), s = Math.round(x * 31 + y * 57);
      if (![-2.3, 0, 2.3].every(e => on(x + v[0] * e, y + v[1] * e))) continue;
      for (const e of [-1.3, 1.3]) for (const q of thick([[x + u[0] * e - v[0] * 2.4, y + u[1] * e - v[1] * 2.4], [x + u[0] * e + v[0] * 2.4, y + u[1] * e + v[1] * 2.4]], 0.18, false)) paint(q, C.LINE, o => o === C.PARKING);
      if (hash(s, 13) < 0.72) car(x, y, v, s);
    }
  }
  // bus shelters: a glass back, a dark roof, a blue sign
  for (const [x, y] of stops) if (inView([[x, y]], -4)) {
    let best = 14, q: P | undefined, d: P = [1, 0];
    for (const r of roads) if (r.rank > 0) walk(r.p, 2, 0, (px, py, dx, dy) => { const m = Math.hypot(px - x, py - y); if (m < best) { best = m; const s = (x - px) * -dy + (y - py) * dx > 0 ? 1 : -1, o = s * (r.width / 2 + 2.1); q = [px - dy * o, py + dx * o]; d = [dx * s, dy * s]; } });
    if (!q || !clear(...q, 1.4) || classAt(...q) === C.ASPHALT) continue;
    const at = frame(q, d), b = heightAt(...q);
    box(...at(0), d, 4.6, 1.7, b + 2.35, b + 2.55, { wc: 0x3f464d, rc: 0x596066 }); box(...at(0, 0.7), d, 4.2, 0.12, b + 0.3, b + 2.3, { wc: 0x9fc0cc, rc: 0x9fc0cc }); box(...at(0, 0.35), d, 3.2, 0.45, b + 0.3, b + 0.48, { wc: 0x7a5236, rc: 0xb98a5c });
    for (const e of [-2.1, 2.1]) box(...at(e, 0.6), d, 0.14, 0.14, b, b + 2.4, { wc: 0x3f464d, rc: 0x3f464d });
    turn(...at(3.4), [[b, 0.07], [b + 2.9, 0.07]], 0x8d979c); box(...at(3.4), d, 0.8, 0.12, b + 2.2, b + 2.9, { wc: 0x2f6fae, rc: 0x2f6fae });
  }
  // the botanical garden
  if (inView(DRY)) {
    const u: P = [0.995, -0.1], [cx, cy] = centroid(ROWS), at = frame([cx, cy], u);
    for (let a = -108; a < 108; a += 5) for (let c = -156; c < 156; c += 5) { const [x, y] = at(a, c); if (inside(ROWS, x, y) && classAt(x, y) === C.ORCHARD) tree(x, y, 2.1 + hash(Math.round(x), Math.round(y), 918) * 0.5, "pine", Math.round(x * 7 + y)); }
    for (let a = -120; a < 60; a += 9) for (let c = 20; c < 190; c += 9) { const [x, y] = at(a, c); if (inside(NURSERY, x, y)) tree(x, y, 1.1, "bush", Math.round(x * 5 + y)); }
    // hedges in rings, each open somewhere, with cross walls between them
    const e = frame(MAZE, [0.98, -0.2]), b = heightAt(...MAZE), hedge = (a0: number, c0: number, a1: number, c1: number) => { const l = Math.hypot(a1 - a0, c1 - c0), n = Math.max(1, Math.round(l / 2)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, [x, y] = e(a0 + (a1 - a0) * t, c0 + (c1 - c0) * t); box(x, y, a1 === a0 ? [0.2, 0.98] : [0.98, -0.2], l / n + 0.1, 1.3, b - 0.5, b + 1.9 + hash(k, Math.round(a0 * 9 + c0), 919) * 0.25, { wc: 0x2f6b2c, rc: hash(k, Math.round(c0 * 7 + a0), 920) < 0.5 ? 0x3f8a36 : 0x4a9a3e }); } };
    [18.5, 15, 11.5, 8, 4.5].forEach((r, k) => {
      const g = [6, -9, 4, -4, 0][k], side = k % 4;
      for (let s = 0; s < 4; s++) { const q = (t: number): P => (s === 0 ? [t, -r] : s === 1 ? [r, t] : s === 2 ? [t, r] : [-r, t]), put = (t0: number, t1: number) => { if (t1 - t0 > 0.8) hedge(...q(t0), ...q(t1)); }; if (s === side) { put(-r, g - 1.3); put(g + 1.3, r); } else put(-r, r); }
      if (k < 4) { const t = [-11, 7, -5, 3][k]; hedge(t, r, t, r - 3.5); hedge(-r, -t, 3.5 - r, -t); hedge(r, t / 2, r - 3.5, t / 2); }
    });
  }
  // rows of trees along the boulevards' middle strips
  for (const [k, [a, z]] of ([[[-4215, -1062], [-4128, -1212]], [[-4240, -1048], [-4150, -1204]]] as P[][]).entries()) walk([a, z], 9, 4, (x, y, _dx, _dy, at) => tree(x, y, 2.6, "leaf", 9200 + k * 100 + Math.round(at)));
}
