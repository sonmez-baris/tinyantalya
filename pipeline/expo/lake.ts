// The Expo lake as it stood at COP31: the channel under the long bridge, the floating tribune and the stage on the south shore, the seven
// regional gastronomy houses, the small amphitheatre, the tiled houses and the southern gardens. SPDO's aerial of November 2026,
// satellite and OpenStreetMap of summer 2026, photographs of 2016 for the looks of the houses and the stage.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, left, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

/** Along the highway, and across it towards the north. */
const U: P = [0.906, 0.423], N: P = [-0.423, 0.906];
const along = ([x, y]: P, a: number, b = 0): P => [x + U[0] * a + N[0] * b, y + U[1] * a + N[1] * b];

// ---- water: the south shore from the channel to the east end (the boardwalk's notches, the stage's peninsula), then the north shore back
const SOUTH: P[] = [[10476, 14008], [10497, 14008], [10505, 14006], [10530, 14017], [10537, 14020], [10539, 14026], [10546, 14024], [10581.5, 14039], [10586.5, 14051.5], [10600, 14047], [10640, 14064], [10647, 14061], [10689, 14078], [10727, 14095], [10726, 14102], [10727, 14111], [10731, 14120], [10734, 14128], [10749, 14138], [10760, 14140], [10771, 14140], [10782, 14137], [10796, 14127], [10800, 14124], [10820, 14136], [10840, 14146], [10862, 14155], [10882, 14161], [10900, 14171], [10913, 14174]];
const NORTH: P[] = [[10920, 14196], [10890, 14221], [10878, 14232], [10846, 14234], [10811, 14243], [10788, 14247], [10778, 14243], [10769, 14253], [10745, 14257], [10734, 14262], [10719, 14262], [10695, 14259], [10661, 14254], [10632, 14245], [10617, 14249], [10602, 14230], [10601, 14221], [10605, 14198], [10610, 14177], [10603, 14133], [10612, 14121], [10606, 14116], [10609, 14109], [10601, 14102], [10590, 14101], [10573, 14108], [10557, 14105], [10546, 14085], [10537, 14083], [10511, 14070], [10492, 14050]];
const LAKE: P[] = [...SOUTH, [10928, 14182], ...NORTH];
/** The boardwalk along the gastronomy street: its edge on the water is the first run of the south shore. */
const DECK_LAND: P[] = [[10648, 14056], [10630, 14053], [10612, 14046], [10600, 14040], [10584, 14037], [10578, 14030], [10550, 14017], [10533, 14012], [10505, 14001], [10497, 14003], [10478, 14003]];
const DECK: P[] = ccw([...SOUTH.slice(0, 12), ...DECK_LAND]);

// ---- roads and walks
const DRIVE: P[] = [[10474, 13957], [10502, 13957.5], [10517, 13959], [10550, 13966.5], [10588, 13978], [10612, 13989], [10633, 14003], [10665, 14029], [10695, 14063], [10720, 14074], [10752, 14086], [10776, 14097], [10789, 14104], [10818, 14116], [10828, 14124], [10848, 14128], [10868, 14132], [10900, 14141], [10929, 14153], [10949, 14162], [11005, 14185], [11056, 14209]];
const SHORE: P[] = [[10478, 13985], [10498, 13996], [10528, 14000], [10545, 14005], [10563, 14011], [10579, 14017], [10597, 14025], [10615, 14036], [10631, 14047], [10650, 14053], [10665, 14058], [10695, 14071], [10722, 14085], [10731, 14095], [10737, 14098]];
const WINDING: P[] = [[10665, 14027], [10681, 14010], [10693, 14003], [10705, 14004], [10716, 14008], [10724, 14016], [10741, 14043], [10757, 14061], [10763, 14068], [10771, 14071], [10781, 14072], [10788, 14070], [10799, 14056], [10808, 14051], [10817, 14051], [10826, 14053], [10828, 14074], [10827, 14099], [10831, 14115], [10828, 14124]];
/** Paths among the timber stalls south of the drive, and the one down to the fence. */
const BACK: P[][] = [[[10474, 13946], [10490, 13948], [10502, 13940], [10515, 13944], [10535, 13946], [10557, 13954], [10580, 13960]], [[10595, 13966], [10612, 13978], [10627, 13984], [10645, 13992], [10657, 14008], [10668, 14020]]];
const NORTHWALK: P[] = [[10497, 14060], [10511, 14076], [10535, 14090], [10550, 14110], [10575, 14115], [10592, 14108], [10598, 14135], [10598, 14170], [10600, 14200], [10598, 14222]], EASTWALK: P[] = [[10813, 14250], [10845, 14240], [10878, 14238], [10896, 14225], [10918, 14206]];

// ---- the stage on its peninsula and the floating tribune before it (outlines of OpenStreetMap)
const APRON: P[] = ccw([[10727, 14095], [10726, 14102], [10727, 14111], [10731, 14120], [10734, 14128], [10749, 14138], [10760, 14140], [10771, 14140], [10782, 14137], [10796, 14127], [10800, 14124], [10796, 14116], [10737, 14091]]);
const BACKWALL: P[] = [[10739, 14099], [10785, 14119]];
const RAFT = 1457914517, ROOF = { west: 556860357, east: 556860362, front: 556860365, mid: 556860353, cap: 556860356 };
/** Ring fountains on the water, placed off the aerial photograph. */
const JETS: P[] = [[10642, 14111], [10647, 14176], [10670, 14214], [10757, 14219], [10796, 14199], [10816, 14158]];

// ---- east of the stage
const DRUM = 556858113, DRUM_AT: P = [10884.5, 14097];
const TILED: [P, number][] = [[[10974.5, 14124.5], 0], [[11004, 14136.5], 1], [[11035, 14148], 2]];
const ISLE: P = [11014, 14118], LOOP: P[] = [[10965, 14101], [10988, 14111], [11002, 14113], [11006, 14122], [11016, 14127], [11025, 14124], [11034, 14126], [11056, 14137]];
/** The white-masted footbridge over the lake's east end. */
const BRIDGE: P[] = [[10910, 14151], [10913, 14171], [10920, 14203]];

