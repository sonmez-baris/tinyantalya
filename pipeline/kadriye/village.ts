// The old town of Adventure Land: little stone, plaster and timber houses with brown and grey tiled roofs round the WaterMania pool, the Galeon and
// the fun rides among dense trees. Plan measured off the satellite pictures of 2026 (roofs shifted back by their lean) and OpenStreetMap (the pool,
// its boat channel, the lanes, the big outlines); rides placed by the park's drawn map and by fitting cameras to photographs (aerial 09/10 and
// village-street/04 from the north-west, watermania/02 from the pool's east side); looks and colours from og/adventure_*, watermania and skyfighter.
import type { P } from "../geo.ts";
import { plain } from "../dumlupinar.ts";
import { hash, inside, near, nearestEdge } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { ccw } from "../craft.ts";
import { arc, rect, type Resort, type Stage } from "../kundu/resort.ts";
import { type P3, parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const dir = (deg: number): P => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const oct = (c: P, r: number, n = 8, from = 22.5): P[] => arc(c, r, from, from + 360, n).slice(0, n);

// ---- the water -----------------------------------------------------------------------------------------
/** WaterMania's basin (OpenStreetMap) and the lane its boats follow inside it, which dark blue kerbs mark. */
const POOL: P[] = [[23236.6, 12569.2], [23232.2, 12573], [23224.9, 12573.7], [23223, 12576.7], [23224.8, 12580.9], [23221.1, 12582.6], [23219.4, 12580.6], [23216, 12580.6], [23213.3, 12578], [23209.9, 12582.8], [23210.6, 12588.9], [23215.1, 12597.6], [23218.2, 12603], [23209.4, 12606.3], [23208.7, 12609.4], [23215.3, 12612.1], [23217.8, 12610], [23219.9, 12611.8], [23218.9, 12614.3], [23224.1, 12616.4], [23224.8, 12612.6], [23224.3, 12610.3], [23223.6, 12606.8], [23226, 12604.1], [23234.2, 12602.7], [23238.7, 12595.8], [23242.2, 12597], [23247.2, 12600.7], [23248, 12605.4], [23243, 12606.7], [23243.4, 12608.8], [23249.3, 12607.8], [23254.9, 12607.7], [23258.8, 12599.8], [23257.1, 12592.4], [23252.9, 12590], [23248.9, 12594.2], [23246.8, 12591], [23249.7, 12585.1], [23248.2, 12581.9], [23241.5, 12580.9], [23245, 12573.1]];
const CHANNEL: P[] = [[23233.6, 12609.5], [23243.1, 12607.6], [23249.9, 12606.4], [23253, 12604.7], [23253.7, 12601], [23249.3, 12597], [23244.8, 12593.9], [23239, 12590.3], [23238, 12587.8], [23237.7, 12584.4], [23239.2, 12581.3], [23240, 12578.8], [23239, 12576.5], [23236.5, 12574.9], [23232.5, 12575.2], [23229.7, 12576.3], [23227.3, 12579.4], [23230.6, 12584.3], [23232, 12586.9], [23233.5, 12590.9], [23234, 12594.1], [23233, 12597.8], [23230.7, 12599.4], [23227.6, 12597.8], [23225.5, 12595], [23224.2, 12591.5], [23222.9, 12586.9], [23220.7, 12584.7], [23216.9, 12583.7], [23214.6, 12586], [23214.5, 12590.1], [23215.4, 12593.6], [23217.5, 12596.7], [23218.9, 12599.2], [23220.7, 12602.5], [23220.8, 12606], [23220.7, 12609.6], [23222.7, 12611.8], [23224.6, 12611.6]];
/** The long blue pool in front of the Galeon. */
const GALEON_POOL: P[] = [[23155.2, 12572.4], [23166.4, 12549.6], [23172, 12552], [23159.8, 12575.4]];

// ---- the lanes -----------------------------------------------------------------------------------------
const LANES: [P[], number][] = [
  [[[23212.4, 12621.7], [23203.7, 12612.7], [23200.5, 12593.5], [23205, 12580.4], [23213.9, 12570.2], [23226.7, 12566.2], [23242, 12567], [23253.7, 12572.8], [23263.2, 12584.1], [23274.8, 12593.2], [23287.6, 12595.4], [23300, 12592]], 5],
  [[[23296.1, 12585.8], [23290, 12570], [23283, 12553], [23279.7, 12545.6], [23270.1, 12538.9], [23254.5, 12536.5], [23236.2, 12534.5], [23216.4, 12532.8], [23203, 12531], [23200.1, 12519.2], [23189.7, 12510.8]], 4.5],
  [[[23204, 12612], [23192, 12607], [23180, 12603], [23168, 12606]], 7],
  [[[23188, 12604], [23176, 12594], [23166, 12579], [23172, 12560], [23182, 12551], [23196, 12543], [23204, 12533]], 3.5],
  [[[23196, 12543], [23212, 12551], [23226, 12566]], 3],
  [[[23181, 12603], [23186, 12620], [23198, 12638]], 4],
];
/** The colourful round floor of concentric rings south of the domed pavilion. */
const RINGS: P = [23253, 12525];

// ---- the trees -----------------------------------------------------------------------------------------
/** Every clump of crowns the satellite shows in the town, measured off its green: east of 23100, north of 12400, and how thick (0 to 2). */
const CROWNS = "98,74,0 113,82,2 112,85,1 115,85,2 113,88,0 92,91,0 112,91,0 110,94,0 105,97,0 108,97,2 118,97,1 100,100,2 107,100,2 110,100,2 116,100,2 102,103,2 105,103,0 108,103,2 118,103,0 121,103,1 125,103,2 151,103,0 158,103,2 107,106,1 110,106,0 116,106,2 120,106,0 123,106,1 136,106,2 140,106,0 143,106,2 146,106,2 149,106,0 159,106,2 115,108,2 118,108,2 121,108,2 141,108,1 145,108,2 148,108,2 151,108,1 161,108,2 110,111,0 116,111,2 120,111,2 123,111,0 146,111,0 149,111,2 156,111,1 159,111,2 163,111,2 108,114,2 112,114,2 115,114,0 118,114,0 121,114,2 148,114,1 151,114,2 158,114,2 161,114,2 164,114,0 93,117,0 107,117,1 110,117,2 113,117,2 116,117,2 123,117,2 149,117,2 153,117,2 159,117,1 92,120,1 95,120,2 108,120,0 112,120,2 115,120,2 118,120,1 135,120,0 151,120,2 154,120,2 158,120,2 93,123,2 110,123,0 113,123,2 116,123,2 149,123,2 153,123,2 156,123,2 159,123,2 163,123,1 173,123,2 82,126,2 85,126,1 112,126,2 115,126,1 118,126,0 148,126,0 151,126,2 154,126,2 158,126,2 161,126,2 164,126,2 171,126,2 174,126,2 77,129,0 80,129,0 83,129,2 113,129,2 116,129,2 120,129,2 123,129,0 149,129,2 153,129,2 156,129,1 159,129,1 163,129,2 166,129,2 169,129,0 173,129,2 176,129,2 75,132,0 85,132,1 98,132,2 118,132,2 121,132,2 125,132,2 128,132,0 131,132,1 135,132,1 138,132,2 141,132,0 148,132,2 151,132,2 154,132,2 164,132,1 174,132,2 178,132,2 77,135,1 80,135,0 97,135,2 100,135,1 116,135,2 120,135,1 123,135,2 126,135,2 130,135,2 133,135,2 136,135,2 140,135,2 146,135,2 149,135,2 153,135,2 156,135,2 159,135,2 173,135,0 176,135,2 179,135,2 98,137,2 108,137,2 112,137,2 115,137,2 118,137,2 128,137,2 131,137,2 138,137,1 141,137,2 148,137,1 151,137,2 154,137,2 158,137,2 174,137,2 178,137,2 181,137,2 90,140,0 107,140,1 110,140,0 113,140,2 116,140,2 120,140,2 130,140,0 140,140,0 143,140,1 146,140,1 153,140,1 176,140,2 179,140,2 182,140,0 95,143,2 118,143,2 178,143,2 181,143,2 184,143,2 176,146,2 179,146,2 182,146,2 186,146,2 85,149,0 88,149,1 92,149,0 145,149,2 181,149,2 184,149,2 187,149,2 74,152,0 87,152,0 90,152,2 103,152,0 153,152,1 156,152,1 159,152,1 182,152,1 186,152,2 72,155,0 158,155,2 187,155,2 74,158,0 186,158,1 189,158,2 79,161,2 148,161,0 187,161,2 77,164,1 80,164,2 100,164,0 103,164,0 133,164,0 136,164,1 189,164,2 65,166,0 75,166,0 79,166,2 82,166,2 98,166,1 112,166,0 115,166,0 125,166,2 138,166,2 141,166,0 145,166,2 191,166,0 77,169,0 80,169,2 83,169,2 110,169,1 113,169,2 116,169,2 120,169,1 136,169,1 140,169,2 143,169,1 146,169,2 149,169,1 156,169,2 159,169,2 163,169,1 166,169,0 169,169,0 65,172,1 112,172,1 115,172,2 118,172,2 145,172,1 148,172,2 151,172,1 158,172,2 161,172,2 184,172,2 57,175,1 60,175,0 64,175,2 67,175,2 107,175,0 113,175,1 149,175,1 159,175,2 163,175,2 189,175,2 52,178,1 55,178,0 59,178,0 65,178,2 69,178,2 105,178,2 108,178,2 112,178,1 158,178,1 161,178,2 187,178,1 44,181,1 47,181,2 67,181,1 70,181,1 107,181,2 110,181,2 163,181,1 189,181,0 46,184,2 49,184,0 69,184,1 105,184,1 108,184,2 112,184,0 164,184,2 168,184,2 171,184,2 174,184,2 44,187,2 70,187,0 110,187,0 166,187,2 169,187,2 173,187,2 69,190,0 102,190,2 105,190,0 168,190,2 171,190,2 191,190,1 44,193,1 74,193,0 100,193,0 103,193,2 107,193,2 116,193,0 133,193,0 75,195,1 102,195,0 105,195,2 108,195,2 135,195,0 138,195,0 164,195,0 83,198,1 87,198,2 90,198,2 93,198,1 103,198,0 107,198,1 166,198,2 85,201,1 88,201,1 123,204,0 145,207,0 151,207,1 87,210,2 90,210,2 93,210,0 97,210,2 100,210,1 130,210,1 133,210,0 149,210,1 153,210,0 85,213,1 88,213,2 92,213,2 98,213,2 102,213,2 112,213,1 141,213,0 145,213,1 148,213,2 151,213,2 87,216,0 90,216,2 97,216,0 100,216,2 110,216,2 113,216,0 159,216,2 79,219,1 82,219,2 98,219,2 102,219,0 158,219,1 80,222,2 83,222,2 100,222,2 103,222,2 107,222,0 159,222,1 82,224,2 85,224,2 102,224,2 105,224,2 128,224,0 158,224,2 161,224,1 83,227,2 87,227,2 100,227,1 156,227,1 159,227,2 85,230,2 88,230,0 98,230,1 102,230,0 70,233,0 74,233,2 83,233,2 87,233,1 90,233,2 93,233,1 75,236,1 82,236,1 85,236,1 88,236,2 77,239,0 80,239,1 87,239,0 90,239,1".split(" ").map(t => t.split(",").map(Number) as [number, number, number]).map(([x, y, s]): [number, number, number] => [23100 + x, 12400 + y, s]);

// ---- the houses ----------------------------------------------------------------------------------------
type Kind = "hip" | "gable" | "vault" | "flat";
/** A house: centre, turned by so many degrees, long, wide, up to the eaves; walls, roof; the roof's kind; which of the old town's five looks. */
type House = [x: number, y: number, deg: number, l: number, w: number, eave: number, wall: number, roof: number, kind: Kind, look: number];
const CREAM = 0xe6d5b2, OCHRE = 0xd9a85e, SALMON = 0xc98568, ROSE = 0xbd7a72, STONE = 0xbda585, WHITE = 0xe9e4d8, BRICKRED = 0xae6247, TAN = 0xc4a78a, SLATE = 0x7d767c, BROWN = 0x8b6a58, RED = 0xb46a52, DARK = 0x5f5a66, PALE = 0xd5c6b0;
const HOUSES: House[] = [
  // between the Tagada, the pyramid towers and the Twister
  [23176.5, 12588, -62, 10, 8, 5.5, STONE, TAN, "gable", 2], [23173.5, 12579, -65, 8, 5, 4.6, CREAM, PALE, "vault", 3],
  [23192.5, 12584.5, 25, 9, 3.6, 4.2, OCHRE, TAN, "gable", 4], [23201.5, 12573.5, -62, 6, 4, 5.4, CREAM, PALE, "flat", 1],
  [23188.5, 12560, 28, 8, 7, 5.8, SALMON, BROWN, "hip", 1], [23193.5, 12554, 28, 7, 6, 4.6, CREAM, TAN, "gable", 5],
  [23202, 12556, 57, 13, 4.5, 4.4, WHITE, PALE, "gable", 0], [23183, 12566, 28, 5, 4, 4.2, OCHRE, BROWN, "hip", 4],
  [23169.5, 12561, -62, 9, 5, 4, STONE, TAN, "gable", 2], [23181.5, 12544, -62, 9, 5, 3.6, CREAM, TAN, "gable", 3],
  // the big roof with red tiled wings and its neighbours, south of the pool
  [23214.5, 12556, 27, 8.4, 8.4, 6.8, CREAM, TAN, "hip", 5], [23217.5, 12562.5, 27, 7, 4.6, 5, ROSE, RED, "gable", 1], [23210.5, 12551.5, 27, 6, 4.6, 5, OCHRE, RED, "gable", 3],
  [23222.6, 12554.5, -84, 11, 4.6, 5.6, STONE, PALE, "vault", 2], [23213, 12545.5, 8, 10, 4.5, 4, BRICKRED, SLATE, "gable", 4],
  // round the domed Sky Walker and the lane to the Sky Fighter
  [23238.5, 12549.5, -80, 11, 5, 6, WHITE, PALE, "vault", 0], [23246.5, 12541.5, 22, 8, 6, 5, CREAM, TAN, "hip", 1], [23240, 12540.5, -12, 6, 5, 5.6, SALMON, SLATE, "hip", 5],
  [23259, 12563.5, 27, 6.4, 6, 5, CREAM, PALE, "hip", 3], [23267, 12545, 30, 7, 6, 4.4, OCHRE, SLATE, "hip", 1],
  // by the pool's east end and the north edge
  [23250.8, 12589, -75, 7, 4.2, 3.4, STONE, SLATE, "gable", 2], [23264, 12595.5, -38, 12, 5, 4.6, CREAM, BROWN, "gable", 5],
  // south, along the Family Coaster
  [23191, 12525.6, -35, 7.4, 6.4, 5.4, STONE, BROWN, "hip", 2], [23187, 12533, 28, 8, 5, 4, CREAM, TAN, "gable", 1],
  [23198, 12504.5, -63, 9.4, 8.6, 5, CREAM, TAN, "gable", 3], [23186.6, 12511.5, -58, 7, 4.6, 4.2, OCHRE, DARK, "gable", 4],
  [23206.5, 12509, -63, 4.5, 3, 3.2, WHITE, PALE, "hip", 0],
];
/** Is a crown here in the way of something built, of the water or of a lane? */
const blocked = (x: number, y: number) => {
  if (BUILT.some(p => inside(p, x, y)) || CLEAR.some(p => inside(p, x, y)) || inside(POOL, x, y) || inside(GALEON_POOL, x, y)) return true;
  nearestEdge(POOL, x, y); if (near.d < 1.2) return true;
  return LANES.some(([l, w]) => l.some((b, i) => { if (!i) return false; const a = l[i - 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < w * 0.35; }));
};
/** A seed whose walls come out in the wanted look (Wall.OLD: 0 plain, 1 and 5 shutters, 2 and 3 bare stone below, 4 boarded upper floors). */
const seedFor = (look: number, k: number) => { let s = k * 37 + 11; while (Math.floor(hash(s, 51) * 6) !== look) s++; return s; };

/** Everything that stands: no crown from the satellite grows through it. */
const BUILT: P[][] = [
  ...HOUSES.map(([x, y, deg, l, w]) => rect([x, y], dir(deg), l + 1, w + 1)),
  [[23142, 12579], [23165, 12576], [23173, 12625], [23170, 12634], [23149, 12637], [23141, 12603]],   // the courtyard building
  [[23138, 12572], [23160, 12578], [23177, 12551], [23157, 12530]],   // the Galeon
  [[23158, 12529], [23166, 12549], [23183, 12540], [23181, 12522], [23166, 12510], [23157, 12515]],   // the two long roofs
  oct([23230.5, 12519.5], 12.5), oct([23231, 12545], 7), oct([23186, 12591.5], 8), oct([23266.5, 12579], 6.5), oct([23199, 12578.5], 6), oct([23192, 12625], 5.5), oct([23179.5, 12562], 4.5),
  oct([23196.5, 12568.5], 4), oct([23182.8, 12577.5], 4), oct([23189.8, 12569.5], 3.6), oct([23222.5, 12553], 5), oct([23249, 12566.5], 6.5), oct([23281.8, 12586.5], 6), oct([23258, 12546], 6),
  rect([23277, 12576], dir(-24), 13, 11), rect([23270.5, 12555.5], dir(30), 18, 13), rect([23285.8, 12595], dir(-20), 8, 8), rect([23286.8, 12550], dir(0), 5, 5), rect([23272.5, 12538], dir(20), 5, 5),
  rect([23249.5, 12554], dir(-55), 15, 5), rect([23232.8, 12611.5], dir(-11), 19, 14), rect([23236, 12555.5], dir(10), 6, 3), rect([23216.5, 12578], dir(0), 7, 7), rect([23206, 12618.5], dir(0), 6, 6),
  rect([23275.5, 12568], dir(-42), 5, 5), rect([23174.4, 12570.4], dir(25), 6, 5), rect([23258.5, 12608], dir(0), 5, 5), rect([23204.5, 12547], dir(0), 3, 3), rect([23223, 12540.5], dir(0), 4, 7), rect([23236, 12507.5], dir(0), 7, 7), oct(RINGS, 5),
];

/** Open ground before the fronts one has to see: the crowns there would hide them. */
const CLEAR: P[][] = [rect([23231, 12537.5], dir(0), 12, 8), rect([23247.5, 12546.5], dir(0), 11, 7), rect([23192, 12619], dir(0), 9, 6), rect([23282, 12568], dir(0), 10, 6), rect([23186, 12584], dir(0), 9, 4), rect([23174.5, 12565.5], dir(0), 7, 5), rect([23236, 12502], dir(0), 7, 5)];

export const village: Resort = {
  name: "village", zone: ZONES.village,
  pools: [{ p: POOL, rim: 0.7, bathers: false }, { p: GALEON_POOL, c: C.COBALT, rim: 0.8, bathers: false }],
  ground(g) {
    g.paint(ZONES.village, C.PAVE);
    for (const [x, y, thick] of CROWNS) g.paint(oct([x, y], 1.8 + thick * 0.45), C.LAWN, o => o === C.PAVE);
    for (const [l, w] of LANES) { g.way(l, w, C.PLAZA); for (const e of [-w / 2, w / 2]) g.way(l.map((q, i): P => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - ((b[1] - a[1]) / d) * e, q[1] + ((b[0] - a[0]) / d) * e]; }), 0.3, C.PATH); }
    // the square before the courtyard building and the one by the Sky Fighter: rings laid in the paving
    for (const [c, r] of [[[23181, 12605], 8], [[23224, 12503], 5.5]] as [P, number][]) { g.paint(oct(c, r, 24), C.PLAZA); for (const f of [1, 0.66, 0.33]) g.ring(oct(c, r * f, 24), 0.45, C.PATH); }
    for (const [i, c] of [C.AMBER, C.AZURE, C.ROSE, C.PLAZA, C.OCHRE].entries()) g.paint(oct(RINGS, 4.8 - i * 0.95, 24), c);
    // the floors under the rides
    g.paint(oct([23230.5, 12519.5], 10.8, 28), C.SLATE); g.paint(oct([23266.5, 12579], 6, 16), C.PLAZA); g.paint(oct([23179.5, 12562], 3.8, 16), C.PLAZA); g.paint(oct([23249, 12566.5], 6.4), C.BOARDS);
  },
  lamps: [LANES[0][0], LANES[1][0], LANES[3][0]],
  tree: () => null,   // the crowns are planted from CROWNS
  shapes(s) {
    const v = hand(s);
    v.houses(); v.courtyardBuilding(); v.longRoofs(); v.galeon(); v.waterMania(); v.pavilion();
    v.clockTower(); v.domeHouse(); v.worldHouse(); v.hipHouse(); v.pyramidTowers(); v.smallTowers(); v.cafes();
    v.skyFighter(); v.skyWalker(); v.uptownLoop(); v.ropesCourse(); v.balloonRace(); v.powerFall(); v.tagada(); v.twister(); v.flyingCarpet(); v.skyDancers();
    v.greenery();
  },
};