/** Rows of market stalls: white flat roofs, brown counters at their backs (`side`). */
const STALLS: [P, number][] = [[[10666, 14055], 1], [[10670, 14056.8], 1], [[10674, 14058.6], 1], [[10684.6, 14063.3], 1], [[10688.6, 14065.1], 1], [[10692.6, 14067], 1], [[10723, 14082], 1], [[10726.6, 14086.4], 1], [[10689, 14049.6], -1], [[10685.6, 14046], -1], [[10682.3, 14042.4], -1], [[10679, 14038.8], -1], [[10675.8, 14035.2], -1], [[10490, 13950.4], -1], [[10494.4, 13950.4], -1], [[10498.8, 13950.6], -1], [[10798, 14120], 1], [[10802.4, 14122], 1]];
const DISCS: [P, number, number][] = [[[10718.4, 14066.6], 3, 0xb9c3cc], [[10712.7, 14062], 2.1, 0xd9b77a], [[10717.8, 14062], 1.6, 0xd6dad4], [[10706, 14057], 2.6, 0xaebac6], [[10710.4, 14058], 1.4, 0xd6dad4], [[10702, 14050.6], 2.6, 0xb9c3cc], [[10698.5, 14052.8], 1.4, 0xd9d3c0]];
/** Flat timber huts with dark roofs in the garden behind the houses. */
const HUTS = [556858107, 556858111, 556858118, 556858122, 556858124, 556858127];
const HOUSES: P[] = [[10493, 13968], [10516, 13973], [10542, 13977], [10566, 13988], [10605, 14001], [10626, 14018], [10654, 14034]];

const PALMS_AT: P[] = [[10508, 13992], [10524, 13996], [10549, 14000], [10566, 14006], [10587, 14014], [10603, 14022], [10627, 14036], [10640, 14044], [10735.5, 14088], [10751, 14095.5], [10765, 14101], [10779, 14107.5], [10794, 14113.5], [ISLE[0], ISLE[1]]];
/** Planted squares set in the paving: between houses and boardwalk, and behind the stage. */
const SQUARES: [P, number, number][] = [[[10508, 13992], 9, 5], [[10527, 13996], 8, 5], [[10549, 14001], 10, 6], [[10566, 14006], 7, 5], [[10587, 14014], 9, 5], [[10604, 14022], 8, 5], [[10627, 14035], 8, 5], [[10640, 14043], 6, 4], [[10735.5, 14088], 8, 6], [[10751, 14095], 8, 6], [[10765, 14101], 8, 6], [[10779, 14107], 8, 6], [[10794, 14113.5], 8, 6]];

/** The sides of a building that face the reader, from west to east: where they start, their way, their length. */
const fronts = (p: P[]) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b); return u[0] > 0.35 && l > 2.4 ? [{ a, u, l }] : []; });
/** Windows (or doors) in rows on those sides; some are lit at night. */
function windows(s: Stage, p: P[], z: number, rows: number, rise: number, w: number, h: number, colour: number, bay: number, frame?: number) {
  for (const { a, u, l } of fronts(p)) {
    const n = Math.max(1, Math.floor(l / bay));
    for (let k = 0; k < n; k++) for (let f = 0; f < rows; f++) {
      const t = (l * (k + 0.5)) / n, x = a[0] + u[0] * t + u[1] * 0.12, y = a[1] + u[1] * t - u[0] * 0.12, b = z + f * rise, lit = hash(Math.round(x * 7), Math.round(y * 5) + f, 911) < 0.4;
      if (frame !== undefined) s.box(x, y, u, w + 0.45, 0.14, b - 0.2, b + h + 0.2, s.plain(frame, frame, { airy: true }));
      s.box(x + u[1] * 0.08, y - u[0] * 0.08, u, w, 0.14, b, b + h, s.plain(colour, colour, { airy: true, neon: lit ? 0xffcf7a : undefined }));
    }
  }
}
/** A band of another colour round a building, on the sides that are seen; `neon`: a strip of light. */
function band(s: Stage, p: P[], b: number, t: number, c: number, neon?: number) {
  for (const { a, u, l } of fronts(p)) s.box(a[0] + u[0] * l / 2 + u[1] * 0.06, a[1] + u[1] * l / 2 - u[0] * 0.06, u, l, 0.14, b, t, s.plain(c, c, { airy: true, neon }));
}
/** Low walls along the edges of a flat roof. */
function parapet(s: Stage, p: P[], z: number, c: number, h = 0.7) { for (const q of thick([...p, p[0]], 0.6, false)) s.prism(ccw(q), z, z + h, s.plain(c)); }
/** A tiled roof with two slopes and white gable ends, its ridge along `u`. */
function gable(s: Stage, at: P, u: P, l: number, w: number, z: number, rise: number, tile: number, shade: number, wall: number) {
  const n = left(u);
  for (const e of [-1, 1]) {
    const k = (e * rise) / (w / 2), q = (a: number, b: number): P => [at[0] + u[0] * a + n[0] * b * e, at[1] + u[1] * a + n[1] * b * e];
    s.prism(ccw([q(-l / 2, 0), q(l / 2, 0), q(l / 2, w / 2), q(-l / 2, w / 2)]), z - 0.1, z + rise, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: wall, rc: e < 0 ? tile : shade, plane: [-k * n[0], -k * n[1], z + rise + k * (n[0] * at[0] + n[1] * at[1])] });
  }
}

/** The seven houses of the Turkish regions on the gastronomy street, west to east, each in its own country's manner. */
function houses(s: Stage) {
  const { prism, block, box, rod, turn, plain, outline, on, heightAt } = s, at = (id: number) => ccw(outline(id));
  if (!HOUSES.some(on)) return;
  const hip = (p: P[], z: number, c: number, eave = 0.5, slope = 0.42) => prism(offset(p, eave), z, z + 0.25, { roof: Roof.HIP, slope, wc: 0x6a4a34, rc: c });
  // the fronts towards the drive are floodlit under their eaves at night
  for (const [i, id] of [556858117, 556858109, 556858125, 556858115, 556858126, 556858120].entries()) { const p = at(id), g = heightAt(...HOUSES[i]); band(s, p, g + [3.3, 3, 2.9, 3.1, 2.8, 3.2][i], g + [3.45, 3.12, 3.02, 3.22, 2.92, 3.32][i], 0xc9a878, 0xffc870); }
  const chimney = (q: P, z: number, h: number) => { box(...q, U, 1.1, 1.1, z, z + h, plain(0xe9e4da, 0x8d8880)); turn(...q, [[z + h, 0.7], [z + h + 0.9, 0.08]], 0x5d6268); };
  // Black Sea: stone below, a white upper floor in a lattice of dark timber, deep eaves
  { const p = at(556858117), z = block(p, 3.6, 0xbdb3a2, 0x8d8880, { wall: Wall.STONE }), up = offset(p, 0.45);
    windows(s, p, z + 1, 1, 0, 1, 1.5, 0x3a2c24, 3.4); prism(up, z + 3.6, z + 7, plain(0xf2efe6)); band(s, up, z + 3.5, z + 3.85, 0x6a4a34); band(s, up, z + 5.2, z + 5.4, 0x6a4a34); band(s, up, z + 6.7, z + 7, 0x6a4a34);
    for (const { a, u, l } of fronts(up)) for (let t = 0; t <= l + 0.01; t += l / 6) box(a[0] + u[0] * t + u[1] * 0.14, a[1] + u[1] * t - u[0] * 0.14, u, 0.16, 0.14, z + 3.6, z + 7, plain(0x6a4a34, 0x6a4a34, { airy: true }));
    windows(s, up, z + 4.3, 1, 0, 0.9, 1.5, 0x4a3426, 4); hip(up, z + 7, 0xa8503a, 0.8); chimney([10497, 13972], z + 7.4, 3.4); }
  // Central Anatolia: an ochre house with a flat roof and timber cornices
  { const p = at(556858109), z = block(p, 6.8, 0xd3a86c, 0x6a6e74);
    band(s, p, z + 3.3, z + 3.7, 0x8a5a36); band(s, p, z + 6.4, z + 6.8, 0x8a5a36); parapet(s, p, z + 6.8, 0xc99a5e); windows(s, p, z + 0.9, 2, 3.3, 1, 1.6, 0x5a4030, 3.2, 0x9a6a42);
    box(10515, 13976, U, 4, 3.4, z + 6.8, z + 9, plain(0xb98255, 0x8a5a36)); turn(10519, 13970, [[z + 6.8, 0.9], [z + 8.2, 0.9]], 0xf4f4f0); }
  // Eastern Anatolia: rubble stone bound with timber
  { const p = at(556858125), z = block(p, 6.4, 0xab9c86, 0xc9bda8, { wall: Wall.STONE });
    for (const h of [2.4, 4.8]) band(s, p, z + h, z + h + 0.25, 0x74503a); parapet(s, p, z + 6.4, 0x9c8d78); windows(s, p, z + 0.8, 2, 3, 0.9, 1.4, 0x3f2f26, 2.8, 0x8a6a4a); box(10544, 13975, U, 5, 4, z + 6.4, z + 7.6, plain(0xbcb09a, 0x9a8f7e, { wall: Wall.STONE })); }
  // South-East: black basalt striped with white, a court under green roofs
  { const p = at(556858115), z = block(p, 6.6, 0x6f7074, 0x5f8f74);
    for (let h = 0.9; h < 6.4; h += 1.1) band(s, p, z + h, z + h + 0.22, 0xd9d6cf);
    windows(s, p, z + 3.6, 1, 0, 1.1, 1.9, 0x8a4a2a, 4.2, 0xe6e2d8); windows(s, p, z + 0.5, 1, 0, 1.2, 1.9, 0x34281f, 5.2, 0xe6e2d8);
    prism(offset(p, 0.5), z + 6.6, z + 6.85, { roof: Roof.HIP, slope: 0.28, wc: 0x55565a, rc: 0x629a80 }); box(10569, 13990, unit([10563, 13983], [10578, 13989]), 7, 5, z - 0.2, z + 0.1, plain(0xbcb6aa, 0xcfc9bc)); turn(10569, 13990, [[z, 1.4], [z + 0.6, 1.4]], 0x5fb0c4); }
  // Aegean: cream stone with towers and battlements, blue shutters
  { const p = at(556858126), z = block(p, 5.4, 0xe3d9c2, 0xd8cdb4, { wall: Wall.STONE });
    parapet(s, p, z + 5.4, 0xe3d9c2); windows(s, p, z + 0.8, 2, 2.6, 0.9, 1.3, 0x2f6fbf, 3, 0xf4f1ea);
    for (const [q, l, h] of [[[10597.5, 14001], 5, 8.6], [[10610, 14002], 4.2, 9.8], [[10603, 13994], 4, 7]] as [P, number, number][]) { const t = rect(q, unit([10593, 14001], [10610, 14011]), l, l); prism(t, z, z + h, { wall: Wall.STONE, wc: 0xded2b8, rc: 0xcfc3a8 }); windows(s, t, z + h - 2.2, 1, 0, 0.8, 1.2, 0x2f6fbf, 2.4); for (const c of t) box(...c, U, 0.9, 0.9, z + h, z + h + 0.9, plain(0xe3d9c2)); } }
  // Marmara: the white wooden house of Istanbul, a bay over the door, red tiles
  { const p = at(556858120), z = block(p, 7.2, 0xf6f4ef, 0xb2553d);
    band(s, p, z + 3.5, z + 3.8, 0xd9d4ca); windows(s, p, z + 0.9, 2, 3.4, 0.9, 1.8, 0x4a5a68, 2.6, 0xdcd8ce); hip(p, z + 7.2, 0xbb5238, 0.6, 0.45);
    const f = fronts(p).sort((a, b) => b.l - a.l)[0], q: P = [f.a[0] + f.u[0] * f.l / 2 + f.u[1] * 0.8, f.a[1] + f.u[1] * f.l / 2 - f.u[0] * 0.8], bay = rect(q, f.u, 6, 1.8);
    for (let k = -2; k <= 2; k++) rod([q[0] + f.u[0] * k * 1.45 + f.u[1] * 0.8, q[1] + f.u[1] * k * 1.45 - f.u[0] * 0.8], z, [q[0] + f.u[0] * k * 1.45 + f.u[1] * 0.8, q[1] + f.u[1] * k * 1.45 - f.u[0] * 0.8], z + 3.6, 0.12, 0xf6f4ef);
    prism(bay, z + 3.6, z + 6.8, plain(0xf6f4ef)); windows(s, bay, z + 4.3, 1, 0, 0.8, 1.8, 0x4a5a68, 1.6); hip(bay, z + 6.8, 0xbb5238, 0.4); chimney([10622, 14022], z + 8, 2.4); }
  // Mediterranean: two open timber galleries between stone ends under one broad roof
  { const c: P = [10654, 14034], u = unit([10642, 14030], [10658, 14046]), n = left(u), q = (a: number, b: number): P => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b];
    const z = Math.max(heightAt(...c), heightAt(...q(-9, -5))), l = 22, w = 11.5;
    prism(rect(c, u, l, w), z - 1, z + 0.4, plain(0xb7ab99, 0xc6a075)); prism(rect(q(0, w * 0.2), u, l - 2, w * 0.5), z, z + 7, plain(0x7a5238)); for (const e of [-1, 1]) prism(rect(q((e * (l - 3)) / 2, 0), u, 3, w), z, e < 0 ? z + 3.4 : z + 7, { wall: Wall.STONE, wc: 0xc3b7a3, rc: 0x8d8880 });
    prism(rect(c, u, l, w), z + 3.4, z + 3.7, plain(0x8a5a36, 0x8a5a36, { airy: true }));
    for (let k = 0; k <= 7; k++) { const w0 = q(-l / 2 + 0.4 + (k * (l - 0.8)) / 7, -w / 2 + 0.25); rod(w0, z, w0, z + 7, 0.2, 0x8a5a36); }
    for (const h of [4.7, 1.2]) rod(q(-l / 2, -w / 2 + 0.2), z + h, q(l / 2, -w / 2 + 0.2), z + h, 0.1, 0x8a5a36);
    hip(rect(c, u, l, w), z + 7, 0xa4462f, 1.2, 0.46); chimney(q(8, 2), z + 8, 2.6); }
}