/** The town's builder. All heights are metres above the level ground of the park. */
function hand(s: Stage) {
  const { box, prism, turn, rod, person, tree, palm, lamp, dome, spire, board, table, parasol, hedge, bush, heightAt, fountain } = s, k = parkKit(s), { bar, sail } = k, g = heightAt(23230, 12560);
  const up = (q: P, h: number): P3 => [q[0], q[1], g + h];
  const at = ([x, y]: P, u: P, a: number, b: number): P => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b];
  /** A beam between two points [plan, height]. */
  const beam = (a: P, za: number, b: P, zb: number, r: number, c: number, neon?: number) => bar(up(a, za), up(b, zb), r, c, neon);
  /** Two slopes of shingle over a ridge along `u`, their gable ends walled. */
  const gableRoof = (c: P, u: P, l: number, w: number, eave: number, rise: number, roof: number, wall: number) => {
    const n: P = [-u[1], u[0]], slope = (rise * 2) / w;
    for (const e of [-1, 1]) prism(ccw([at(c, u, -l / 2 - 0.3, 0), at(c, u, l / 2 + 0.3, 0), at(c, u, l / 2 + 0.3, e * (w / 2 + 0.45)), at(c, u, -l / 2 - 0.3, e * (w / 2 + 0.45))]), g + eave - 0.45, g + eave + rise,
      { roof: Roof.SLAB, wall: Wall.PLAIN, wc: wall, rc: roof, bright: true, plane: [-e * n[0] * slope, -e * n[1] * slope, g + eave + rise + e * slope * (n[0] * c[0] + n[1] * c[1])] });
    beam(at(c, u, -l / 2 - 0.3, 0), eave + rise + 0.05, at(c, u, l / 2 + 0.3, 0), eave + rise + 0.05, 0.2, 0x5f4a42);
  };
  const house = (c: P, u: P, l: number, w: number, eave: number, wall: number, roof: number, kind: Kind, look: number, seed: number) => {
    const p = rect(c, u, l, w), floor = eave > 6.4 ? 3.3 : Math.max(2.5, eave / 2);
    if (kind === "hip") { prism(p, g - 1, g + eave, { wall: Wall.OLD, roof: Roof.HIP, slope: 0.62, wc: wall, rc: roof, seed: seedFor(look, seed), floor }); const top = eave + (Math.min(l, w) / 2) * 0.62; box(...at(c, u, l * 0.22, 0), u, 0.7, 0.7, g + eave, g + top + 0.7, plain(0xbda585, 0x6b4a3a)); return; }
    prism(p, g - 1, g + eave, { wall: Wall.OLD, roof: Roof.PLAIN, wc: wall, rc: roof, seed: seedFor(look, seed), floor });
    if (kind === "gable") { gableRoof(c, u, l, w, eave, w * 0.3, roof, wall); box(...at(c, u, -l * 0.28, w * 0.2), u, 0.7, 0.7, g + eave, g + eave + w * 0.3 + 0.5, plain(0xc7b39a, 0x6b4a3a)); }
    else if (kind === "vault") { prism(rect(c, u, l + 0.5, w * 0.82), g + eave - 0.2, g + eave + 0.2, { roof: Roof.VAULT, slope: w * 0.24, wc: wall, rc: roof }); }
    else { prism(rect(c, u, l + 0.4, w + 0.4), g + eave, g + eave + 0.35, { roof: Roof.FLAT, wc: 0xc9b391, rc: roof }); box(...c, u, l * 0.4, w * 0.5, g + eave + 0.3, g + eave + 1.4, plain(wall, 0xb8a58c)); }
  };
  /** A wheel of timber standing across the direction `u`: two rings, spokes and rungs between them. */
  const wheel = (c: P, u: P, z: number, r: number, colour: number, n = 16, hub = 0x3a3238) => {
    const v: P = [-u[1], u[0]], p = (q: number, a: number, off = 0): P3 => [c[0] + v[0] * Math.cos(a) * q + u[0] * off, c[1] + v[1] * Math.cos(a) * q + u[1] * off, g + z + Math.sin(a) * q];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832;
      bar(p(r, a), p(r, b), 0.2, colour); bar(p(r * 0.76, a), p(r * 0.76, b), 0.16, colour); bar(p(r * 0.76, a), p(r, a), 0.14, colour); bar(p(r * 0.76, a), p(r, b), 0.1, colour); if (i % 2 === 0) bar(p(0, a), p(r * 0.76, a), 0.13, colour);
    }
    bar(p(0, 0, -0.5), p(0, 0, 0.5), 0.6, hub);
  };
  /** A pointed roof of boards over a square tower, with little gabled windows. */
  const pyramid = (c: P, u: P, a: number, from: number, to: number, colour: number) => {
    prism(rect(c, u, a, a), g + from - 0.1, g + from, { wall: Wall.PLAIN, roof: Roof.HIP, slope: (to - from) / (a / 2), wc: colour, rc: colour });
    const h = from + (to - from) * 0.18, inset = (a / 2) * 0.82, n: P = [u[1], -u[0]];
    for (const [f, t] of [[n, u], [u, [-n[0], -n[1]] as P]] as [P, P][]) { const q = (e: number, z: number, out: number): P3 => [c[0] + f[0] * out + t[0] * e, c[1] + f[1] * out + t[1] * e, g + z]; sail([q(-0.75, h, inset + 0.2), q(0.75, h, inset + 0.2), q(0, h + 1.5, inset - 0.1)], 0x6b4a33); sail([q(-0.4, h + 0.1, inset + 0.35), q(0.4, h + 0.1, inset + 0.35), q(0, h + 0.9, inset + 0.1)], 0x3d4a59); }
    turn(...c, [[g + to - 0.4, 0.2], [g + to, 0.35], [g + to + 0.35, 0.12], [g + to + 1.3, 0.07]], 0xb8914f);
  };
  /** A fence of bright tube round a ride: posts and two rails, open where one goes in. */
  const fence = (c: P, r: number, colour: number, n = 16, gap = 12) => { const p = oct(c, r, n); for (let i = 0; i < n; i++) { rod(p[i], g, p[i], g + 1.25, 0.09, colour); if (i !== gap) for (const h of [0.65, 1.2]) rod(p[i], g + h, p[(i + 1) % n], g + h, 0.06, colour); } };
  const riders = (p: P, z: number, k: number) => { turn(p[0], p[1], [[g + z, 0.3], [g + z + 0.6, 0.24]], pick([0xd9482f, 0x2f6fae, 0xf4f1ea, 0x3a3f4a, 0xf0b23c], hash(k, 4711))); turn(p[0], p[1], [[g + z + 0.6, 0.18], [g + z + 0.95, 0.14]], 0xd9a07a); };

  return {
    houses() { for (const [i, [x, y, deg, l, w, eave, wall, roof, kind, look]] of HOUSES.entries()) house([x, y], dir(deg), l, w, eave, wall, roof, kind, look, i); },

    /** The grey stone hall with two clock towers on its east front, a dark pyramid roof in the middle of its terraces and a hipped pavilion to the south. */
    courtyardBuilding() {
      const wall = 0xd9d2c4, trim = 0xeee7d8, u = dir(10);
      const body: P[] = [[23146, 12598.5], [23148.9, 12608], [23152.3, 12627.4], [23170.8, 12624.4], [23166.6, 12598.6]];
      prism(body, g - 1, g + 8.4, { wall: Wall.OLD, roof: Roof.FLAT, wc: wall, rc: 0xd2c4ad, seed: seedFor(0, 101), floor: 4 });
      // the courtyard roof with its black lantern
      pyramidRoof(rect([23160, 12612.5], u, 13, 14.5), 8.6, 0.56, 0x565e6c);
      box(23160, 12612.5, u, 2.2, 2.2, g + 12.2, g + 13.6, plain(0x2f343c, 0x2f343c)); turn(23160, 12612.5, [[g + 13.6, 1.5], [g + 14.6, 0.1]], 0x3a404a);
      // the south pavilion
      const south = rect([23155.6, 12591], u, 17.5, 13.5);
      prism(south, g - 1, g + 7, { wall: Wall.OLD, roof: Roof.HIP, slope: 0.62, wc: CREAM, rc: 0x646a78, seed: seedFor(1, 102), floor: 3.4 });
      // the low annex with a grey roof behind it, to the north
      box(23159.5, 12630.2, dir(-10), 18, 4.6, g - 1, g + 4.4, { wall: Wall.OLD, roof: Roof.FLAT, wc: wall, rc: 0x767a82, seed: seedFor(0, 104), floor: 2.2 });
      // the west gallery
      box(23145.5, 12607, u, 3.6, 9, g - 1, g + 5, { wall: Wall.OLD, roof: Roof.FLAT, wc: wall, rc: 0xc9bca6, seed: seedFor(0, 103), floor: 2.5 });
      // the east front: arched storeys, a gable, the great door and the round window
      const sw: P = [23167, 12601], ne: P = [23170.3, 12624.4], mid: P = [(sw[0] + ne[0]) / 2, (sw[1] + ne[1]) / 2], a = Math.atan2(ne[1] - sw[1], ne[0] - sw[0]), f: P = [Math.cos(a), Math.sin(a)];
      prism(rect(mid, f, 20, 2), g - 1, g + 11.5, { wall: Wall.ARCHES, roof: Roof.FLAT, wc: trim, rc: wall });
      gableRoof(mid, [f[1], -f[0]], 2.2, 11, 11.6, 3, 0xbfb6a6, trim);
      for (const [p, z, r] of [[[mid[0] + 1.25, mid[1]], 9, 1.5], [[mid[0] + 1.2, mid[1]], 2.2, 2.1]] as [P, number, number][]) wheel(p, [f[1], -f[0]], z, r, 0xc9a55c, 12, 0x33405a);
      // the two towers, a clock on each face, an open belfry and a little dome
      for (const t of [sw, ne]) {
        box(...t, f, 3.4, 3.4, g - 1, g + 3, plain(0xa89a88, 0xa89a88));
        prism(rect(t, u, 3.1, 3.1), g + 3, g + 12, { wall: Wall.CLOCK, roof: Roof.FLAT, wc: wall, rc: trim });
        for (const e of [-1.2, 1.2]) for (const h of [-1.2, 1.2]) box(...at(t, u, e, h), u, 0.55, 0.55, g + 12.6, g + 14.8, plain(trim));
        box(...t, u, 3.5, 3.5, g + 14.8, g + 15.3, plain(trim, trim, { neon: 0xffd9a0 })); dome(...t, g + 15.3, 1.3, 0xb9b4aa);
      }
      for (const [i, p] of [[23174, 12600], [23175.5, 12622], [23173, 12613]].entries()) person(p[0], p[1], 500 + i);
    },

    /** The two long halls with tan gabled roofs by the Galeon; the southern one has white pillars along its south front. */
    longRoofs() {
      for (const [i, [c, u, l]] of ([[[23170.4, 12538.6], dir(24), 19], [[23168.6, 12521.6], dir(24), 17]] as [P, P, number][]).entries()) {
        prism(rect(c, u, l, 10.4), g - 1, g + 5.6, { wall: Wall.OLD, roof: Roof.PLAIN, wc: i ? CREAM : STONE, rc: TAN, seed: seedFor(2, 110 + i), floor: 2.8 });
        gableRoof(c, u, l, 10.4, 5.6, 2.8, 0xbe9f88, i ? CREAM : STONE);
        if (i) { for (let e = -7.5; e <= 7.6; e += 2.5) { const p = at(c, u, e, -6.4); turn(...p, [[g, 0.34], [g + 3.9, 0.26]], 0xf0ebdf, Tex.FLUTES); } box(...at(c, u, 0, -6), u, l, 1.8, g + 3.9, g + 4.5, plain(0xf0ebdf, 0xd8cdb8)); }
      }
    },

    /** The Galeon: a long bench of seats that two timber arms swing over, a water wheel and an A-frame at each end, a wall of pointed arches behind, its pool in front. */
    galeon() {
      const a: P = [23151.8, 12568], b: P = [23163.4, 12545.6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: P = [-u[1], u[0]], wood = 0x6e3f32, dk = 0x4f2f2a, hi = 8.5;
      const q = (along: number, across: number): P => [a[0] + u[0] * along + n[0] * across, a[1] + u[1] * along + n[1] * across];
      // the arcade: piers, pointed arches, a coping
      const wa: P = q(-7, -9.5), wb: P = q(l + 7, -9.5), wl = Math.hypot(wb[0] - wa[0], wb[1] - wa[1]), stone = 0xd4bc98;
      for (let t = 0; t <= wl + 0.1; t += wl / 7) box(wa[0] + u[0] * t, wa[1] + u[1] * t, u, 1, 1, g - 0.5, g + 9.6, { wall: Wall.STONE, roof: Roof.FLAT, wc: stone, rc: 0xe0ccaa });
      for (let j = 0; j < 7; j++) {
        const bay = wl / 7, p = (f: number): P => [wa[0] + u[0] * (j + f) * bay, wa[1] + u[1] * (j + f) * bay];
        box(...p(0.5), u, bay, 0.8, g - 0.5, g + 1.8, { wall: Wall.STONE, roof: Roof.PLAIN, wc: stone, rc: 0xe0ccaa });
        // a pointed arch out of stepped voussoirs
        for (const [f, z, w] of [[0.13, 5.2, 0.12], [0.87, 5.2, 0.12], [0.22, 6.3, 0.14], [0.78, 6.3, 0.14], [0.33, 7.1, 0.14], [0.67, 7.1, 0.14]]) box(...p(f), u, bay * w, 0.8, g + z, g + 8.2, { wall: Wall.STONE, roof: Roof.PLAIN, wc: stone, rc: stone, airy: true });
        box(...p(0.5), u, bay, 0.8, g + 8, g + 9, { wall: Wall.STONE, roof: Roof.FLAT, wc: stone, rc: 0xe0ccaa, airy: true });
      }
      for (const [end, along] of [[0, 0], [1, l]] as const) {
        const c = q(along, 0), out = end ? 1 : -1;
        box(...q(along + out * 1.6, -2), u, 3.4, 4, g - 0.5, g + 3, { wall: Wall.STONE, roof: Roof.FLAT, wc: stone, rc: 0xe0ccaa });
        wheel(q(along + out * 1.7, -0.4), u, 7.4, 7, wood);
        for (const e of [-4.6, 4.6]) beam(q(along + out * 0.4, e), 0, c, hi, 0.55, wood);
        beam(q(along + out * 0.4, -2.4), 4.2, q(along + out * 0.4, 2.4), 4.2, 0.3, dk);
        // the arm: the bench below its pivot, the weight above; caught on the upswing over the pool
        const swing = 0.72, arm = (r: number): P => q(along - out * 0.5, Math.sin(swing) * r), armz = (r: number) => hi - Math.cos(swing) * r;
        beam(arm(-5.4), armz(-5.4), arm(5.6), armz(5.6), 0.5, wood);
        const w = arm(-5.4); turn(...w, [[g + armz(-5.4) - 0.9, 0.4], [g + armz(-5.4) - 0.3, 1.2], [g + armz(-5.4) + 0.5, 1.2], [g + armz(-5.4) + 0.9, 0.4]], dk);
      }
      beam(q(-0.6, 0), hi, q(l + 0.6, 0), hi, 0.34, dk);
      const off = Math.sin(0.72) * 5.6, z = hi - Math.cos(0.72) * 5.6;
      box(...q(l / 2, off), u, l - 1.6, 2, g + z - 0.5, g + z + 0.1, plain(wood, dk, { airy: true }));
      for (let t = 1.6, i = 0; t < l - 1.2; t += 1.05, i++) { box(...q(t, off - 0.7), u, 0.8, 0.45, g + z, g + z + 1.6, plain(0x9a3f34, 0xb9513f)); riders(q(t, off + 0.1), z, 4000 + i); }
      // steps down to the water and the jets in it
      for (const [e, h] of [[4.6, 0.75], [5.2, 0.45], [5.8, 0.2]] as const) box(...q(l / 2, e - 0.3), u, l - 8, 0.62, g - 0.3, g + h, plain(0xe6ddc8, 0xf0e9d8));
      for (let t = 2; t < l - 1; t += 3.4) bar(up(q(t, 7.4), 0), up(q(t, 7.4), 1.5), 0.15, 0xe2f7fb, 0x6a8cff, 0.05);
    },

    /** WaterMania: the blue kerbs of the boat lane, three gunboats, the iron diving bell, icebergs, brass trumpets, wheels, the water tower with its slide, a bridge. */
    waterMania() {
      for (let i = 0; i + 1 < CHANNEL.length; i++) { const [p, q] = [CHANNEL[i], CHANNEL[i + 1]], d = Math.hypot(q[0] - p[0], q[1] - p[1]); box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, [(q[0] - p[0]) / d, (q[1] - p[1]) / d], d + 0.25, 0.55, g - 0.4, g + 0.16, plain(0x1d5e98, 0x2474b4, { neon: i % 2 ? 0x2a9fd8 : undefined })); }
      const boat = (c: P, deg: number, i: number) => {
        const u = dir(deg), hull = (l: number, w: number): P[] => ccw([at(c, u, -l / 2, -w * 0.34), at(c, u, -l * 0.36, -w / 2), at(c, u, l * 0.3, -w / 2), at(c, u, l / 2, 0), at(c, u, l * 0.3, w / 2), at(c, u, -l * 0.36, w / 2), at(c, u, -l / 2, w * 0.34)]);
        prism(hull(5.8, 3), g - 0.2, g + 0.35, { roof: Roof.PLAIN, wc: 0x3a3228, rc: 0x3a3228 });
        prism(hull(6.2, 3.3), g + 0.3, g + 0.6, { roof: Roof.PLAIN, wc: 0xd9b23a, rc: 0xd9b23a });
        prism(hull(6, 3.2), g + 0.55, g + 1.05, { roof: Roof.PLAIN, wc: 0x2f7d80, rc: 0x9a6a44 });
        for (let e = -2; e <= 2; e += 1) for (const f of [-1.35, 1.35]) rod(at(c, u, e, f), g + 1.05, at(c, u, e, f), g + 1.9, 0.07, 0x5a3f2c);
        for (const f of [-1.35, 1.35]) rod(at(c, u, -2, f), g + 1.9, at(c, u, 2, f), g + 1.9, 0.07, 0x5a3f2c);
        box(...c, u, 2.4, 0.9, g + 1.05, g + 1.6, plain(0x5a4030, 0x2f7d80));
        for (let e = -1.2; e <= 1.2; e += 1.2) { beam(at(c, u, e, 0.7), 1.7, at(c, u, e, 1.7), 1.9, 0.16, 0x2f343c); riders(at(c, u, e, 0.75), 1.05, 4200 + i * 9 + Math.round(e * 3)); riders(at(c, u, e + 0.4, -0.75), 1.05, 4300 + i * 9 + Math.round(e * 3)); }
      };
      boat([23221.5, 12589.5], 66, 1); boat([23229.5, 12584], -75, 2); boat([23243.6, 12594.8], -33, 3);
      // the diving bell in the middle of the big bend
      const bell: P = [23228.3, 12593];
      turn(...bell, [[g, 1.2], [g + 0.5, 1.5], [g + 0.8, 2.35], [g + 1.3, 2.5], [g + 1.6, 2.35], [g + 2.6, 2], [g + 3.2, 1.2], [g + 3.4, 0.75], [g + 4, 0.75], [g + 4.2, 0.2]], 0x46525a);
      turn(...bell, [[g + 1.25, 2.56], [g + 1.55, 2.56]], 0xa8823f); turn(...bell, [[g + 3.3, 0.9], [g + 3.5, 0.9]], 0xa8823f);
      for (let i = 0; i < 8; i++) turn(bell[0] + Math.cos(i * 0.785) * 2.3, bell[1] + Math.sin(i * 0.785) * 2.3, [[g + 1.8, 0.2], [g + 2.2, 0.2]], 0x9fd6e6);
      // icebergs
      for (const [i, [x, y, r, h]] of ([[23213, 12606.5, 1.3, 5], [23216, 12608.5, 1, 3.4], [23212, 12609.5, 0.9, 2.6], [23217.5, 12605, 0.7, 2], [23221.5, 12613, 0.9, 2.8], [23218, 12594, 0.6, 2.4], [23246, 12586, 0.9, 1.8], [23236, 12598, 0.6, 2]] as [number, number, number, number][]).entries()) {
        prism(oct([x, y], r * 1.25, 6, i * 25), g, g + h * 0.28, { roof: Roof.PLAIN, wc: 0xd4eef4, rc: 0xf4fbfc });
        prism(oct([x - 0.2, y], r * 0.8, 5, i * 41), g, g + h * 0.66, { roof: Roof.PLAIN, wc: 0xe4f5f8, rc: 0xf8fdfd }); turn(x + 0.15, y, [[g + h * 0.55, r * 0.55], [g + h, 0.08]], 0xf2fafb);
      }
      // brass trumpets along the south rim, pipes with jets
      for (let i = 0; i < 6; i++) { const p: P = [23211 + i * 2.1, 12580.4 - (i % 2) * 0.3]; beam(p, 0, p, 1, 0.16, 0x8f7a46); bar(up(p, 1), up([p[0] + 0.2, p[1] + 1.1], 1.7), 0.16, 0xc9a23c, undefined, 0.75); }
      for (const [x, y] of [[23241, 12603], [23246, 12603.5], [23236, 12571.5], [23250, 12598]]) { bar(up([x, y], 0), up([x, y], 1.2), 0.16, 0xc9a23c, undefined, 0.6); turn(x, y, [[g + 1.2, 0.12], [g + 3, 0.05]], 0xe2f7fb); }
      for (const [x, y] of [[23219, 12602], [23232, 12605], [23255, 12596], [23230, 12571.8]]) fountain([x, y], 1);
      // the rim of red rock and the two wheels on it
      k.ledge([[23209.2, 12588], [23210.5, 12579.5], [23214, 12576.6], [23220, 12579.4], [23222, 12573], [23228, 12571.6], [23236.5, 12567.6], [23246, 12571.5], [23243, 12579.6], [23249.5, 12580.6], [23251, 12586]], 1.4, 2.4, 71);
      k.ledge([[23209, 12592], [23213.6, 12598], [23215.5, 12603], [23207.8, 12606]], 1.7, 2.4, 72);
      for (const [x, y] of [[23208.6, 12610.5], [23209.6, 12614]] as P[]) wheel([x, y], dir(-20), 2.6, 2.4, 0x5c3a2a, 12);
      box(23208.5, 12612.3, dir(70), 2, 1.6, g, g + 3.6, { wall: Wall.STONE, roof: Roof.FLAT, wc: 0xc9a878, rc: 0xd8bc8e });
      // the water tower, rusty iron round a blue tank, and the red and white slide off it
      const t: P = [23216.5, 12578.2];
      for (const [e, f] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) { beam([t[0] + e * 1.25, t[1] + f * 1.25], 0, [t[0] + e, t[1] + f], 7.6, 0.18, 0x3c4a58); beam([t[0] + e, t[1] + f], 4.2, [t[0] - f, t[1] + e], 4.2, 0.1, 0x3c4a58); }
      box(...t, [1, 0], 4.4, 4.4, g + 7.4, g + 7.8, plain(0x6a4a3a, 0x8a6446));
      turn(...t, [[g + 7.8, 1.9], [g + 8.2, 2.1], [g + 11, 2.1], [g + 11.4, 1.9], [g + 12.2, 1.2], [g + 12.6, 0.3], [g + 13.2, 0.12]], 0x376a8c);
      for (const h of [8.5, 10.6]) turn(...t, [[g + h, 2.18], [g + h + 0.25, 2.18]], 0x9a5a40);
      k.flume([[23216.5, 12580.8, 4.4], [23214.6, 12583.6, 2.8], [23213, 12586.6, 1.2], [23212.6, 12589, 0.3]], 1.3, [0xc83a30, 0xf4f1ea], { each: 1.1, post: 3 });
      // the bridge: white stone posts with lanterns, stairs up from both banks
      const bz = 3.4, w: P = [23238.4, 12599.5];
      for (const e of [-1.6, 1.6]) for (const h of [-2.2, 2.2]) { const p: P = [w[0] + e, w[1] + h]; box(...p, [1, 0], 0.9, 0.9, g - 0.3, g + 5.8, plain(0xf2ede0, 0xfbf7ee)); turn(...p, [[g + 5.8, 0.2], [g + 6.4, 0.34], [g + 6.8, 0.1]], 0x2f343c); }
      box(...w, [1, 0], 2.6, 5, g + bz - 0.3, g + bz, plain(0x4a4f57, 0x8a8c90, { airy: true }));
      for (const h of [-1, 1]) for (let i = 0; i < 5; i++) box(w[0], w[1] + h * (2.8 + i * 0.8), [1, 0], 2.4, 0.8, g + bz - 0.65 - i * 0.65, g + bz - 0.4 - i * 0.65, plain(0x4a4f57, 0x9a9ca0, { airy: true }));
      for (const e of [-1.3, 1.3]) { beam([w[0] + e, w[1] - 2.4], bz + 1, [w[0] + e, w[1] + 2.4], bz + 1, 0.07, 0x23272e); for (const h of [-1, 1]) beam([w[0] + e, w[1] + h * 2.4], bz + 1, [w[0] + e, w[1] + h * 6.4], 1.3, 0.07, 0x23272e); }
      // the house on the east bank, on rock
      house([23247.8, 12593.5], dir(-72), 6, 3.6, 3.4, STONE, DARK, "hip", 2, 130);
    },

    /** The boats' station: cream pilasters and patterned brick under green metal roofs, the windmill tower above, a canopy to the north, the yellow kiosk with a cream dome. */
    pavilion() {
      const u = dir(-11), c: P = [23232.3, 12610.8], green = 0x3f6b5e, cream = 0xf1ead9;
      prism(rect(c, u, 16.4, 9.2), g - 0.5, g + 5.2, { wall: Wall.BRICK, roof: Roof.FLAT, wc: 0xae6448, rc: 0xd6cbb4 });
      for (const e of [-8, -4.6, -1.2, 2.2, 5, 8]) box(...at(c, u, e, -4.75), u, 0.75, 0.5, g, g + 5.2, plain(cream));
      for (const e of [-2.9, 0.5]) { box(...at(c, u, e, -4.68), u, 2.2, 0.2, g, g + 2.9, plain(0x3a3f49)); box(...at(c, u, e, -4.72), u, 1.5, 0.2, g + 2.9, g + 3.5, plain(0x3a3f49)); }
      box(...at(c, u, 0, -4.8), u, 17, 0.6, g + 4.6, g + 5.4, plain(cream, cream));
      pyramidRoof(rect(at(c, u, -2.2, 0.4), u, 11, 8.6), 5.4, 0.55, green); pyramidRoof(rect(at(c, u, 5.8, -0.6), u, 5.6, 8), 5.9, 0.8, green);
      box(...at(c, u, 5.8, -4.5), u, 5.2, 0.7, g + 5.2, g + 6, plain(cream, cream)); turn(...at(c, u, 5.8, -4.85), [[g + 3.6, 0.3], [g + 4.3, 0.55], [g + 5, 0.3]], 0xf4f1ea);
      // the windmill: a red iron drum with a teal collar, its sails red and white
      const m = at(c, u, -4.6, 0.5);
      turn(...m, [[g + 5.4, 1.7], [g + 7.6, 1.55], [g + 8, 1.9], [g + 8.5, 1.3], [g + 12.4, 1.1], [g + 13, 1.45], [g + 13.4, 0.9], [g + 15.2, 0.25]], 0x9a4438);
      for (const [h, r] of [[7.8, 1.95], [12.8, 1.5]]) turn(...m, [[g + h, r], [g + h + 0.35, r]], 0x2f7f7c);
      board(m[0], m[1] - 1.45, g + 10, "AIR", 1, 0xf4f1ea, 0x2f7f7c);
      const hub: P3 = [m[0], m[1] - 1.7, g + 14.6];
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832, b = a + 0.34, p = (q: number, t: number): P3 => [hub[0] + Math.cos(t) * q, hub[1], hub[2] + Math.sin(t) * q]; sail([p(0.5, a), p(2.5, a), p(2.5, b)], i % 2 ? 0xf4f1ea : 0xc83a30, { airy: true }); bar(hub, p(2.5, a), 0.08, 0x3a3238); }
      // the white and cream domed lodge off the north-east corner of the water
      house([23258.5, 12608], dir(-28), 4.2, 4.2, 4.4, WHITE, PALE, "flat", 3, 132); dome(23258.5, 12608, g + 4.7, 1.8, 0xf2e8cc);
      // the canopy behind
      prism([[23225.7, 12616.8], [23233, 12615.5], [23233.5, 12621.5], [23222.2, 12623.8], [23220.9, 12617.8]], g + 3.6, g + 4, { roof: Roof.HIP, slope: 0.25, wc: green, rc: green });
      for (const p of [[23222, 12618.5], [23232.6, 12616.4], [23233, 12621], [23222.8, 12623]] as P[]) rod(p, g, p, g + 3.6, 0.14, cream);
      // the kiosk with its dome
      house([23206, 12618.6], dir(-8), 4.4, 4.4, 4.6, 0xe0b05a, PALE, "flat", 0, 131); dome(23206, 12618.6, g + 4.9, 1.9, 0xf2e8cc);
      for (const [i, p] of [[23228, 12603.8], [23232, 12603.6], [23241, 12616], [23216, 12620]].entries()) person(p[0], p[1], 520 + i);
    },

    /** The golden-brown clock tower at the north edge of the town, and the little stepped turret at its foot. */
    clockTower() {
      const c: P = [23285.8, 12595], u = dir(-20), wood = 0xc99a5e, edge = 0x8a6238, light = 0xe0bd86;
      prism(rect(c, u, 5.8, 5.8), g - 0.5, g + 4.6, { wall: Wall.STONE, roof: Roof.FLAT, wc: 0xbf9a68, rc: light });
      prism(rect(c, u, 5, 5), g + 4.6, g + 11.4, { wall: Wall.OLD, roof: Roof.PLAIN, wc: wood, rc: wood, seed: seedFor(4, 140), floor: 3.3 });
      box(...c, u, 6, 6, g + 11.4, g + 11.9, plain(edge, light, { neon: 0xffc878 })); for (let e = -2.7; e <= 2.7; e += 0.9) { rod(at(c, u, e, -2.9), g + 11.9, at(c, u, e, -2.9), g + 12.7, 0.06, 0x3a3238); } rod(at(c, u, -2.9, -2.9), g + 12.7, at(c, u, 2.9, -2.9), g + 12.7, 0.06, 0x3a3238);
      prism(rect(c, u, 4.7, 4.7), g + 11.9, g + 17, { wall: Wall.CLOCK, roof: Roof.FLAT, wc: wood, rc: light });
      for (const e of [-1, 1]) for (const f of [-1, 1]) box(...at(c, u, e * 2.35, f * 2.35), u, 0.6, 0.6, g + 4.6, g + 17, plain(edge));
      box(...c, u, 5.6, 5.6, g + 17, g + 17.6, plain(edge, light));
      pyramid(c, u, 5.3, 17.6, 26.5, 0xb9874e);
      rod(c, g + 27.8, c, g + 29, 0.06, 0x3a3238);
      const t: P = [23281.4, 12592];
      prism(rect(t, u, 3.2, 3.2), g - 0.5, g + 6.6, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xd6ab72, rc: light, seed: seedFor(4, 141), floor: 2.6 });
      for (const [i, a] of [3.8, 2.8, 1.8, 0.9].entries()) box(...t, u, a, a, g + 6.6 + i * 0.75, g + 7.35 + i * 0.75, plain(i % 2 ? 0xbf905a : 0xd6ab72, light));
    },

    /** The salmon-red house under a ribbed brown dome with a copper pot on top (Hurricane plays inside the old town's halls). */
    domeHouse() {
      const c: P = [23282, 12586], u = dir(-22);
      prism(rect(c, u, 8.4, 7.6), g - 0.5, g + 6.2, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xc26c58, rc: 0xb86a58, seed: seedFor(2, 142), floor: 3 });
      prism(rect(c, u, 9, 8.2), g + 6.2, g + 6.9, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xa9503e, rc: 0x9a6456 });
      turn(...c, [[g + 7, 3.6], [g + 7.9, 3.55], [g + 9.2, 2.8], [g + 10.1, 1.6], [g + 10.5, 0.6]], 0x74483f, Tex.LEAD);
      turn(...c, [[g + 10.4, 0.55], [g + 10.9, 0.75], [g + 11.4, 0.55], [g + 11.8, 0.62], [g + 12, 0.2]], 0xb8733f);
    },

    /** The half-timbered house whose east gable carries the little wheel of Round the World, its white ticket house beside it. */
    worldHouse() {
      const c: P = [23276.6, 12576], u = dir(-42), teal = 0x3f545c, white = 0xe8e0cd, timber = 0x6b4630, l = 9.4, w = 8.6;
      prism(rect(c, u, l, w), g - 0.5, g + 7.4, { wall: Wall.OLD, roof: Roof.PLAIN, wc: white, rc: teal, seed: seedFor(2, 143), floor: 3.6 });
      gableRoof(c, u, l + 0.8, w + 0.6, 7.4, 3.4, teal, white);
      for (const e of [-1, 1]) for (const f of [-1, 1]) box(...at(c, u, (e * l) / 2, (f * w) / 2), u, 1.1, 1.1, g - 0.5, g + 7.4, { wall: Wall.STONE, roof: Roof.FLAT, wc: 0xae9274, rc: 0xc9ad8c });
      // the front: timber, patches of bare brick, the wheel with six gondolas under little canopies
      const front = (b: number, h: number, out = 0.12): P3 => up(at(c, u, l / 2 + out, b), h);
      for (const b of [-3, -1, 1, 3]) bar(front(b, 0.2), front(b, 7.6), 0.13, timber);
      for (const h of [3.1, 7.2]) bar(front(-4, h), front(4, h), 0.15, timber);
      for (const e of [-1, 1]) { bar(front(e * 3.9, 3.1), front(e * 1.2, 7.2), 0.11, timber); bar(front(e * 4, 7.4), front(0, 10.7), 0.18, teal); sail([front(e * 3.4, 5.6, 0.2), front(e * 2.1, 6.4, 0.2), front(e * 2.6, 6.9, 0.2)], 0x9c4a38); }
      const hub = front(0, 4.3, 1);
      bar(front(0, 4.3, 0), hub, 0.5, 0xd9a63c);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.2832 + 1.5708, b = Math.cos(a) * 2.9, h = 4.3 + Math.sin(a) * 2.9, col = [0xf07c2c, 0xf2c53d, 0x23a6c4, 0x2bb3b0, 0xd63a78, 0x36a2d8][i], p = at(c, u, l / 2 + 1, b);
        bar(hub, front(b, h, 1), 0.12, 0xd9a63c);
        box(...p, u, 1, 1.2, g + h - 0.75, g + h + 0.05, plain(col, col, { airy: true, neon: col })); box(...p, u, 1.2, 1.4, g + h + 0.7, g + h + 0.95, plain(col, col, { airy: true }));
      }
      turn(hub[0], hub[1], [[hub[2] - 0.55, 0.2], [hub[2], 0.65], [hub[2] + 0.55, 0.2]], 0xe8bb4a);
      house([23275.5, 12568], dir(-42), 4, 3.8, 3.6, 0xeae4d6, PALE, "flat", 0, 144);
    },

    /** The big timber house with a grey hipped roof and a turret on its ridge, and the square tower with a curved tan cap. */
    hipHouse() {
      const p: P[] = [[23276.8, 12546.5], [23280.9, 12553.4], [23276.7, 12555.9], [23278.4, 12558.7], [23269.1, 12564.3], [23263.2, 12554.5]];
      prism(p, g - 0.5, g + 6, { wall: Wall.OLD, roof: Roof.HIP, slope: 0.62, wc: 0xbd8150, rc: 0x86797a, seed: seedFor(4, 145), floor: 3 });
      const t: P = [23270.6, 12555.6], u = dir(30);
      box(...t, u, 2.4, 2.4, g + 6, g + 11, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xc99250, rc: 0xc99250, seed: seedFor(4, 146), floor: 2.2 });
      pyramidRoof(rect(t, u, 2.8, 2.8), 11, 0.9, 0x6f6468); turn(...t, [[g + 12.2, 0.1], [g + 13.4, 0.07]], 0xb8914f);
      const q: P = [23272.5, 12538], v = dir(18);
      prism(rect(q, v, 3.8, 3.8), g - 0.5, g + 9, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xb98d72, rc: 0xd8bc98, seed: seedFor(2, 147), floor: 3 });
      for (const e of [-1.5, 1.5]) for (const f of [-1.5, 1.5]) box(...at(q, v, e, f), v, 0.6, 0.6, g + 9, g + 11, plain(0xd8bc98));
      prism(rect(q, v, 4.6, 4.6), g + 11, g + 11.4, { roof: Roof.VAULT, slope: 1.4, wc: 0xc9a478, rc: 0xc9a478 });
    },

    /** The two towers with steep roofs of tan boards and the slim one with a silver spire between them, seen over the whole town. */
    pyramidTowers() {
      const u = dir(20);
      for (const [c, wall, seed] of [[[23196.6, 12568.4], 0xb8745c, 148], [[23182.8, 12577.4], 0xc08a66, 149]] as [P, number, number][]) {
        prism(rect(c, u, 5, 5), g - 0.5, g + 9.4, { wall: Wall.OLD, roof: Roof.FLAT, wc: wall, rc: TAN, seed: seedFor(2, seed), floor: 3.1 });
        box(...c, u, 5.6, 5.6, g + 9.4, g + 10, plain(0xd6bc90, 0xd6bc90, { neon: 0xffc070 })); pyramid(c, u, 5.2, 10, 17.4, 0xbb9060);
      }
      const c: P = [23189.8, 12569.6];
      prism(rect(c, u, 4.4, 4.4), g - 0.5, g + 11.4, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xd9c49c, rc: 0xcbb590, seed: seedFor(0, 150), floor: 3.7 });
      box(...c, u, 4.9, 4.9, g + 11.4, g + 12, plain(0xe6d3ae, 0xe6d3ae)); pyramid(c, u, 2.6, 12, 18.6, 0xc4c8cc);
    },

    /** Smaller turrets and roofs that stick up between the houses. */
    smallTowers() {
      for (const [x, y, h, r, wall, cap] of [[23223, 12543.4, 8.4, 1.6, 0xcdb28c, 0xe9e2d2], [23223, 12538, 6.4, 1.4, 0xcdb28c, 0xe9e2d2], [23186.4, 12553.4, 9.6, 1.8, 0xc4684a, 0xb9bec4]]) { spire(x, y, g, g + h, r, wall, cap, 2.8); turn(x, y, [[g + h - 1.6, r * 1.07], [g + h - 1.2, r * 1.07]], 0x6b4a33); }
      box(23204.5, 12547, dir(30), 2.2, 2.2, g - 0.5, g + 6.4, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xf0ebe0, rc: 0x54474a, seed: seedFor(0, 151), floor: 3 });
      box(23204.5, 12547, dir(30), 2.8, 2.8, g + 6.4, g + 6.8, plain(0xf4efe4, 0xf4efe4));
      // the white house by the Sky Fighter's gate, a curved copper roof on its middle
      const c: P = [23236, 12507.6], u = dir(8);
      box(...c, u, 3.6, 4.4, g - 0.5, g + 7, { wall: Wall.OLD, roof: Roof.PLAIN, wc: 0xf0ebdc, rc: 0xa9714a, seed: seedFor(0, 152), floor: 3.4 });
      prism(rect(c, u, 4.2, 5), g + 7, g + 7.4, { roof: Roof.VAULT, slope: 1.5, wc: 0xf0ebdc, rc: 0xa9714a });
      for (const e of [-3, 3]) box(...at(c, u, e, 0.2), u, 2.6, 3.8, g - 0.5, g + 3.8, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xf0ebdc, rc: 0xc9bca4, seed: seedFor(0, 153), floor: 3.6 });
      board(c[0], c[1] - 2.5, g + 4.4, "SKY FIGHTER", 1, 0xf4e3b0, 0x3a2f2a);
    },

    /** Burger Stop and the other counters: long awnings in orange and blue stripes, stalls with coloured roofs, tables and parasols, barrows. */
    cafes() {
      const stripes = (c: P, u: P, l: number, w: number, z0: number, z1: number, a: number, b: number) => {
        const n = Math.round(l / 0.9);
        for (let i = 0; i < n; i++) { const t = -l / 2 + (i * l) / n, t2 = t + l / n; sail([up(at(c, u, t, -w / 2), z0), up(at(c, u, t2, -w / 2), z0), up(at(c, u, t2, w / 2), z1), up(at(c, u, t, w / 2), z1)], i % 2 ? a : b); }
        for (const e of [-l / 2, 0, l / 2]) { rod(at(c, u, e, -w / 2), g, at(c, u, e, -w / 2), g + z0, 0.1, 0x6b4a33); rod(at(c, u, e, w / 2), g, at(c, u, e, w / 2), g + z1, 0.1, 0x6b4a33); }
      };
      stripes([23249.6, 12554], dir(-55), 14, 4, 3, 4.4, 0xe8823c, 0x5cc0d8);
      house([23253.2, 12556.6], dir(-55), 9, 3.4, 4.6, STONE, SLATE, "gable", 2, 160);
      board(23248.5, 12550, g + 4.6, "BURGER STOP", 1, 0xffe08a, 0x7a2f28);
      stripes([23240.6, 12536.8], dir(-12), 7, 2.6, 2.8, 3.8, 0x3f8ec8, 0xe86a8a);
      for (const [i, [x, y, deg, roof]] of [[23236, 12555.4, 8, 0xc9a478], [23225.5, 12530.4, 4, 0xc83a30], [23217, 12529.6, -3, 0x2f7f9a], [23266, 12533.4, -16, 0xd9a02c], [23207, 12567.5, 40, 0xc83a30], [23173, 12603.5, 0, 0x8a4fa8], [23186, 12616.8, 12, 0xc83a30], [23199.5, 12598.6, -72, 0x2f7f9a]].entries()) {
        const c: P = [x as number, y as number], u = dir(deg as number);
        box(...c, u, 3.2, 2, g, g + 2.5, { wall: Wall.OLD, roof: Roof.FLAT, wc: pick([CREAM, OCHRE, WHITE], hash(i, 4720)), rc: 0xb8a58c, seed: seedFor(4, 161 + i), floor: 2.5 });
        prism(rect(at(c, u, 0, -0.4), u, 3.8, 3), g + 2.7, g + 2.9, { roof: Roof.HIP, slope: 0.5, wc: roof as number, rc: roof as number });
        for (let j = -1.2; j <= 1.2; j += 0.8) turn(...at(c, u, j, -1.2), [[g + 1.9, 0.24], [g + 2.4, 0.14]], pick([0xd9482f, 0xf0c33c, 0x3f8ec8, 0x59a86a, 0xe86a9a], hash(i * 7 + Math.round(j * 5), 4721)));
        person(...at(c, u, 0.3, -2.2), 540 + i);
      }
      for (const [i, p] of ([[23245, 12560.6], [23247.8, 12564], [23256, 12552.6], [23199, 12613.5], [23195, 12601], [23231, 12533], [23264, 12572], [23209, 12526], [23204, 12590]] as P[]).entries()) {
        if (i % 3 === 0) parasol(p, pick([0xf8f4ea, 0xc8463a, 0x3f8ec8], hash(i, 4722))); else table(p, pick([0xf4f1ea, 0xc8463a], hash(i, 4723)), i);
        person(p[0] + 1.2, p[1] - 0.4, 560 + i);
      }
    },

    /** Sky Fighter: a white ring round a grey mast; its long arm, weighted at the short end, holds a spinning cage of seats on painted wings high up. */
    skyFighter() {
      const c: P = [23230.5, 12519.5];
      for (let i = 0; i < 28; i++) { const a = (i / 28) * 360; if (a > 250 && a < 292) continue; const [p, q] = arc(c, 11.6, a, a + 360 / 28, 1), d = Math.hypot(q[0] - p[0], q[1] - p[1]); box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, [(q[0] - p[0]) / d, (q[1] - p[1]) / d], d + 0.2, 1.4, g - 0.2, g + 1.3, plain(0xe9e6de, 0xf6f4ee, { neon: i % 4 === 0 ? 0xa06bff : undefined })); }
      // the mast
      const m: P = [23230.8, 12510.5], grey = 0x78828c;
      box(...m, [1, 0], 4.6, 4.6, g - 0.2, g + 1.4, plain(0x6d747c, 0x8a9198));
      for (const [e, f] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]]) { beam([m[0] + e, m[1] + f], 1.4, [m[0] + e * 0.6, m[1] + f * 0.6], 10, 0.3, grey); beam([m[0] + e, m[1] + f], 1.4, [m[0] - f * 0.8, m[1] + e * 0.8], 5.4, 0.12, grey); beam([m[0] - f * 0.8, m[1] + e * 0.8], 5.4, [m[0] + e * 0.6, m[1] + f * 0.6], 10, 0.12, grey); }
      box(...m, [1, 0], 2.6, 2.6, g + 10, g + 11.2, plain(grey, 0x9aa2aa));
      // the arm, raised out to the west, and its weight behind the mast
      const tip: P = [23218, 12515], tz = 15.5, tail: P = [23236.4, 12508.5], wz = 8, along: P = [(tip[0] - tail[0]) / 19.5, (tip[1] - tail[1]) / 19.5], side: P = [-along[1], along[0]];
      const on_ = (t: number, e: number): P => [tail[0] + (tip[0] - tail[0]) * t + side[0] * e, tail[1] + (tip[1] - tail[1]) * t + side[1] * e];
      for (const e of [-0.55, 0.55]) beam(on_(0, e), wz, on_(1, e), tz, 0.34, 0x8c96a0);
      for (let f = 0; f < 1; f += 0.09) beam(on_(f, -0.55), wz + (tz - wz) * f, on_(f + 0.045, 0.55), wz + (tz - wz) * (f + 0.045), 0.1, 0x8c96a0);
      box(...tail, along, 2.4, 2.8, g + wz - 1.4, g + wz + 0.8, plain(0x555d66, 0x6d757e));
      // the cage: a spindle across the end of the arm, curved hoops, a seat on a wing at the end of each
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.2832 + 0.3, r = 4.6, out = Math.cos(a) * r, p: P = [tip[0] + side[0] * out, tip[1] + side[1] * out + Math.sin(a) * 1.2], z = tz + Math.sin(a) * r, mid: P = [tip[0] + side[0] * out * 0.6, tip[1] + side[1] * out * 0.6 + Math.sin(a) * 0.7], mz = tz + Math.sin(a) * r * 0.6 + 1.1, col = [0xe8782c, 0x8a3f8c, 0xf0ece2, 0xd04470][i % 4];
        beam(tip, tz, mid, mz, 0.2, 0x8c96a0); beam(mid, mz, p, z - 0.2, 0.2, 0x8c96a0);
        box(...p, [1, 0], 2.6, 1.1, g + z - 0.55, g + z - 0.25, plain(col, col, { airy: true, neon: col })); box(p[0], p[1] + 0.2, [1, 0], 0.9, 0.5, g + z - 0.3, g + z + 0.6, plain(col, col, { airy: true }));
        turn(p[0] + 1.6, p[1], [[g + z - 0.7, 0.2], [g + z - 0.4, 0.55], [g + z - 0.1, 0.2]], i % 2 ? 0x3f8ec8 : 0xf4f1ea);
        riders([p[0] - 0.4, p[1] - 0.1], z - 0.2, 4400 + i); riders([p[0] + 0.45, p[1] - 0.1], z - 0.2, 4420 + i);
      }
      turn(...tip, [[g + tz - 0.9, 0.4], [g + tz, 1], [g + tz + 0.9, 0.4]], 0x555d66);
      for (const [i, p] of ([[23224, 12506], [23226.5, 12507.4], [23238, 12514], [23224, 12522]] as P[]).entries()) person(p[0], p[1], 580 + i);
    },

    /** Sky Walker's house: a glass drum under a broad stone cornice on two rough columns, a ribbed silver dome, the yellow kiosk and the stone house at its sides. */
    skyWalker() {
      const c: P = [23230.8, 12545], stone = 0xc9a878, cream = 0xd9bc8c;
      turn(...c, [[g - 0.5, 4.6], [g + 1.2, 4.6]], 0xa89880, Tex.STONE);
      turn(...c, [[g + 1.2, 4.3], [g + 4.8, 4.3]], 0x6b7c86, Tex.FLUTES);
      for (const h of [2.4, 3.6]) turn(...c, [[g + h, 4.38], [g + h + 0.14, 4.38]], 0xa8823f);
      turn(...c, [[g + 4.8, 5.8], [g + 5.3, 6], [g + 5.9, 6], [g + 6.1, 5.3], [g + 6.6, 5.2], [g + 6.8, 4.9]], cream);
      turn(...c, [[g + 6.8, 4.7], [g + 7.6, 4.55], [g + 8.8, 3.9], [g + 9.8, 2.8], [g + 10.4, 1.4], [g + 10.6, 0.5]], 0xc3c9d0, Tex.LEAD);
      turn(...c, [[g + 10.5, 0.45], [g + 11.3, 0.35], [g + 11.5, 0.1], [g + 13.2, 0.06]], 0x59616b);
      for (const a of [225, 315]) { const p: P = [c[0] + Math.cos((a * Math.PI) / 180) * 5.3, c[1] + Math.sin((a * Math.PI) / 180) * 5.3]; box(...p, dir(a), 1.1, 1.1, g - 0.5, g + 4.8, { wall: Wall.STONE, roof: Roof.FLAT, wc: stone, rc: cream }); }
      board(c[0], c[1] - 6.1, g + 4.2, "SKY WALKER", 1, 0xf4f1ea, 0x5a3f32);
      for (let i = 0; i < 24; i++) bar(up([c[0] + Math.cos(i * 0.2618) * 6.05, c[1] + Math.sin(i * 0.2618) * 6.05], 5.6), up([c[0] + Math.cos((i + 1) * 0.2618) * 6.05, c[1] + Math.sin((i + 1) * 0.2618) * 6.05], 5.6), 0.1, 0xd9bc8c, 0xffc878);
      house([23237, 12546.4], dir(-6), 4.6, 5.6, 6.6, stone, BROWN, "hip", 2, 170);
      house([23223.8, 12547.2], dir(14), 3.4, 3.4, 4, 0xe0b05a, PALE, "flat", 0, 171); dome(23223.8, 12547.2, g + 4.3, 1.4, 0xf2e8cc);
      box(c[0] + 3.2, c[1] - 5.6, [1, 0], 1, 1, g, g + 3.4, plain(0xa9b0b6, 0xc3c9ce)); box(c[0] + 3.2, c[1] - 6.12, [1, 0], 0.5, 0.1, g + 1, g + 2.8, plain(0x59d86a, 0x59d86a, { neon: 0x59ff7a }));
    },

    /** Uptown Loop: rust-orange iron, a car of seats on one column between two swinging arms with round weights. */
    uptownLoop() {
      const c: P = [23222.4, 12555.2], rust = 0xc8702f, dk = 0x9a5428, gold = 0xd9a63c;
      box(...c, [1, 0], 7, 5.4, g - 0.2, g + 0.7, plain(dk, 0xb2632e));
      box(...c, [1, 0], 1.3, 1.3, g + 0.7, g + 8.4, plain(rust, dk));
      for (const e of [-1, 1]) { const end: P = [c[0] + e * 3.6, c[1]]; beam([c[0], c[1] - 0.8], 8, [end[0], end[1] - 0.8], 12.6, 0.36, rust); turn(end[0], end[1] - 0.8, [[g + 11.6, 0.4], [g + 12.1, 1.15], [g + 13.1, 1.15], [g + 13.6, 0.4]], rust); turn(end[0], end[1] - 0.8, [[g + 13.55, 0.45], [g + 13.75, 0.45]], gold); }
      box(c[0], c[1] - 1.3, [1, 0], 5, 1.5, g + 6.2, g + 7, plain(rust, rust, { airy: true, neon: 0xff9a3c }));
      for (let i = -3; i <= 3; i++) { box(c[0] + i * 0.68, c[1] - 1, [1, 0], 0.5, 0.4, g + 7, g + 8.3, plain(0x34383f)); riders([c[0] + i * 0.68, c[1] - 1.5], 7, 4500 + i); }
      for (const e of [-1.6, 0, 1.6]) turn(c[0] + e, c[1] - 2.2, [[g + 6.1, 0.2], [g + 6.6, 0.62], [g + 7.1, 0.2]], gold);
      for (let i = 0; i < 5; i++) box(c[0] + 4 + i * 0.5, c[1] - 0.6, [1, 0], 0.5, 2.4, g, g + 2 - i * 0.36, plain(rust, gold));
    },

    /** The ropes course: a white steel frame of eight posts, two floors of planks and nets, a spiral stair. */
    ropesCourse() {
      const c: P = [23249, 12566.5], white = 0xf0f0ec, plank = 0xb08050, p = oct(c, 6);
      for (let i = 0; i < 8; i++) {
        const q = p[(i + 1) % 8];
        beam(p[i], 0, p[i], 10.4, 0.17, white); for (const h of [4.4, 8.2]) beam(p[i], h, q, h, 0.12, white); beam(p[i], 10.4, q, 10.4, 0.14, white); beam(p[i], 10.4, c, 10.4, 0.1, white);
        beam(p[i], 4.4, q, 8.2, 0.07, white); beam(p[i], 8.2, c, 8.2, 0.09, white);
      }
      beam(c, 0, c, 11.6, 0.26, white);
      for (const [a, z] of [[20, 4.4], [200, 4.4], [110, 8.2], [290, 8.2]] as const) { const u = dir(a); box(c[0] + u[0] * 3, c[1] + u[1] * 3, u, 4.6, 1.3, g + z, g + z + 0.25, plain(plank, 0xc29262, { airy: true })); riders([c[0] + u[0] * 3.4, c[1] + u[1] * 3.4], z + 0.25, 4600 + a); }
      for (let i = 0; i < 16; i++) { const u = dir(i * 45); box(c[0] + u[0] * 0.9, c[1] + u[1] * 0.9, u, 1.5, 0.7, g + i * 0.52, g + i * 0.52 + 0.16, plain(plank, 0x8a8c90, { airy: true })); }
    },

    /** Air Balloon Race: a timber drum with a grey mast and its ball, eight arms, a basket under a patchwork balloon on each, a pink fence. */
    balloonRace() {
      const c: P = [23266.5, 12579];
      turn(...c, [[g, 5], [g + 0.35, 5]], 0xb9a9a0);
      turn(...c, [[g + 0.35, 1.7], [g + 3.2, 1.6], [g + 3.5, 1.1]], 0x6e4a36, Tex.FLUTES);
      turn(...c, [[g + 3.5, 0.42], [g + 10.4, 0.34]], 0x7b848c);
      s.add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 10.4, 0.35], [g + 10.8, 0.85], [g + 11.4, 1], [g + 12, 0.85], [g + 12.4, 0.3]], tex: Tex.PLAIN, c: 0x8b949c, seed: 3, neon: 0xbfd8ff });
      const cols = [0xf2a02c, 0x23a6b4, 0xd84a9a, 0x8a4fa8, 0xf2c53d, 0x3f8ec8, 0xd9482f, 0x59a86a];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.2832 + 0.2, p: P = [c[0] + Math.cos(a) * 3.9, c[1] + Math.sin(a) * 3.9], lift = 0.3 + (i % 2) * 0.7, z = 3.4 + lift;
        beam(c, 3.9, p, z, 0.14, 0x6b737b);
        beam(p, lift + 0.3, p, z + 1.6, 0.07, 0xb9bec4);
        turn(p[0], p[1], [[g + lift + 0.2, 0.55], [g + lift + 0.6, 0.95], [g + lift + 1.15, 0.9]], cols[(i + 3) % 8]); turn(p[0], p[1], [[g + lift + 1.15, 0.97], [g + lift + 1.3, 0.97]], 0xd9b98a); riders(p, lift + 0.7, 4700 + i);
        s.add({ k: "lathe", x: p[0], y: p[1], prof: [[g + z + 1.4, 0.2], [g + z + 1.8, 0.35], [g + z + 2.5, 0.98], [g + z + 3.1, 1.08], [g + z + 3.6, 0.82], [g + z + 3.85, 0.15]], tex: Tex.PLAIN, c: cols[i], gores: [cols[i], cols[(i + 4) % 8], cols[(i + 2) % 8], 0xf4e6c8], seed: i, neon: cols[i] });
      }
      fence(c, 5.6, 0xe0408c, 20, 9);
    },

    /** Power Fall: the rust-red column of the drop tower with its eight-sided cap, the seats round it, and the stele with its name. */
    powerFall() {
      const c: P = [23286.6, 12550], red = 0xa84434;
      prism(oct(c, 3), g - 0.2, g + 0.8, { roof: Roof.FLAT, wc: 0xc9a478, rc: 0xd8bc98 });
      prism(oct(c, 0.9), g + 0.8, g + 15.4, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: red, rc: red });
      turn(...c, [[g + 15.2, 1], [g + 15.8, 1.9], [g + 17, 1.9], [g + 17.6, 1.1], [g + 17.9, 0.3]], red); turn(...c, [[g + 16.2, 1.96], [g + 16.5, 1.96]], 0xf2a44a);
      turn(...c, [[g + 8.6, 1.7], [g + 9.2, 1.7]], 0x3a3f49);
      for (let i = 0; i < 8; i++) { const a = i * 0.785; riders([c[0] + Math.cos(a) * 1.9, c[1] + Math.sin(a) * 1.9], 8.4, 4800 + i); }
      for (const e of [-1, 1]) beam([c[0] + e * 1.1, c[1]], 9.2, [c[0] + e * 0.9, c[1]], 15.4, 0.06, 0x3a3f49);
      box(c[0] + 1.2, c[1] - 3.4, [1, 0], 2.2, 0.6, g, g + 4.4, plain(0x8a4232, 0x9a5040));
      board(c[0] + 1.2, c[1] - 3.8, g + 2.4, "FALL", 1, 0xf4f1ea, 0x8a4232); board(c[0] + 1.2, c[1] - 3.8, g + 3.4, "POWER", 1, 0xf4f1ea, 0x8a4232);
    },

    /** Tagada: the riveted grey drum with its gears and name, the bowl of benches on top, steel stairs up both sides, two rose corner lodges under cream domes. */
    tagada() {
      const c: P = [23186.2, 12591.8], steel = 0x9aa0a6;
      turn(...c, [[g - 0.2, 4.7], [g + 2.6, 4.7]], steel, Tex.STONE);
      turn(...c, [[g + 2.6, 4.1], [g + 2.9, 4.6], [g + 3.9, 4.8], [g + 4.2, 4.3]], 0xc3c6c4);
      for (let i = 0; i < 24; i++) bar(up([c[0] + Math.cos(i * 0.2618) * 4.7, c[1] + Math.sin(i * 0.2618) * 4.7], 2.9), up([c[0] + Math.cos((i + 1) * 0.2618) * 4.7, c[1] + Math.sin((i + 1) * 0.2618) * 4.7], 2.9), 0.14, 0xb8332c, 0xff5a3c);
      turn(...c, [[g + 4.2, 3.9], [g + 4.3, 3.9]], 0x34383f);
      turn(...c, [[g + 4.31, 2.4], [g + 4.36, 2.4]], 0x2b4f8a); turn(...c, [[g + 4.37, 1.1], [g + 4.42, 1.1]], 0xb8332c);
      for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832, p: P = [c[0] + Math.cos(a) * 4.4, c[1] + Math.sin(a) * 4.4]; beam(p, 4.1, p, 5.3, 0.07, 0x6b737b); beam(p, 5.3, [c[0] + Math.cos(a + 0.35) * 4.4, c[1] + Math.sin(a + 0.35) * 4.4], 5.3, 0.07, 0x6b737b); if (i % 2) riders([c[0] + Math.cos(a) * 3.3, c[1] + Math.sin(a) * 3.3], 4.3, 4900 + i); }
      board(c[0], c[1] - 4.9, g + 2.9, "TAGADA", 2, 0xf4f4f0, 0x1c1f24);
      for (const e of [-1, 1]) {
        for (let i = 0; i < 6; i++) box(c[0] + e * (5.4 - i * 0.12), c[1] - 4 + i * 0.75, [1, 0], 1.6, 0.75, g, g + 0.45 * (i + 1), plain(0x8d959c, 0xb9c0c6));
        const t: P = [c[0] + e * 8, c[1] - 1.4];
        prism(rect(t, [1, 0], 3, 3.4), g - 0.5, g + 6, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xc47a7c, rc: 0xd9a878, seed: seedFor(0, 180), floor: 3 });
        box(...t, [1, 0], 3.5, 3.9, g + 6, g + 6.5, plain(0xd9a060, 0xd9a060)); dome(...t, g + 6.5, 1.3, 0xe9d8a8);
        turn(t[0], t[1] - 1.75, [[g + 3.9, 0.3], [g + 4.5, 0.6], [g + 5.1, 0.3]], 0xd9b45a);
      }
    },

    /** Twister: a small drop tower, a square grey mast with a ball, the ring of seats round it, a yellow fence; its ticket house has a barrel roof. */
    twister() {
      const c: P = [23179.6, 12561.8], grey = 0x78828c;
      box(...c, [1, 0], 1.1, 1.1, g - 0.2, g + 11, plain(grey, 0x8a949e));
      turn(...c, [[g + 11, 0.45], [g + 11.4, 0.9], [g + 12, 0.95], [g + 12.6, 0.6], [g + 12.9, 0.15]], 0x4f7378);
      turn(...c, [[g + 3.6, 1.5], [g + 4.2, 1.3]], 0xf2b52c); turn(...c, [[g + 5.6, 1.8], [g + 5.8, 1.8]], 0x2f343c);
      for (let i = 0; i < 8; i++) { const a = i * 0.785, p: P = [c[0] + Math.cos(a) * 1.7, c[1] + Math.sin(a) * 1.7]; beam(p, 3.9, p, 5.7, 0.08, 0x2f343c); riders(p, 4.2, 5000 + i); }
      fence(c, 3.6, 0xf2c02c, 14, 10);
      const h: P = [23174.4, 12570.4], u = dir(25);
      box(...h, u, 5.4, 4, g - 0.5, g + 4.6, { wall: Wall.OLD, roof: Roof.FLAT, wc: 0xdcb87c, rc: 0xb99a7a, seed: seedFor(2, 181), floor: 2.3 });
      prism(rect(h, u, 5.6, 3.4), g + 4.6, g + 5, { roof: Roof.VAULT, slope: 1.5, wc: 0xdcb87c, rc: 0xc9b4a4 });
      board(h[0] + 0.2, h[1] - 2.8, g + 2.8, "TWISTER", 1, 0xf2b52c, 0x3a3f49);
      for (const [i, p] of ([[23176, 12557], [23183.8, 12558.4], [23172, 12563]] as P[]).entries()) person(p[0], p[1], 600 + i);
    },

    /** Flying Carpet: a magenta carpet with a boy and a genie, slung between striped yellow and orange piers with onion domes and purple arms. */
    flyingCarpet() {
      const c: P = [23199.4, 12578.6], u = dir(-12), purple = 0x5a2f9a, magenta = 0xd02f8c, yellow = 0xf2c52c;
      box(...c, u, 9, 5, g - 0.2, g + 0.8, plain(0x2b3f9a, 0x3a52ae));
      for (const e of [-4.3, 4.3]) for (const f of [-2.3, 2.3]) {
        const p = at(c, u, e, f);
        for (let i = 0; i < 5; i++) box(...p, u, 1.1 - i * 0.05, 1.1 - i * 0.05, g + 0.8 + i * 1.2, g + 2 + i * 1.2, plain(i % 2 ? 0xe8662c : yellow));
        s.add({ k: "lathe", x: p[0], y: p[1], prof: [[g + 6.8, 0.45], [g + 7.3, 0.85], [g + 7.9, 0.75], [g + 8.5, 0.28], [g + 9.2, 0.07]], tex: Tex.PLAIN, c: yellow, gores: [yellow, 0xd63a30, 0xf4f1ea], seed: Math.round(e * f), neon: yellow });
      }
      for (const e of [-4.3, 4.3]) { beam(at(c, u, e, -2.3), 6.2, at(c, u, e, 2.3), 6.2, 0.24, purple); beam(at(c, u, e, 0), 6.2, at(c, u, e * 0.82, 0), 2.6, 0.26, purple); beam(at(c, u, e, 0), 6.2, at(c, u, e, 0), 10, 0.3, purple); box(...at(c, u, e, 0), u, 0.6, 1.8, g + 9.6, g + 10.6, plain(purple, 0x7a48c0, { airy: true, neon: 0xb070ff })); }
      // the carpet and its curled ends
      box(...c, u, 6.6, 3.4, g + 2.2, g + 2.7, plain(magenta, 0xe0489c, { neon: magenta }));
      for (const e of [-1, 1]) { box(...at(c, u, e * 3.5, 0), u, 0.6, 3.4, g + 2.5, g + 3.9, plain(magenta, yellow)); box(...at(c, u, e * 3.9, 0), u, 0.5, 3.4, g + 3.7, g + 4.1, plain(yellow, yellow)); }
      for (const b of [-1.2, 0.1, 1.4]) { box(...at(c, u, 0, b), u, 5.4, 0.5, g + 2.7, g + 3.6, plain(yellow, 0x2b7fb0, { airy: true })); for (const a of [-2, -0.7, 0.7, 2]) riders(at(c, u, a, b - 0.3), 2.9, 5100 + Math.round(a * 7 + b * 31)); }
      riders(at(c, u, -3.7, -0.4), 4.1, 5190); turn(...at(c, u, 3.7, 0.8), [[g + 4.1, 0.2], [g + 4.8, 0.65], [g + 5.6, 0.45], [g + 5.9, 0.15]], 0x2f86c8);
      for (const e of [-1, 1]) rod(at(c, u, -5.2, e * 3.2), g + 1, at(c, u, 5.2, e * 3.2), g + 1, 0.09, 0x2bb3b0);
    },

    /** Sky Dancers: a swing carousel under a white eight-sided top with rose seams, red chairs flying on their chains. */
    skyDancers() {
      const c: P = [23192.2, 12625.2];
      turn(...c, [[g, 3], [g + 0.5, 2.9]], 0xc9b4a4); turn(...c, [[g + 0.5, 0.75], [g + 5.4, 0.55]], 0xe9e2d4, Tex.FLUTES);
      s.add({ k: "lathe", x: c[0], y: c[1], prof: [[g + 5.2, 3.95], [g + 5.7, 4], [g + 6.6, 2.4], [g + 7.6, 0.5], [g + 8, 0.3], [g + 8.6, 0.08]], tex: Tex.PLAIN, c: 0xf4f1ea, gores: [0xf4f1ea, 0xe8a49a], seed: 7 });
      for (let i = 0; i < 24; i++) bar(up([c[0] + Math.cos(i * 0.2618) * 4, c[1] + Math.sin(i * 0.2618) * 4], 5.1), up([c[0] + Math.cos((i + 1) * 0.2618) * 4, c[1] + Math.sin((i + 1) * 0.2618) * 4], 5.1), 0.1, 0xe8a49a, 0xff9ab8);
      for (let i = 0; i < 12; i++) { const a = i * 0.5236, p: P = [c[0] + Math.cos(a) * 4.6, c[1] + Math.sin(a) * 4.6], q: P = [c[0] + Math.cos(a) * 3.6, c[1] + Math.sin(a) * 3.6]; beam(q, 5.1, p, 2.1, 0.05, 0xb9bec4); box(...p, dir((a * 180) / Math.PI), 0.55, 0.8, g + 1.8, g + 2.15, plain(0xc8342b, 0xd9483a)); riders(p, 2.1, 5200 + i); }
      fence(c, 5.2, 0xd9dcdb, 14, 10);
    },

    /** The crowns the satellite shows, clipped bushes in flower along the lanes, a few palms, lamps and people strolling. */
    greenery() {
      for (const [i, [x, y, thick]] of CROWNS.entries()) if (!blocked(x, y)) tree([x, y], 1.6 + thick * 0.45 + hash(i, 4729) * 0.5, hash(i, 4728) < 0.15 ? "pine" : "leaf", 3000 + i);
      for (const [i, p] of ([[23189.5, 12601], [23207, 12601], [23213, 12618], [23260, 12603], [23240, 12529], [23290, 12579]] as P[]).entries()) palm(p, 6.5 + hash(i, 4730) * 2.5, 3100 + i);
      hedge([[23172, 12598.5], [23180, 12597], [23188, 12599.5]], 0.7, 0.9, 3200); hedge([[23214, 12624], [23226, 12627], [23240, 12620], [23252, 12614]], 0.7, 0.9, 3300); hedge([[23218, 12535.5], [23232, 12537]], 0.6, 0.8, 3400);
      for (let i = 0; i < 46; i++) { const [l, w] = LANES[i % 2], j = i % (l.length - 1), f = hash(i, 4731), x = l[j][0] + (l[j + 1][0] - l[j][0]) * f, y = l[j][1] + (l[j + 1][1] - l[j][1]) * f, e = (hash(i, 4732) - 0.5) * w; if (i % 3 === 0) bush(x + w / 2 + 0.7, y, 0.8, 3500 + i); else person(x + e * 0.7, y + e * 0.4, 700 + i); }
      for (const p of [[23170, 12610], [23189, 12610], [23201, 12586], [23219, 12568.5], [23244, 12533], [23262, 12568.5], [23290, 12566], [23212, 12529]] as P[]) lamp(p, 4.2);
    },
  };

  function pyramidRoof(p: P[], z: number, slope: number, colour: number) { prism(p, g + z - 0.3, g + z, { wall: Wall.PLAIN, roof: Roof.HIP, slope, wc: colour, rc: colour }); }
}