/** The stage under its layered roofs, its back to the drive, and the tribune afloat before it with a footway across. */
function theatre(s: Stage) {
  const { prism, box, rod, turn, plain, outline, on, heightAt, rail, footbridge, rooms, lamp } = s;
  if (!on([10759, 14115]) && !on([10760, 14170])) return;
  const g = heightAt(10759, 14108), at = (id: number) => ccw(outline(id));
  // back of house: a long pale wall with doors and windows, lit at night
  { const [a, b] = BACKWALL, u = unit(a, b), p = ccw([a, b, [b[0] - u[1] * 4, b[1] + u[0] * 4], [a[0] - u[1] * 4, a[1] + u[0] * 4]]);
    prism(p, g - 1, g + 3.6, { wall: Wall.PLAIN, wc: 0xe9e2d6, rc: 0xcfc6b8 }); windows(s, p, g + 0.9, 1, 0, 1.5, 1.6, 0x4b5c69, 3.4); rooms(BACKWALL, g, 1, 3, 4, 0.5); }
  // the glazed house under the roofs
  { const h = [10759.5, 14110] as P, p = ccw(arc(h, 12.5, 24, 204, 18)); prism(p, g - 0.5, g + 4.6, { wall: Wall.CURTAIN, wc: 0x9fb4be, rc: 0xbfb6aa, floor: 4.6 }); }
  // the roofs, from the broad wings up to the small cap: dusty rose, pale pink, straw and mauve
  for (const [id, z, t, c, rim, glow] of [[ROOF.west, 4.8, 0.5, 0xd9b4ac, 0xf0ddd6, 0xff7a9a], [ROOF.east, 4.8, 0.5, 0xd9b4ac, 0xf0ddd6, 0xff7a9a], [ROOF.front, 5.9, 0.55, 0xeeded8, 0xf9efea, 0xffc0a8], [ROOF.mid, 6.9, 0.55, 0xecdfb4, 0xf8f0d6, 0xffc860], [ROOF.cap, 7.8, 0.5, 0xbba6ae, 0xd9ccd2, 0xc080ff]]) {
    const p = at(id); prism(p, g + z, g + z + t, { roof: Roof.PLAIN, wc: rim, rc: c });
    for (const q of thick([...p, p[0]], 0.45, false)) prism(ccw(q), g + z + t, g + z + t + 0.18, plain(rim, rim, { neon: glow }));
    for (let i = 0; i < p.length; i += 2) rod(p[i], g - 0.3, p[i], g + z, 0.16, 0xe9ebea);
  }
  turn(10761, 14111, [[g + 8.3, 2.2], [g + 9, 1.2], [g + 9.4, 0.1]], 0xc9aab6);
  // the railing round the peninsula, lamps along it
  const shore: P[] = [[10728.4, 14096], [10727.6, 14102], [10728.4, 14111], [10732, 14119], [10735.4, 14126.8], [10749.4, 14136.5], [10760, 14138.6], [10771, 14138.6], [10781.4, 14135.8], [10795, 14126]];
  rail(shore, 0xf4f1ea, 0.07); walk(shore, 11, 5, (x, y) => lamp([x, y], 4));
  // the tribune: a dark curved deck on pontoons with a white kerb, the nozzle rings of the water show on it
  { const p = at(RAFT), z = heightAt(10755, 14168); prism(p, z - 0.3, z + 0.7, { wall: Wall.PLAIN, wc: 0x2f4a6a, rc: 0x2b3238, roof: Roof.PLAIN });
    for (const q of thick([...p, p[0]], 0.55, false)) prism(ccw(q), z + 0.7, z + 1.05, plain(0xf4f6f4, 0xf4f6f4, { neon: 0x58c8ff }));
    for (const [x, y] of [[10713.5, 14148], [10736.7, 14166], [10765, 14170.6]]) { for (const q of thick([...arc([x, y], 3, 0, 330, 11), [x + 3, y]], 0.3, false)) prism(ccw(q), z + 0.7, z + 0.82, plain(0x8a949a)); turn(x, y, [[z + 0.7, 0.7], [z + 1.1, 0.5]], 0x9aa4aa); for (let k = 0; k < 3; k++) box(x, y, [Math.cos(k * 1.05), Math.sin(k * 1.05)], 6, 0.18, z + 0.7, z + 0.78, plain(0x7d878d, 0x7d878d, { airy: true })); }
    const nozzles: P[] = [[10696, 14129], [10705, 14145], [10722, 14158], [10745, 14167.5], [10772, 14171], [10794, 14167]]; walk(nozzles, 3.2, 1, (x, y) => turn(x, y, [[z + 0.7, 0.2], [z + 1.1, 0.14]], 0xaab4ba)); }
  footbridge([10752, 14137], [10742, 14158], 2.2, 0.35, 0xd9d4ca, 0xf4f4f0);
}

/** The small amphitheatre: a round glazed house under a low pale cap, stone steps round its south side. */
function drum(s: Stage) {
  const { prism, rod, turn, plain, outline, on, heightAt, seats } = s;
  if (!on(DRUM_AT)) return;
  const p = ccw(outline(DRUM)), [x, y] = DRUM_AT, g = heightAt(x, y), inner = offset(p, -0.9);
  prism(inner, g - 0.6, g + 5.4, { wall: Wall.GLASS, wc: 0xd9dee0, rc: 0xe9e6de, floor: 5.4 });
  for (let i = 0; i < p.length; i += 2) rod(p[i], g - 0.3, p[i], g + 5.6, 0.2, 0xf4f4f0);
  prism(p, g + 5.4, g + 6.2, { wc: 0xf6f4ee, rc: 0xf0ede4 });
  for (const q of thick([...p, p[0]], 0.3, false)) prism(ccw(q), g + 6.2, g + 6.35, plain(0xf6f4ee, 0xf6f4ee, { neon: 0x9fd0ff }));
  for (const q of arc(DRUM_AT, 26.6, 195, 385, 8)) s.lamp(q, 4);
  turn(x, y, [[g + 6.2, 13.8], [g + 7.4, 11.5], [g + 8.4, 7.5], [g + 9, 3], [g + 9.15, 0.1]], 0xf4f0e6);
  // the cap's two halves: a ridge across, ribs running up to it from the north-west
  const u: P = [0.86, 0.51], n = left(u);
  for (let k = -4; k <= 4; k++) { const a = k * 2.8, h = Math.sqrt(13.4 * 13.4 - a * a); rod([x + u[0] * a + n[0] * 1.5, y + u[1] * a + n[1] * 1.5], g + 9.2 - Math.abs(k) * 0.3, [x + u[0] * a + n[0] * h, y + u[1] * a + n[1] * h], g + 6.6, 0.16, 0xaaa8a2); }
  rod([x - u[0] * 12.6, y - u[1] * 12.6], g + 7.3, [x, y], g + 9.3, 0.22, 0xd9d2c2); rod([x, y], g + 9.3, [x + u[0] * 12.6, y + u[1] * 12.6], g + 7.3, 0.22, 0xd9d2c2);
  // seats on the outside, from west round by the south to north-east, two gangways
  seats(DRUM_AT, 17.6, 25.5, 192, 262, 6, 0xc9bca8, 0.36); seats(DRUM_AT, 17.6, 25.5, 268, 322, 6, 0xc9bca8, 0.36); seats(DRUM_AT, 17.6, 25.5, 328, 392, 6, 0xc9bca8, 0.36);
  for (const a of [265, 325]) { const t = (a * Math.PI) / 180, v: P = [Math.cos(t), Math.sin(t)]; s.box(x + v[0] * 21.5, y + v[1] * 21.5, v, 8, 1.6, g - 0.3, g + 0.2, plain(0xe9e4da)); }
}

/** The three tiled houses by the eastern fence, glazed links between them. */
function tiled(s: Stage) {
  const { block, prism, plain, on } = s;
  for (const [c, i] of TILED) {
    if (!on(c)) continue;
    const u = unit([10960, 14127], [10983, 14137]), p = rect(c, u, 25, 15.4), z = block(p, 4.6, 0xf1ede4, 0xb2553d);
    band(s, p, z - 0.2, z + 0.6, 0xc9b9a0); windows(s, p, z + 1, 1, 0, 1.2, 2, 0x4a5a68, 3.1, 0xdcd6c8); band(s, p, z + 4.2, z + 4.6, 0xd9d0c0);
    gable(s, c, u, 26.4, 17, z + 4.6, 3.6, 0xb4563c, 0x94503e, 0xf1ede4);
    if (i < 2) { const q: P = [(c[0] + TILED[i + 1][0][0]) / 2, (c[1] + TILED[i + 1][0][1]) / 2]; prism(rect(q, u, 8, 8), z - 0.5, z + 3.4, { wall: Wall.GLASS, roof: Roof.GLASSHOUSE, wc: 0x9fb4be, rc: 0x8fa2ac }); }
    if (i !== 1) s.box(c[0] + u[0] * 4, c[1] + u[1] * 4, u, 2.2, 1.6, z + 6.4, z + 8, plain(0xe9e6de, 0xf4f4f0));
    band(s, p, z + 3.7, z + 3.85, 0xd9d0c0, 0xffd48a); s.lamp([c[0] - u[1] * 12, c[1] + u[0] * 12], 4);
  }
}

/** The footbridge over the lake's east end: a glass deck hung from two white frames. */
function bridge(s: Stage) {
  const { box, rod, plain, on, heightAt, lamp } = s, [a, b, c] = BRIDGE;
  if (!on(b)) return;
  const z = heightAt(...a), deck = (p: P, q: P, za: number, zb: number) => {
    const u = unit(p, q), n = left(u), l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.ceil(l / 1.6);
    for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, h = za + (zb - za) * t; box(x, y, u, l / m + 0.06, 3.6, h - 0.25, h, plain(0xdfe4e4, k % 4 ? 0x7fb4b8 : 0xc9d4d4)); for (const e of [-1.8, 1.8]) box(x + n[0] * e, y + n[1] * e, u, l / m + 0.06, 0.14, h, h + 1.05, plain(0xf4f6f4, 0xf4f6f4, { airy: true })); }
  };
  deck(a, b, z + 0.2, z + 2); deck(b, c, z + 2, z + 2);
  const u = unit(b, c), n = left(u), span = Math.hypot(c[0] - b[0], c[1] - b[1]);
  for (const e of [-1.9, 1.9]) box((b[0] + c[0]) / 2 + n[0] * e, (b[1] + c[1]) / 2 + n[1] * e, u, span, 0.16, z + 1.75, z + 1.95, plain(0xf4f6f4, 0xf4f6f4, { neon: 0x9fe0ff }));
  for (const [m, dir] of [[b, 1], [c, -1]] as [P, number][]) {
    const top: P = [m[0], m[1]];
    for (const e of [-3.6, 3.6]) rod([m[0] + n[0] * e, m[1] + n[1] * e], z - 0.5, top, z + 12, 0.5, 0xf8f8f6);
    rod([m[0] - n[0] * 2.4, m[1] - n[1] * 2.4], z + 4.6, [m[0] + n[0] * 2.4, m[1] + n[1] * 2.4], z + 4.6, 0.3, 0xf8f8f6);
    for (const t of [0.14, 0.28, 0.42]) for (const e of [-1.8, 1.8]) rod(top, z + 12, [m[0] + u[0] * span * t * dir + n[0] * e, m[1] + u[1] * span * t * dir + n[1] * e], z + 3, 0.1, 0xf4f4f2);
    for (const e of [-1.8, 1.8]) rod(top, z + 12, [m[0] - u[0] * 9 * dir + n[0] * e, m[1] - u[1] * 9 * dir + n[1] * e], z + 0.3, 0.1, 0xf4f4f2);
    lamp([m[0] + n[0] * 2.8, m[1] + n[1] * 2.8], 4);
  }
}

export const lake: Resort = {
  name: "lake", zone: ZONES.lake,
  // the second sheet overlaps the canal's mouth under the wooden bridge; the kerb is drawn along the shores only
  pools: [{ p: ccw(LAKE), c: C.POND, rim: 0 }, { p: ccw([[10492, 14050], [10484, 14050], [10470, 14010.5], [10476, 14008]]), c: C.POND, rim: 0 }],
  lots: [{ l: [[10972, 14105.5], [10992, 14114]], full: 0.45 }, { l: [[11037, 14132], [11054, 14139]], full: 0.5 }],
  edges: [
    // the summit's perimeter along the highway, and hedges by the eastern drive
    { l: [[10502, 13872.5], [10562, 13900.5], [10946, 14083.5], [11087, 14140.5]], kind: "fence", h: 2.4, c: 0x8a9298 },
    { l: [[10944, 14156], [10975, 14170], [11002, 14182]], kind: "hedge", h: 0.9, w: 2 }, { l: [[10974, 14100], [10996, 14109]], kind: "hedge", h: 0.8, w: 1.4 }, { l: [[11038, 14126], [11056, 14133.5]], kind: "hedge", h: 0.8, w: 1.4 },
  ],
  lamps: [DRIVE.map(p => along(p, 0, 4.3)), DRIVE.slice(0, 17).map(p => along(p, 0, -4.3)), SHORE.map(p => along(p, 0, -2.2)), WINDING.map(p => along(p, 1.9, 0.9)), NORTHWALK, EASTWALK, [[10588, 13977], [10610, 13920]], DECK_LAND, [[10968, 14101], [10998, 14113], [11022, 14127], [11054, 14137]], [[10862, 14104], [10852, 14130]], [[10996, 14142], [11040, 14170]]],
  palms: PALMS_AT,
  palmRows: [[[10484, 13981], [10497, 13988]], [[10960, 14174], [11000, 14191]]],
  tree: (x, y, r, k) => (y > 14140 && x > 10930 ? (k < 0.45 ? "palm" : k < 0.75 ? "pine" : "leaf") : x < 10660 && y < 13950 ? (k < 0.75 ? "pine" : "leaf") : k < 0.1 && r < 3 ? "palm" : k < 0.45 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    // lawns everywhere the gardens are
    paint(ccw(ZONES.lake), C.LAWN);
    // the gastronomy street: beige paving from the drive to the boardwalk, planted squares, narrow rills of water
    paint(ccw([[10476, 13960], [10517, 13961], [10550, 13969], [10588, 13982], [10633, 14008], [10662, 14032], [10666, 14046], [10648, 14056], ...DECK_LAND.slice(1), [10476, 13996]]), C.KORDON);
    paint(ccw([[10482, 13990], [10540, 14006], [10600, 14030], [10645, 14049], [10640, 14054], [10596, 14036], [10548, 14015], [10505, 13998], [10480, 13997]]), C.PAVE);
    for (const p of [[[10481, 13998], [10503, 13999.5], [10500, 14001.5], [10481, 14001]], [[10508, 14000.5], [10532, 14010.5], [10530, 14003]], [[10540, 14008], [10550, 14015], [10576, 14027], [10578, 14020], [10560, 14012]], [[10585, 14028], [10586, 14035], [10598, 14037.5], [10610, 14043], [10610, 14036]], [[10618, 14042], [10616, 14046], [10630, 14051.5], [10636, 14051]]] as P[][]) paint(ccw(p), C.LAWN);
    for (const [q, l, w] of SQUARES) { paint(rect(q, U, l, w), C.BRICKS); paint(rect(q, U, l - 1.2, w - 1.2), C.BEDS); }
    for (const q of [[10516, 13995], [10558, 14006], [10596, 14020], [10634, 14040]] as P[]) paint(rect(q, U, 9, 1.3), C.WATER);
    paint(DECK, C.DECK);
    // the drive, the road down to the fence with its turning yard
    way(DRIVE, 7, C.TARMAC); way([[10588, 13977], [10592, 13962], [10606, 13950], [10612, 13935], [10618, 13915]], 6, C.TARMAC); paint(ccw([[10598, 13948], [10606, 13962], [10618, 13962], [10624, 13950], [10612, 13940]]), C.KORDON);
    way([[10612, 13933], [10603, 13924]], 4, C.KORDON);
    // walks
    way(SHORE, 3.4, C.KORDON); way(WINDING, 3, C.KORDON); for (const l of BACK) way(l, 2.6, C.KORDON); way(NORTHWALK, 3, C.KORDON); way(EASTWALK, 3, C.KORDON);
    way([[10520, 13952], [10524, 13943]], 2.2, C.KORDON); way([[10548, 13958], [10543, 13946]], 2.2, C.KORDON); way([[10575, 13970], [10567, 13952]], 2.2, C.KORDON); way([[10630, 13992], [10634, 13983]], 2.2, C.KORDON); way([[10664, 14015], [10661, 14002]], 2.2, C.KORDON);
    for (const q of HOUSES) way([q, [q[0] - 4, q[1] + 16]], 3, C.KORDON);
    // the stall rows' yards, the stair to the parasols, the square by the teal pavilion
    paint(ccw([[10694, 14048], [10704, 14046], [10722, 14060], [10732, 14074], [10722, 14072], [10700, 14058]]), C.KORDON); paint(rect([10701, 14033], U, 14, 11), C.KORDON);
    paint(ccw([[10736, 14066], [10752, 14073], [10757, 14082], [10742, 14078], [10733, 14074]]), C.PLAZA); paint(rect([10744, 14071], U, 17, 10), C.PLAZA);
    // the stage's peninsula and the paved yard behind its wall
    paint(APRON, C.PLAZA); paint(ccw(arc([10760, 14112], 20, 24, 204, 24)), C.TERRACE); paint(ccw(arc([10760, 14112], 13.5, 24, 204, 24)), C.MARBLE);
    paint(ccw([[10729, 14092], [10737, 14098], [10785, 14119], [10800, 14124], [10806, 14116], [10789, 14106], [10752, 14089], [10736, 14081]]), C.PLAZA);
    for (const [q, l, w] of SQUARES.slice(8)) { paint(rect(q, U, l, w), C.BRICKS); paint(rect(q, U, l - 1.4, w - 1.4), C.LAWN); }
    // the amphitheatre's ring walk, its ways to the drive, beds in the forecourt
    paint(arc(DRUM_AT, 26.4, 185, 400, 30).concat([DRUM_AT]), C.KORDON); paint(ccw(arc(DRUM_AT, 17.4, 0, 345, 30)), C.PLAZA);
    way([[10831, 14115], [10849, 14112], [10862, 14104], [10868, 14095]], 3.4, C.KORDON); way([[10890, 14113], [10896, 14130], [10900, 14141]], 4, C.KORDON); way([[10852, 14113], [10852, 14130]], 3, C.KORDON); way([[10880, 14070], [10880.5, 14080]], 2.4, C.KORDON);
    for (const [q, r] of [[[10842, 14121], 6], [[10858, 14123], 5], [[10880, 14127], 4.5]] as [P, number][]) { paint(curve([[q[0] - r, q[1]], [q[0], q[1] - r * 0.6], [q[0] + r, q[1] + 1], [q[0] + 1, q[1] + r * 0.6]], 4), C.BEDS); }
    paint(rect([10835, 14078], [0.03, 1], 40, 9), C.KORDON);
    // the bridge's landings
    way([[10906, 14143], [10910, 14153]], 4.5, C.KORDON); paint(rect([10921, 14206], U, 7, 6), C.KORDON);
    // the little terrace and the white landing steps on the north shore of the western arm
    paint(rect([10529, 14089], [0.86, 0.5], 12, 6), C.DECK);
    // rocks along the eastern shore
    way([[10866, 14157], [10884, 14163], [10901, 14173], [10910, 14176]], 2.6, C.SCREE); way([[10826, 14240], [10878, 14235], [10894, 14222], [10916, 14200]], 3, C.SCREE);
    // the tiled houses: their pale forecourt and steps, the loop with its bays and planted round
    paint(ccw([[10981, 14138], [10992, 14140], [11000, 14149], [11014, 14151], [11022, 14157], [11046, 14164], [11036, 14176], [11018, 14183], [11006, 14180], [11003, 14163], [10990, 14158], [10978, 14146]]), C.PLAZA);
    paint(ccw([...arc([11003, 14139], 17, 35, 155, 14), ...arc([11003, 14139], 11, 35, 155, 14).reverse()]), C.STEPS);
    paint(ccw([[10962, 14098], [10972, 14095], [11000, 14107], [11000, 14117], [10988, 14118], [10970, 14110]]), C.TARMAC); paint(ccw([[11028, 14122], [11042, 14124], [11060, 14135], [11055, 14143], [11034, 14134]]), C.TARMAC);
    way(LOOP, 6, C.TARMAC); paint(arc(ISLE, 10.5, 0, 345, 24), C.TARMAC); paint(arc(ISLE, 6, 0, 345, 24), C.LAWN); ring(arc(ISLE, 6, 0, 345, 24), 0.8, C.RIM);
    way([[10996, 14140], [10984, 14150], [10960, 14152], [10952, 14162]], 3, C.KORDON); way([[11040, 14170], [11056, 14186], [11058, 14200]], 3.4, C.KORDON);
    // flower beds along the eastern drive
    for (const [a, b] of [[[10720, 14081], [10735, 14087]], [[10912, 14152], [10928, 14159]], [[10955, 14171], [10995, 14188]]] as P[][]) way([a, b], 1.6, C.BEDS);
    way(LAKE, 1.8, C.RIM);
  },

  shapes(s) {
    const { prism, box, rod, turn, plain, block, slats, table, parasol, rail, on, heightAt, outline, tree, palm, lamp, crowd, fountain, person, clear, classAt } = s;
    houses(s); theatre(s); drum(s); tiled(s); bridge(s);
    // ---- the boardwalk: a red-brown railing over the water, tables under white and blue umbrellas
    { const edge = SOUTH.slice(1, 12).map(([x, y]): P => [x + 0.25, y - 0.6]); rail(edge, 0x8a3e2a, 0.08);
      walk(edge, 6.4, 3, (x, y, dx, dy, at) => { const q: P = [x + dy * 2.6, y - dx * 2.6]; if (!on(q)) return; const k = Math.round(at); parasol(q, hash(k, 931) < 0.55 ? 0xf6f5f0 : 0x3f86c8, 1.6); if (hash(k, 932) < 0.8) table([q[0] + dx * 1.5, q[1] + dy * 1.5], 0xf4f1ea, k); if (hash(k, 933) < 0.6) person(q[0] - dx * 1.2, q[1] - dy * 1.2, k + 7100); }); }
    // ---- market stalls
    for (const [q, side] of STALLS) {
      if (!on(q)) continue;
      const z = heightAt(...q);
      box(...along(q, 0, side * 1.1), U, 3.4, 0.9, z, z + 1.2, plain(0x7a4e32, 0x9a6a42, { neon: 0xffb860 })); box(...along(q, 0, side * 1.6), U, 4, 0.2, z, z + 2.5, plain(0x6a442c));
      for (const e of [-1.8, 1.8]) rod(along(q, e, -side * 1.4), z, along(q, e, -side * 1.4), z + 2.5, 0.1, 0xd9d4ca);
      prism(rect(q, U, 4.1, 3.6), z + 2.5, z + 2.8, plain(0xf2ede0, 0xf6f2e6));
    }
    // ---- big round parasols, the slatted stair beside them, the white pergola in the trees
    for (const [q, r, c] of DISCS) { if (!on(q)) continue; const z = heightAt(...q); turn(...q, [[z, 0.14], [z + 2.9, 0.14]], 0xd9dcdb); turn(...q, [[z + 2.7, r], [z + 2.95, r * 0.96], [z + 3.35, 0.15]], c); table([q[0] + 1, q[1] - 0.6], 0xf4f1ea, r); }
    walk([[10705, 14049.6], [10713, 14058], [10728.5, 14071.5]], 1.2, 0.4, (x, y, dx, dy) => { if (!on([x, y])) return; const z = heightAt(x, y); box(x, y, [-dy, dx], 3.8, 0.7, z, z + 0.45, plain(0xcbb896, 0xe6d8bc)); box(x - dy * 1.9, y + dx * 1.9, [dx, dy], 1.25, 0.25, z, z + 1, plain(0x8a5a3c)); box(x + dy * 1.9, y - dx * 1.9, [dx, dy], 1.25, 0.25, z, z + 1, plain(0x8a5a3c)); });
    slats(rect([10701, 14033], U, 10, 8), 3, 0xf1eee6, 1.6);
    // ---- the teal pavilion behind the stage, the little green-roofed kiosk, the curved white pergola by the amphitheatre's walk
    if (on([10744, 14071])) { const p = rect([10744, 14071], U, 13, 6.4), z = block(p, 3.4, 0x9fc4c2, 0x3f9c95, { wall: Wall.GLASS }); prism(offset(p, 0.5), z + 3.4, z + 3.7, { roof: Roof.HIP, slope: 0.18, wc: 0xf4f4f0, rc: 0x49a89e, neon: 0x2a7a72 }); }
    if (on([10798.5, 14095.5])) { const p = rect([10798.5, 14095.5], [0.95, 0.31], 8.4, 8), z = block(p, 3.2, 0xeee9dd, 0x9ab59c); windows(s, p, z + 0.5, 1, 0, 1, 2, 0x4a5a68, 2.8); prism(offset(p, 0.6), z + 3.2, z + 3.45, { roof: Roof.HIP, slope: 0.3, wc: 0xf4f1ea, rc: 0x9fbaa0 }); }
    { const l: P[] = [[10832.5, 14058], [10831, 14068], [10830.8, 14080], [10832, 14090], [10836, 14098]]; for (const q of thick(l, 1.2, false)) prism(ccw(q), heightAt(10831, 14078) - 0.5, heightAt(10831, 14078) + 1.3, plain(0xf1eee6));
      walk(l, 3, 1, (x, y, dx, dy) => { if (!on([x, y])) return; const z = heightAt(x, y), w: P = [x + dy * 3.6, y - dx * 3.6]; rod(w, z, w, z + 2.8, 0.12, 0xf4f4f0); rod([x, y], z + 1.3, w, z + 2.8, 0.14, 0xf4f4f0); }); }
    // ---- the white slatted shelter on the eastern shore
    slats(rect([10848, 14147], unit([10840, 14143], [10856, 14151]), 17, 4), 2.8, 0xf4f4f0, 1.3);
    // ---- white steps with side walls down into the water from the north shore
    if (on([10584, 14101])) { const top: P = [10581, 14108], u = unit(top, [10588, 14094]), n = left(u), z = heightAt(...top);
      for (let k = 0; k < 9; k++) box(top[0] + u[0] * k * 1.7, top[1] + u[1] * k * 1.7, n, 3.6, 1.75, z - 0.4, z + 1.2 - k * 0.12, plain(0xd9d4c8, k % 2 ? 0xe9e6de : 0xf6f4ee));
      for (const e of [-2.1, 2.1]) box(top[0] + u[0] * 6.8 + n[0] * e, top[1] + u[1] * 6.8 + n[1] * e, u, 15.4, 0.55, z - 0.4, z + 1.5, plain(0xf6f4ee));
      box(top[0] + u[0] * 15.8, top[1] + u[1] * 15.8, n, 6, 3.4, z - 0.4, z + 0.5, plain(0xd9d4c8, 0xf1eee6)); }
    // ---- timber huts in the back garden
    for (const id of HUTS) { const p = ccw(outline(id)); if (!on(p[0])) continue; const z = block(p, 3, 0x8a6248, 0x5b4c44); prism(offset(p, 0.6), z + 3, z + 3.25, plain(0x6a5a50, 0x5e5048)); windows(s, p, z + 0.3, 1, 0, 1.1, 2.1, 0x3a2c24, 3.4); }
    // ---- the lake: ring fountains, jets, the jetty with its square head, a boat
    for (const q of JETS) {
      if (!on(q)) continue;
      const z = heightAt(...q);
      for (const p of thick([...arc(q, 2.6, 0, 330, 11), [q[0] + 2.6, q[1]]], 0.5, false)) prism(ccw(p), z, z + 0.3, plain(0xdff2f2, 0xf4fbfb, { neon: 0x6fe0e8 }));
      for (let k = 0; k < 6; k++) { const a = k * 1.047, w: P = [q[0] + Math.cos(a) * 1.5, q[1] + Math.sin(a) * 1.5]; rod(w, z + 0.1, [q[0] + Math.cos(a) * 0.3, q[1] + Math.sin(a) * 0.3], z + 2.2, 0.1, 0xe2f7fb); }
      turn(...q, [[z, 0.3], [z + 2.6, 0.22], [z + 3.2, 0.05]], 0xf0fcfd);
    }
    for (const q of [[10726, 14207], [10640, 14144], [10836, 14195]] as P[]) fountain(q, 1.6);
    if (on([10640, 14230])) {
      const z = heightAt(10640, 14240) + 0.5, head: P[] = ccw([[10632.5, 14212.5], [10640, 14206], [10647, 14212.5], [10639.6, 14220]]), plank = rect([10640.6, 14238], [0, 1], 39, 3.6);
      for (const p of [plank, head]) { prism(p, z - 0.25, z, plain(0x8a5a3c, 0xa87a54)); rail([...p, p[0]], 0x7a3e28, 0.07); }
      for (let y = 14214; y < 14258; y += 7) for (const e of [-1.5, 1.5]) rod([10640.6 + e, y], z - 1.2, [10640.6 + e, y], z, 0.2, 0x6a4a32);
      for (let y = 14226; y < 14258; y += 10) lamp([10642, y], 3.2);
      lamp([10640, 14213], 4);
    }
    if (on([10784, 14181])) { const z = heightAt(10784, 14181), u: P = [0.95, -0.3]; box(10784, 14181, u, 4.6, 1.7, z, z + 0.7, plain(0xf4f4f0, 0xd9dcdb)); box(10783.4, 14181.2, u, 1.6, 1.2, z + 0.7, z + 1.4, plain(0xe9ebea, 0xc8372d)); }
    // ---- boulders along the eastern and western banks
    for (const [a, b, n] of [[[10866, 14156], [10910, 14175], 26], [[10828, 14241], [10916, 14201], 40], [[10603, 14222], [10611, 14120], 30]] as [P, P, number][]) for (let k = 0; k < n; k++) { const t = hash(k, a[0], 941), q: P = [a[0] + (b[0] - a[0]) * t + (hash(k, 942) - 0.5) * 3, a[1] + (b[1] - a[1]) * t + (hash(k, 943) - 0.5) * 3]; if (on(q)) s.boulder(...q, 0.6 + hash(k, 944) * 1, 950 + k, [0xbcae98, 0x9c9284, 0xd3c6ae]); }
    // ---- banners of the Green Zone on poles along the drive
    walk(DRIVE, 34, 12, (x, y, dx, dy, at) => { const q: P = [x - dy * 4.6, y + dx * 4.6]; if (!on(q) || !clear(...q, 0.4)) return; const z = heightAt(...q), k = Math.round(at / 34); rod(q, z, q, z + 6, 0.1, 0xd9dcdb); box(q[0] + 0.6, q[1], [1, 0], 1, 0.1, z + 2.6, z + 5.9, plain(k % 3 ? 0x3f9f6f : 0x2f7f8f, 0x3f9f6f, { airy: true })); box(q[0] + 0.6, q[1] - 0.06, [1, 0], 0.7, 0.08, z + 4.4, z + 5.2, plain(0xf4f6f2, 0xf4f6f2, { airy: true })); });
    // the perimeter fence's coloured strips
    walk([[10502, 13872.5], [10562, 13900.5], [10946, 14083.5], [11087, 14140.5]], 9, 4, (x, y, dx, dy, at) => { if (on([x, y])) box(x, y - 0.1, [dx, dy], 3.4, 0.1, heightAt(x, y) + 0.6, heightAt(x, y) + 2.1, plain([0x3f9f6f, 0xf4f6f2, 0x2f8f9a][Math.round(at / 9) % 3], 0x3f9f6f, { airy: true })); });
    // ---- the gardens: young trees, shrubs and flowers between what the satellite saw, palms among the pines
    const BEDDED = new Set<number>([C.LAWN, C.BEDS]);
    for (let i = 0; i < 2600; i++) {
      const q: P = [10500 + hash(i, 961) * 570, 13875 + hash(i, 962) * 300];
      if (!inside(ZONES.lake, ...q) || !on(q) || !BEDDED.has(classAt(...q)) || !clear(...q, 1.6)) continue;
      const k = hash(i, 963), r = 0.8 + hash(i, 964) * 1.5;
      if (k < 0.05) palm(q, 6 + hash(i, 965) * 4, i);
      else if (k < 0.42) tree(q, r + 0.4, "leaf", 45000 + i);
      else if (k < 0.62) tree(q, r, "pine", 45000 + i);
      else if (k < 0.7) tree(q, r * 0.6, "citrus", 45000 + i);
      else tree(q, 0.5 + hash(i, 966) * 0.7, "bush", 45000 + i);
    }
    // ---- delegates and visitors
    crowd(ccw([[10484, 13982], [10560, 14005], [10640, 14044], [10636, 14052], [10556, 14018], [10484, 13996]]), 40, 71); crowd(APRON, 24, 72); crowd(ccw([[10734, 14082], [10800, 14114], [10796, 14122], [10730, 14092]]), 16, 73);
    for (const [i, l] of [DRIVE, SHORE, WINDING].entries()) walk(l, 14, 6, (x, y, dx, dy, at) => { if (on([x, y]) && hash(i, Math.round(at), 971) < 0.5) person(x - dy * (hash(Math.round(at), 972) - 0.5) * 4, y + dx * (hash(Math.round(at), 972) - 0.5) * 4, 7300 + i * 500 + Math.round(at)); });
    crowd(arc(DRUM_AT, 25, 200, 380, 20).concat([DRUM_AT]), 14, 74); crowd(ccw([[10985, 14142], [11040, 14164], [11020, 14180], [11004, 14170]]), 10, 75);
  },
};
