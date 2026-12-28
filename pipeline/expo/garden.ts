// The Green Zone's western park at COP31: the great amphitheatre under its white shell, the maze garden, cafe terraces, hill paths, the walks to the
// tower, and along the north the drive, the service tents and the car rows. Satellite of summer 2026, Anadolu and SPDO drone pictures of November 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f5f0, GREEN = 0x3f9f6f, BLUE = 0x2c56a6, TENT = 0xf0eee8;
/** Points read off the satellite crops of the maze (8 px a metre) and of the eastern terraces (7 px a metre). */
const M = (x: number, y: number): P => [10370 + x / 8, 14200 - y / 8], E = (x: number, y: number): P => [10470 + x / 7, 14270 - y / 7];
const ml = (...q: number[]) => Array.from({ length: q.length / 2 }, (_, i) => M(q[2 * i], q[2 * i + 1])), el = (...q: number[]) => Array.from({ length: q.length / 2 }, (_, i) => E(q[2 * i], q[2 * i + 1]));
/** The northern strip: x along the drive, `d` metres south of its middle line. */
const U: P = [0.929, 0.37], N: P = [-0.37, 0.929], S = (x: number, d: number): P => [x, 14328 + (x - 10096) * 0.398 - d * 1.076];
const band = (x0: number, x1: number, d0: number, d1: number) => ccw([S(x0, d0), S(x1, d0), S(x1, d1), S(x0, d1)]);

// ---- walks: the two broad ones to the tower, the white paths over the hill
const MAIN: P[] = [[10397, 14172], [10428, 14201], [10431, 14204], [10479, 14248], [10494, 14262], [10535, 14303], [10562, 14328], [10575, 14346], [10578, 14364], [10576, 14380]];
const EAST: P[] = [[10488, 14086], [10490, 14105], [10505, 14126], [10514, 14146], [10554, 14229], [10574, 14273], [10580, 14287]];
const WINDING: P[] = [[10250, 14277], [10251, 14282], [10255, 14289], [10261, 14294], [10269, 14298], [10278, 14298], [10288, 14297], [10299, 14294], [10308, 14290], [10316, 14285], [10327, 14286], [10337, 14287], [10345, 14298], [10353, 14314], [10358, 14319], [10370, 14323], [10378, 14325], [10386, 14327], [10390, 14330], [10396, 14337], [10401, 14339], [10412, 14338], [10417, 14339], [10422, 14343], [10430, 14349], [10445, 14351], [10452, 14356], [10464, 14367], [10471, 14372], [10479, 14372], [10510, 14370], [10534, 14377], [10543, 14379], [10570, 14391]];
const PATHS: [number, P[]][] = [
  [4.6, WINDING],
  [4, [[10337, 14287], [10337, 14275], [10335, 14266], [10324, 14254], [10306, 14253], [10277, 14244], [10247, 14238], [10213, 14233], [10202, 14213], [10196, 14192]]],
  [4, [[10250, 14277], [10223, 14277], [10206, 14274], [10180, 14257], [10157, 14248], [10142, 14239]]],
  [3, [[10180, 14257], [10200, 14242], [10213, 14233]]], [3, [[10530, 14369], [10516, 14353], [10503, 14335], [10482, 14323], [10466, 14334], [10454, 14344], [10445, 14351]]],
  [3.4, [[10390, 14182], [10393, 14193], [10392, 14203], [10369, 14209], [10365, 14221], [10372, 14235], [10366, 14245], [10356, 14250], [10330, 14258]]],
  [3, [[10503, 14335], [10525, 14338], [10545, 14340], [10558, 14331]]], [3, [[10510, 14370], [10535, 14368], [10575, 14386]]], [2.4, [[10514, 14372], [10522, 14390], [10527, 14401]]],
  [3, [[10479, 14248], [10491, 14244], [10511, 14245], [10533, 14243], [10545, 14238], [10554, 14229]]], [3, [[10250, 14277], [10251, 14264], [10247, 14238]]],
  [2.6, [[10250, 14277], [10261, 14280], [10279, 14279], [10292, 14269], [10306, 14253]]], [3, [[10535, 14303], [10552, 14288], [10574, 14273]]],
  [3, el(600, 830, 590, 730, 640, 640, 600, 520, 670, 450, 650, 410, 720, 390, 760, 300, 820, 200, 840, 110)],
  [3.4, el(250, 1130, 330, 1140, 400, 1100, 430, 990, 560, 940, 640, 1050, 700, 1010, 850, 880, 800, 700, 690, 705, 560, 660, 470, 615)],
  [3, el(560, 940, 600, 900, 620, 920)], [2.6, el(440, 232, 428, 300, 392, 345, 400, 400, 342, 450, 300, 512, 290, 582, 282, 642, 330, 690, 338, 722, 300, 782, 250, 822)],
];

// ---- the amphitheatre: seats round a centre, the shell spreading from the back of the stage
const SEAT: P = [10463, 14226], APEX: P = [10461, 14229];
const RIM: P[] = [[57, 62], [76, 75], [96, 76], [120, 80], [140, 82], [166, 80], [180, 74], [202, 62]];
const outer = (a: number) => { for (let i = 1; i < RIM.length; i++) if (a <= RIM[i][0]) return RIM[i - 1][1] + ((RIM[i][1] - RIM[i - 1][1]) * Math.max(0, a - RIM[i - 1][0])) / (RIM[i][0] - RIM[i - 1][0]); return RIM.at(-1)![1]; };
const AISLES = [87, 101, 115, 150, 176], ROW = 1.9, FIRST = 54.5;
const polar = ([x, y]: P, r: number, a: number): P => [x + Math.cos((a * Math.PI) / 180) * r, y + Math.sin((a * Math.PI) / 180) * r];
const inBowl = (x: number, y: number) => { const a = (Math.atan2(y - SEAT[1], x - SEAT[0]) * 180) / Math.PI, r = Math.hypot(x - SEAT[0], y - SEAT[1]); return r < 45 ? a > 45 && a < 225 : a > 54 && a < 206 && r < outer(a) + 5.5; };

// ---- the maze of white walks: knots, squares and two spirals round an eight-sided pavilion
const KNOTS: P[][] = [
  ml(345, 205, 462, 195, 470, 268, 385, 263, 385, 241, 446, 240, 446, 218, 395, 217),
  ml(322, 245, 385, 310, 385, 394, 325, 388, 262, 372, 262, 286, 322, 245), ml(348, 300, 298, 300, 290, 352, 322, 358, 322, 325, 305, 325),
  ml(375, 310, 462, 316, 470, 406, 370, 394, 375, 310), ml(470, 412, 632, 412, 632, 566, 470, 566, 470, 412), ml(632, 575, 718, 584, 716, 668, 632, 670, 632, 575),
  ml(720, 700, 758, 692, 735, 590, 832, 608, 828, 690, 792, 718, 760, 690, 760, 622, 795, 622, 800, 660, 778, 664),
  ml(632, 670, 720, 700, 792, 762, 735, 804, 650, 790, 645, 730, 710, 728, 710, 764, 668, 764, 668, 746),
];
const WAVES: P[][] = [
  ml(262, 372, 250, 430, 258, 490, 295, 522, 345, 556, 400, 572, 470, 568), ml(262, 450, 232, 528, 172, 560, 120, 576, 80, 602, 40, 648, 0, 668),
  ml(20, 660, 80, 668, 140, 632, 200, 612, 270, 640, 340, 642, 420, 620, 470, 624, 500, 668, 560, 702, 645, 712), ml(172, 560, 260, 596, 330, 590, 350, 556),
];
const PAVILION = M(536, 480);

// ---- round parasols of the terraces: x, y in the crop's pixels, radius in metres, colour
const SHADES = [0xa8c2d8, 0xe8c878, 0xdfe0d2, 0xe9b996];
const TERRACE_A = [[712, 12, 2, 2], [742, 18, 1.6, 0], [775, 37, 2.3, 1], [708, 92, 2.8, 0], [766, 93, 2.2, 1], [737, 72, 1.8, 2], [680, 120, 2.3, 1], [734, 123, 1.6, 2], [766, 128, 2.2, 1], [805, 125, 2.8, 0], [705, 143, 2.2, 1], [734, 168, 2.6, 0], [766, 162, 1.6, 2], [797, 175, 2.6, 0], [836, 153, 2.6, 0], [876, 152, 2.1, 1], [761, 196, 2.2, 1], [851, 186, 1.8, 2], [803, 213, 1.6, 2], [832, 215, 2.1, 1], [878, 205, 1.6, 2], [786, 238, 2.1, 1], [870, 237, 2.5, 0], [843, 255, 1.6, 2], [910, 267, 2.1, 3], [878, 287, 2.7, 0], [1021, 345, 2.5, 0], [1052, 368, 2.1, 1]];
const TERRACE_B = [[48, 188, 2.8, 0], [110, 158, 1.8, 2], [140, 150, 2.4, 1], [175, 143, 1.7, 2], [210, 133, 1.8, 2], [238, 142, 2.2, 1], [265, 145, 1.7, 2], [295, 165, 2.1, 1], [325, 145, 1.5, 0], [140, 180, 1.5, 2], [170, 170, 2.2, 1], [200, 158, 2.2, 1], [220, 185, 2.7, 0], [250, 172, 1.6, 2], [352, 147, 1.6, 2], [372, 163, 2.2, 1], [405, 167, 2.2, 3], [435, 177, 1.8, 2], [465, 183, 2.7, 0], [508, 185, 2.6, 0], [386, 205, 2.7, 0], [423, 210, 2, 1]];
const TERRACE_C = [[815, 450, 1.7, 2], [820, 480, 1.7, 1], [812, 510, 2.3, 1], [835, 545, 2.8, 0], [800, 558, 1.8, 2], [795, 582, 1.8, 3], [820, 605, 2.7, 0], [785, 635, 2.7, 0], [818, 643, 2.2, 1], [812, 668, 1.7, 3], [798, 712, 2.3, 1], [803, 737, 1.7, 2], [806, 770, 2.6, 0]];
/** The row of little coloured roofs, and the round spiral floors on the lawn beside it. */
const STALLS = el(852, 120, 838, 168, 822, 218, 806, 268, 791, 318, 776, 368, 763, 418, 748, 468, 733, 518, 718, 566, 703, 618, 688, 668, 673, 716, 660, 764, 647, 815, 632, 866, 620, 912);
const SPIRALS = [[545, 815, 4.6], [562, 675, 4], [655, 575, 3.4], [622, 492, 3.6], [722, 385, 3.6], [757, 315, 3.4]];
const PLATFORM = el(385, 808, 436, 826, 390, 958, 320, 932);

/** The generator yard by the halls, and the fence between the two zones as the site plan draws it. */
const YARD: P[] = ccw([[10116, 14267], [10153, 14288], [10169, 14269], [10129, 14245]]);
const FENCE: P[] = [[10158, 14297], [10176, 14283], [10200, 14249], [10290, 14251], [10305, 14263], [10320, 14258], [10335, 14241]];

/** Trodden tracks across the eastern slope. */
const TRACKS: P[][] = [[[10440, 14350], [10468, 14336], [10480, 14326], [10496, 14322], [10512, 14330]], [[10505, 14362], [10490, 14345], [10478, 14336]]];

/** The thick woods of the north-west, which the drone pictures show closed. */
const WOODS: P[][] = [
  [[10142, 14236], [10186, 14232], [10194, 14197], [10176, 14192], [10152, 14222]],
  [[10172, 14288], [10196, 14284], [10232, 14290], [10268, 14304], [10318, 14318], [10350, 14340], [10330, 14345], [10250, 14325], [10160, 14292]],
  [[10396, 14372], [10420, 14362], [10460, 14380], [10500, 14382], [10520, 14392], [10500, 14418], [10466, 14402], [10430, 14390]],
];

/** Is a point within reach of any walk? */
const onPath = (x: number, y: number, more: number) => {
  const near = (l: P[], w: number) => l.some((a, i) => { const b = l[i + 1]; if (!b) return false; const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < w / 2 + more; });
  return near(MAIN, 11) || near(EAST, 9) || PATHS.some(([w, l]) => near(l, w)) || KNOTS.some(l => near(l, 2.2)) || WAVES.some(l => near(l, 2.2));
};

/** Seats, aisles, the booth, the stage and its shell. */
function amphitheatre(s: Stage) {
  const { prism, box, rod, block, car, heightAt, plain } = s, g = heightAt(...APEX);
  const ring = (r0: number, r1: number, a0: number, a1: number, t: number, c: number, side = c) => prism(ccw([...arc(SEAT, r0, a0, a1, 3), ...arc(SEAT, r1, a0, a1, 3).reverse()]), g - 0.5, t, plain(side, c));
  for (let k = 0; k < 15; k++) {
    const r = FIRST + k * ROW, top = g + 0.3 + k * 0.33, gap = (1.5 / r) * 57.3;
    const cuts = [58, ...AISLES.flatMap(a => [a - gap, a + gap]), 202];
    for (let i = 0; i < cuts.length; i += 2) {
      const n = Math.ceil((cuts[i + 1] - cuts[i]) / 8);
      for (let j = 0; j < n; j++) {
        const a0 = cuts[i] + ((cuts[i + 1] - cuts[i]) * j) / n, a1 = cuts[i] + ((cuts[i + 1] - cuts[i]) * (j + 1)) / n;
        if (r + ROW > outer((a0 + a1) / 2) + 0.6) continue;
        ring(r, r + 0.8, a0, a1, top + 0.42, 0xd3bb90, 0xb49c74); ring(r + 0.8, r + ROW, a0, a1, top, 0xbdb6a4, 0xd8d2c2);
      }
    }
    for (const a of AISLES) if (a !== 101 && r + ROW <= outer(a) + 0.6) { const u = unit(SEAT, polar(SEAT, 1, a)); for (const e of [0, 1]) box(...polar(SEAT, r + ROW * (0.25 + e / 2), a), u, ROW / 2, 2.7, g - 0.5, top + 0.14 * e + 0.06, plain(0xd8d3c6, e ? 0xf3f0e8 : 0xe6e2d7)); if (k % 2 === 0) box(...polar(SEAT, r + 0.4, a + gap * 0.9), u, 0.4, 0.4, top + 0.42, top + 0.62, plain(0x6b6f72, 0x8d9294, { neon: 0xffe2a8 })); }
  }
  // the passage under the rows, the control room at the top, two light masts
  { const u = unit(SEAT, polar(SEAT, 1, 101)), n: P = [-u[1], u[0]], m = polar(SEAT, 61, 101); box(...m, u, 13, 3, g - 0.4, g + 0.12, plain(0x57544e, 0x6b675f)); for (const e of [-1.8, 1.8]) box(m[0] + n[0] * e, m[1] + n[1] * e, u, 13, 0.7, g - 0.4, g + 3.2, plain(0xe2ddcf, 0xf4f1ea)); }
  { const q = polar(SEAT, 78, 131), u = unit(SEAT, polar(SEAT, 1, 41)), z = block(rect(q, u, 11.5, 7), 8, 0xece5d2, 0xb9b4a8, { wall: Wall.RIBBON, floor: 4 }); box(...q, u, 7, 4, z + 8, z + 9, plain(0xd9d4c8, 0x8d9298)); }
  for (const a of [87, 140]) { const q = polar(SEAT, outer(a) + 1.5, a); rod(q, g, q, g + 12, 0.18, 0xdfe2e2); box(...q, unit(q, SEAT), 0.6, 2.2, g + 11.6, g + 12.5, plain(0x4b5258, 0x5b6167, { neon: 0xfff0c8 })); }
  // grassed banks behind the last row, seen at the two ends
  for (const [a0, a1] of [[58, 76], [140, 154], [154, 168], [168, 180], [180, 192], [192, 202]]) { const r = outer((a0 + a1) / 2); ring(r, r + 2.4, a0, a1, g + (r - FIRST) * 0.12, 0x7fae4a, 0x6c9a40); ring(r + 2.4, r + 4.8, a0, a1, g + (r - FIRST) * 0.05, 0x86b54e, 0x74a244); }
  // the stage, the stone houses at its two ends and behind it
  { const p = ccw([APEX, ...arc(APEX, 36, 93, 176, 12)]); prism(p, g - 0.5, g + 1.2, plain(0x8f887a, 0x55514b)); }
  for (const [q, u, l, w, h] of [[[10434, 14227], [0.92, 0.39], 13, 9, 6.6], [[10468, 14256], [0.66, -0.75], 14, 8, 6.6], [[10456, 14233], [0.71, 0.71], 12, 7, 5.4]] as [P, P, number, number, number][]) { const z = block(rect(q, u, l, w), h, 0xe4d9c2, 0xbdb8ac, { wall: Wall.SLOTS }); box(...q, u, l * 0.35, w * 0.4, z + h, z + h + 0.9, plain(0xd2cdc0, 0x9aa0a2)); }
  box(10446, 14243, [0.71, 0.71], 2, 7, g + 1.2, g + 5, plain(0x2b3138, 0x3a4048, { neon: 0x7fd8e8 }));
  // footlights of the stage, lamps along the aisles
  for (let a = 97; a < 176; a += 13) box(...polar(APEX, 35, a), unit(polar(APEX, 1, a + 90), APEX), 1.6, 0.6, g + 1.2, g + 1.7, plain(0x3a3f45, 0x4b5258, { neon: 0xffe2a8 }));
  for (const a of [87, 115, 150, 176]) for (const r of [56, 66, 76]) s.lamp(polar(SEAT, r, a + 1.8), 1.6 + (r - FIRST) * 0.17);
  for (const [q, u] of [[[10451, 14216], [0.7, 0.7]], [[10469, 14241], [0.7, 0.71]], [[10482, 14250], [0.72, 0.69]]] as [P, P][]) car(...q, u, Math.round(q[0]));
  // the shell: nine pleats of cloth that swell between their ribs and rise from the back to the open front
  const VR = [0, 12.6, 23.2, 33, 42], VZ = [8.2, 10.6, 11.6, 12.1, 12.2], CR = [0, 13.6, 25, 35.6, 45.6], CZ = [8.2, 11.5, 13, 14, 14.8];
  type Q = [number, number, number];
  const at = (r: number, a: number, z: number): Q => [...polar(APEX, r, a), g + z];
  const face = (p: Q, q: Q, w: Q, glow: number) => {
    const [x0, y0, z0] = p, ax = q[0] - x0, ay = q[1] - y0, az = q[2] - z0, bx = w[0] - x0, by = w[1] - y0, bz = w[2] - z0, det = ax * by - bx * ay, sx = (az * by - bz * ay) / det, sy = (ax * bz - bx * az) / det, lo = Math.min(z0, q[2], w[2]);
    prism(ccw([[x0, y0], [q[0], q[1]], [w[0], w[1]]]), lo - 0.25, Math.max(z0, q[2], w[2]), { roof: Roof.SEAM, wc: 0xd9d6cc, rc: WHITE, plane: [sx, sy, z0 - sx * x0 - sy * y0], neon: glow });
  };
  // across a pleat: how far from one rib to the next, and how much of its swelling stands there
  const BOW = [[0, 0], [0.2, 0.74], [0.5, 1], [0.8, 0.74], [1, 0]];
  for (let i = 0; i < 9; i++) {
    const a = 89 + i * 9.9, pt = (k: number, [t, up]: number[]) => at(VR[k] + (CR[k] - VR[k]) * up, a + 9.9 * t, VZ[k] + (CZ[k] - VZ[k]) * up);
    for (let j = 0; j < 4; j++) {
      const glow = [0x54708e, 0x7596b4, 0x6c8ca8, 0x4c6684][j];
      for (let k = 1; k < 5; k++) { face(pt(k - 1, BOW[j]), pt(k, BOW[j]), pt(k, BOW[j + 1]), glow); if (k > 1) face(pt(k - 1, BOW[j]), pt(k, BOW[j + 1]), pt(k - 1, BOW[j + 1]), glow); }
      const p = pt(4, BOW[j]), q = pt(4, BOW[j + 1]); rod([p[0], p[1]], p[2] - 0.3, [q[0], q[1]], q[2] - 0.3, 0.32, 0xffffff);
    }
  }
  for (let i = 0; i <= 9; i++) for (let k = 1; k < 5; k++) { const a = 89 + i * 9.9; rod(polar(APEX, VR[k - 1], a), g + VZ[k - 1] + 0.12, polar(APEX, VR[k], a), g + VZ[k] + 0.12, 0.14, 0xbfc3c2); }
  for (const a of [89, 108.8, 128.6, 148.4, 168.2, 178]) { const q = polar(APEX, 38.5, a); rod(q, g, q, g + 12, 0.42, 0xd4d9da); rod(q, g + 9.4, polar(APEX, 33, a), g + 12, 0.16, 0xd4d9da); }
  for (const a of [91, 134, 176]) { const q = polar(APEX, 9, a); rod(q, g, q, g + 9.8, 0.3, 0xd4d9da); }
  rod(APEX, g, APEX, g + 8.2, 0.5, 0xd4d9da);
}

/** The maze garden: clipped hedges inside the white knots, the pavilion on its eight posts. */
function maze(s: Stage) {
  const { prism, turn, rod, hedge, box, slats, heightAt, plain, boulder } = s, [x, y] = PAVILION, g = heightAt(x, y);
  for (const l of [KNOTS[3], KNOTS[5], KNOTS[1]]) { const m: P = [l.slice(0, -1).reduce((a, q) => a + q[0], 0) / (l.length - 1), l.slice(0, -1).reduce((a, q) => a + q[1], 0) / (l.length - 1)]; hedge(l.map(([a, b]): P => [m[0] + (a - m[0]) * 0.66, m[1] + (b - m[1]) * 0.66]), 0.55, 0.8, Math.round(m[0])); }
  for (const c of ml(498, 438, 604, 438, 498, 540, 604, 540)) hedge([[c[0] - 1.4, c[1]], [c[0] + 1.4, c[1]]], 0.8, 0.9, Math.round(c[0] + c[1]));
  const oct = (r: number) => Array.from({ length: 8 }, (_, i) => polar(PAVILION, r, 22.5 + i * 45));
  prism(ccw(oct(8)), g - 0.5, g + 0.45, plain(0xd9d3c4, 0xece8dc));
  for (const q of oct(6.7)) rod(q, g, q, g + 4.2, 0.24, 0xf4f1ea);
  prism(ccw(oct(8.2)), g + 4.1, g + 4.6, plain(0xf4f1ea, 0xf4f1ea, { airy: true, neon: 0xc9b07a }));
  for (const q of oct(9.4)) s.lamp(q, 2.6);
  s.add({ k: "lathe", x, y, prof: [[g + 4.6, 7.4], [g + 5.5, 4.8], [g + 6.1, 2.2], [g + 6.3, 1.2], [g + 7.1, 0.9], [g + 7.6, 0.15]], tex: Tex.PLAIN, c: 0x9a8f96, seed: 5, neon: 0x4e4250 });
  turn(x, y, [[g, 1.1], [g + 1, 0.9], [g + 1.4, 1.3]], 0xd9d3c4);
  // the striped stone terrace with its rocks, the little round seat, the steps at both ends
  for (let i = 0; i < 6; i++) box(...M(652 + i * 2, 336 + i * 20), [1, 0], 11.5 - i * 0.3, 0.7, g, g + 0.22, plain(0xcbc4b2, 0xd8d2c0));
  for (const [i, q] of ml(662, 372, 672, 388, 648, 384).entries()) boulder(...q, 1.1, 700 + i, [0xc9c0ae, 0xb6ad9c]);
  for (const q of thick(arc(M(706, 342), 2.4, -40, 200, 10), 0.7, false)) prism(q, g - 0.3, g + 0.9, plain(0xd9d3c4, 0xece8dc));
  slats(ccw(ml(300, 215, 348, 262, 302, 302, 256, 256)), 2.6, 0xe9e4d8, 1.6);
}

/** Cafe terraces: parasols, stairs, the curved low houses behind them. */
function terraces(s: Stage) {
  const { prism, turn, box, table, parasol, canopy, rod, heightAt, plain, on } = s;
  for (const [list, at, seed] of [[TERRACE_A, M, 100], [TERRACE_B, E, 200], [TERRACE_C, E, 300]] as const) for (const [i, [px, py, r, c]] of list.entries()) {
    const q = at(px, py); if (!on(q)) continue;
    parasol(q, SHADES[c], r);
    if (i % 2 === 0) table([q[0] + 0.9, q[1] - 1.2], 0xf4f1ea, hash(seed, i, 12) * 3, 0x6d7a80);
    if (i % 3 === 1) s.lamp([q[0] - 1.3, q[1] - 1], 2.4);
  }
  const house = (l: P[], w: number, h: number, rc: number) => { for (const q of thick(l, w, false)) { const z = heightAt(q[0][0], q[0][1]); prism(q, z - 0.6, z + h, { wall: Wall.GLASS, roof: Roof.FLAT, wc: 0xe9e2d2, rc }); } s.rooms(l, heightAt(...l[0]), 1, 3, 2.4, 0.8); s.rooms([...l].reverse(), heightAt(...l[0]), 1, 3, 2.4, 0.8); };
  const stairs = (l: P[], w: number) => walk(l, 1, 0, (x, y, dx, dy, at) => { const z = heightAt(x, y); box(x, y, [dx, dy], 0.55, w, z, z + 0.25 + (at % 4) * 0.12, plain(0xbdb6a6, 0xd9d4c6)); });
  house(ml(546, 96, 550, 168, 600, 214, 664, 222, 718, 246), 4.4, 3.2, 0xd6cdb9); stairs(ml(580, 80, 612, 146, 668, 196, 722, 236), 2.6);
  house(ml(842, 38, 888, 70, 938, 122, 962, 184), 3.2, 3, 0xd6cdb9); stairs(ml(808, 36, 858, 82, 908, 134, 936, 194, 966, 252), 3);
  stairs(el(80, 196, 150, 200, 215, 213, 292, 199, 345, 198), 3.2); house(el(100, 222, 156, 238, 210, 258, 256, 250, 274, 228), 4.6, 3, 0xd6cdb9);
  for (const l of [el(108, 206, 156, 215, 200, 228)]) for (const q of thick(l, 3, false)) { const z = heightAt(q[0][0], q[0][1]); prism(q, z + 3.4, z + 3.6, { roof: Roof.VINE, wc: 0x8a6a4a, rc: 0x8a6a4a, airy: true }); }
  stairs(el(836, 505, 846, 560, 848, 640, 838, 720, 842, 770), 2.4);
  for (const l of [[...ml(690, 6, 800, 50, 900, 150, 950, 250), ...ml(880, 300, 720, 268, 620, 215)], el(40, 160, 130, 128, 250, 124, 370, 142, 520, 160), el(785, 440, 768, 560, 772, 660, 785, 790)]) walk(l, 9, 2, (x, y) => s.lamp([x, y], 3.6));
  // the pale curved pavilion up in the north wood: a roof on posts over three rows of steps
  { const roof: P[] = [[10263, 14292], [10269, 14296], [10278, 14297], [10286, 14293], [10292, 14286], [10296, 14280]]; for (const q of thick(roof, 4.2, false)) { const z = heightAt(q[0][0], q[0][1]); prism(q, z + 3.1, z + 3.55, plain(0xc9b699, 0xe2d5bd)); } for (const q of roof) { rod(q, heightAt(...q), q, heightAt(...q) + 3.2, 0.18, 0xcfc4ae); s.lamp([q[0], q[1] - 2.6], 2.8); } stairs([[10262, 14288], [10272, 14288], [10280, 14283], [10290, 14278]], 3.4); for (const [i, q] of ([[10268, 14281], [10283, 14275], [10290, 14273]] as P[]).entries()) parasol(q, SHADES[i % 3], 2); s.tree([10276, 14283], 3.6, "leaf", 42); }
  // the coloured kiosks of the eastern walk: a counter under a square roof
  const u: P = [0.958, -0.287];
  for (const [i, q] of STALLS.entries()) {
    const z = heightAt(...q), c = [0xe2a99e, 0xeedfb4, 0xe8c25c, 0xe4e1da][i % 4];
    box(q[0] - 0.6, q[1] + 0.2, u, 2.6, 2.6, z - 0.3, z + 2.2, { wall: Wall.GLASS, wc: 0xf1ede2, rc: 0xd9d4c8 }); box(q[0] - 0.2, q[1] - 1.2, u, 2, 0.14, z + 0.9, z + 2, plain(0x4b5c69, 0x4b5c69, { neon: 0xffcf7a, airy: true })); canopy(rect(q, u, 4.9, 4.9), 2.8, c, { roof: Roof.HIP, slope: 0.12, wc: c });
  }
  for (const [px, py, r] of SPIRALS) { const q = E(px, py), z = heightAt(...q); turn(...q, [[z, 0.5], [z + 0.6, 0.45]], 0x8a7a66); for (const a of [20, 200]) box(...polar(q, r * 0.62, a), unit(polar(q, 1, a + 90), q), 2.2, 0.6, z, z + 0.5, plain(0x8a6a4a, 0xb08a60)); }
  // the white deck beside the road, the tall screen on its post
  { const z = heightAt(...E(380, 880)); prism(ccw(PLATFORM), z - 0.5, z + 0.5, plain(0xd9d6ce, 0xf1efe8)); for (const [i, q] of el(372, 850, 356, 900).entries()) table(q, 0xf4f1ea, i + 1, 0x4b5258); }
  { const q: P = [10497.6, 14145.6], z = heightAt(...q); box(...q, [1, 0], 2.8, 2.4, z, z + 15, plain(0xe9e7e0, 0xf4f1ea)); box(q[0], q[1] - 1.3, [1, 0], 2.2, 0.3, z + 5, z + 13.5, plain(0x26323d, 0x3a4853, { neon: 0x49c8d8 })); box(...q, [1, 0], 3.3, 3, z + 15, z + 15.6, plain(0xf4f1ea)); }
}

/** More crowns where the woods close. */
function woods(s: Stage) {
  for (const [i, p] of WOODS.entries()) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    for (let y = y0, j = 0; y < Math.max(...ys); y += 5.2, j++) for (let x = x0 + (j % 2) * 2.8, k = 0; x < Math.max(...xs); x += 5.6, k++) {
      const h = i * 7919 + j * 101 + k, q: P = [x + (hash(h, 41) - 0.5) * 3, y + (hash(h, 42) - 0.5) * 3];
      if (inside(p, ...q) && hash(h, 43) < 0.82 && !onPath(...q, 1.8) && q[1] < S(q[0], 53.5)[1] && s.clear(...q, 1.6)) s.tree(q, 1.8 + hash(h, 44) * 1.6, hash(h, 45) < 0.65 ? "pine" : "leaf", 3000 + h);
    }
  }
}

/** The walks' furniture: white shade flowers by the main walk, trellises over the eastern one, the gate to the Green Zone and the fence. */
function walks(s: Stage) {
  const { turn, rod, box, board, heightAt, plain, on, lamp, person } = s;
  walk([[10483, 14244], [10505, 14266], [10530, 14291], [10553, 14314]], 7.5, 2, (x, y) => { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 3.4, 0.14, 0xe9e7e0); turn(x, y, [[z + 2.9, 0.25], [z + 3.6, 1.5], [z + 3.85, 1.6]], 0xf7f6f1); });
  for (const q of [[10515, 14147], [10543, 14204], [10563, 14250]] as P[]) {
    const u = unit([10514, 14146], [10554, 14229]), n: P = [-u[1], u[0]], z = heightAt(...q), p = (e: number, f: number): P => [q[0] + u[0] * f + n[0] * e, q[1] + u[1] * f + n[1] * e];
    for (const f of [-4, -2, 0, 2, 4]) { rod(p(-4.6, f), z, p(-3.4, f), z + 3.6, 0.12, 0x7a5236); rod(p(-3.4, f), z + 3.6, p(0, f), z + 4.6, 0.12, 0x7a5236); rod(p(0, f), z + 4.6, p(3.4, f), z + 3.6, 0.12, 0x7a5236); rod(p(3.4, f), z + 3.6, p(4.6, f), z, 0.12, 0x7a5236); }
    for (const e of [-3.4, 0, 3.4]) rod(p(e, -4), z + (e ? 3.6 : 4.6), p(e, 4), z + (e ? 3.6 : 4.6), 0.1, 0x7a5236);
    for (const e of [-1.8, 1.8]) box(...p(e, 0), u, 8.4, 1.4, z + 4, z + 4.25, { roof: Roof.VINE, wc: 0x5b9f2b, rc: 0x5b9f2b, airy: true });
  }
  // the one-way gate from the Blue Zone, with its turnstiles
  {
    const c: P = [10398, 14178], u = unit([10383, 14159], [10428, 14201]), n: P = [-u[1], u[0]], p = (e: number, f = 0): P => [c[0] + n[0] * e + u[0] * f, c[1] + n[1] * e + u[1] * f], z = heightAt(...c);
    for (const e of [-6.4, 6.4]) box(...p(e), u, 2.2, 1.4, z - 0.3, z + 5.4, plain(GREEN, 0x4fb080));
    box(...c, n, 14.6, 2.6, z + 5.4, z + 6.1, plain(0x2f8a5c, 0x4fb080, { neon: 0x3fd08a }));
    board(c[0], c[1] - 1, z + 6.1, "GREEN ZONE", 1.9, WHITE, GREEN);
    for (let e = -4.4; e <= 4.4; e += 2.2) box(...p(e, 0.6), u, 1.4, 0.5, z, z + 1.1, plain(0x8d979c, 0xc3cacd));
    for (const e of [-3.3, 1.1]) person(...p(e, -2), Math.round(e * 10));
  }
  // mesh with strips of banner between the zones
  walk(FENCE, 3, 0, (x, y, dx, dy, at) => {
    if (!on([x, y])) return; const z = heightAt(x, y);
    rod([x, y], z - 0.2, [x, y], z + 2.5, 0.08, 0x5b6167); rod([x, y], z + 2.4, [x + dx * 3, y + dy * 3], z + 2.4, 0.05, 0x5b6167);
    box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 2.9, 0.12, z + 0.5, z + 1.9, plain(Math.floor(at / 9) % 3 === 2 ? GREEN : BLUE));
  });
  for (const [l, w] of [[MAIN, 11], [EAST, 9]] as [P[], number][]) walk(l, 14, 5, (x, y, dx, dy) => { for (const e of [-w / 2 - 0.6, w / 2 + 0.6]) lamp([x - dy * e, y + dx * e], 4, false); });
  for (const [, l] of PATHS.slice(0, 7)) walk(l, 17, 6, (x, y, dx, dy) => lamp([x - dy * 2.8, y + dx * 2.8], 4, false));
  for (const l of [KNOTS[0], KNOTS[3], KNOTS[4], KNOTS[6], WAVES[0], WAVES[2]]) walk(l, 12, 3, (x, y) => lamp([x + 1.4, y], 3));
  walk(STALLS, 11, 2, (x, y) => lamp([x - 4.4, y + 1.2], 4));
  for (const [px, py] of SPIRALS) lamp(E(px, py), 3.4);
  for (const a of [70, 100, 130, 160, 190]) lamp(polar(SEAT, 50, a), 4.2);
  for (let i = 0; i < 46; i++) { const l = i % 3 ? MAIN : EAST, k = 1 + (i % (l.length - 3)), t = hash(i, 31), x = l[k][0] + (l[k + 1][0] - l[k][0]) * t + (hash(i, 32) - 0.5) * 7, y = l[k][1] + (l[k + 1][1] - l[k][1]) * t + (hash(i, 33) - 0.5) * 3; if (inside(ZONES.garden, x, y)) person(x, y, 500 + i); }
}

/** A tent with a ridge along the drive: two slopes of white cloth and the walls under them. */
function gable(s: Stage, c: P, l: number, w: number, wall: number, rise: number, cloth = WHITE, glow = 0x9c8a66) {
  const z = s.heightAt(...c), top = z + wall + rise, k = rise / (w / 2);
  for (const e of [-1, 1]) s.prism(rect([c[0] + (N[0] * e * w) / 4, c[1] + (N[1] * e * w) / 4], U, l, w / 2), z - 0.3, top, { roof: Roof.SEAM, wc: TENT, rc: cloth, plane: [-k * e * N[0], -k * e * N[1], top + k * e * (c[0] * N[0] + c[1] * N[1])], neon: glow });
}

/** The north side: generators, the row of white cabins, the tents of November, buses and parked cars. */
function north(s: Stage) {
  const { prism, box, rod, block, car, coach, flags, canopy, parasol, heightAt, plain, person, tree, lamp } = s;
  // the generator yard: two rows of white sets, two tanks, a screen of dark mesh
  {
    const u = unit([10116, 14267], [10153, 14288]), v: P = [u[1], -u[0]], c: P = [10142, 14267], p = (a: number, b: number): P => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b], z = heightAt(...c);
    for (let i = 0; i < 6; i++) for (const b of [-5.4, 5.4]) { const a = -9 + i * 4.8; box(...p(a, b), v, 8.4, 3, z, z + 2.8, plain(0xd9dcda, 0xe9ebe8)); box(...p(a, b - 1.8), v, 3.4, 2.2, z + 2.8, z + 3.3, plain(0x8d979c, 0x4b5560)); box(...p(a, b + 2.6), v, 1, 1, z + 2.8, z + 4.4, plain(0x6b7278)); }
    for (const a of [-17.5, -13.8]) { for (const [q, w] of [[p(a, -6), p(a, 6)]]) s.add({ k: "limb", from: [...q, z + 1.7], to: [...w, z + 1.7], r0: 1.5, r1: 1.5, c: 0xeef0ee, dark: true }); }
    for (const b of [-5, 4]) box(...p(19.5, b), v, 7, 3, z, z + 2.8, plain(0xe4e2da, 0xf4f4f0));
    for (const q of thick([...YARD, YARD[0]], 0.3, false)) prism(q, z - 0.3, z + 2.4, plain(0x2f4a44, 0x3f5a52));
    lamp(p(20, 0), 7, false);
  }
  // the row of small white cabins along the footway
  for (let x = 10122, i = 0; x < 10262; x += 6.6, i++) { const q = S(x, 42), z = block(rect(q, U, 4.6, 3.6), 2.8, TENT, i % 7 === 3 ? 0x9aa4a8 : 0xf7f6f2); box(q[0] + N[0] * -1.9, q[1] + N[1] * -1.9, U, 1.4, 0.14, z + 0.5, z + 2, plain(0x4b5c69, 0x4b5c69, i % 4 === 1 ? {} : { neon: 0xffd48a })); }
  // west to east: a long tent, a blue-roofed cabin, a second tent, the white air dome with its blue board
  gable(s, S(10142, 35), 26, 11, 4, 2.2); block(rect(S(10168, 35), U, 10, 8), 3.6, 0xdfe4e6, 0x6f96c4); gable(s, S(10193, 28), 27, 13, 4, 2.6);
  { const q = S(10222, 27), z = heightAt(...q); s.add({ k: "lathe", x: q[0], y: q[1], prof: [[z, 10.4], [z + 2.6, 10.3], [z + 5.2, 9.2], [z + 7.2, 7.2], [z + 8.6, 4.6], [z + 9.4, 2], [z + 9.6, 0.2]], tex: Tex.PLAIN, c: 0xf3f5f4, seed: 3, neon: 0x8fa8c4 }); box(q[0] - 12.4, q[1] - 5.4, U, 7, 0.5, z, z + 4, plain(BLUE, 0x3a66b6)); }
  // the yard of stores and vans between the dome and the next tents
  for (let i = 0; i < 16; i++) { const q = S(10238 + hash(i, 61) * 17, 16 + hash(i, 62) * 24), z = heightAt(...q); box(...q, i % 3 ? U : N, 1.6 + hash(i, 63) * 3, 1.2 + hash(i, 64) * 1.6, z, z + 0.8 + hash(i, 65) * 1.8, plain([0xb9bec1, 0xf0eee8, 0x8d979c, 0x2f5f9e, 0x6a6e66][i % 5], [0xd9dcdb, 0xf7f6f2, 0xb9bec1, 0x4a7ab8, 0x8a8e84][i % 5])); }
  // the square tent, the long red-fronted one under the flag, the white cabins beyond
  { const q = S(10271, 31); block(rect(q, U, 17, 17), 4, TENT, TENT, { roof: Roof.TENT, slope: 0.5, neon: 0x8c7c5e }); }
  gable(s, S(10329, 23), 19, 22, 4.2, 2.8); gable(s, S(10350, 23), 21, 22, 4.2, 2.8, 0xe9e8e2);
  { for (const [x, l] of [[10329, 19], [10350, 21]]) { const q = S(x, 34.9), z = heightAt(...q); box(...q, U, l - 1, 0.5, z + 2.4, z + 4.1, plain(0xc8202c, 0xd8323c)); box(q[0] + N[0] * -0.2, q[1] + N[1] * -0.2, U, 3, 0.4, z, z + 2.4, plain(0x4b5c69, 0x5b6c79, { neon: 0xffd48a })); } flags([S(10318, 39), S(10318, 39)], 1); }
  for (let i = 0; i < 4; i++) for (const d of [19, 30]) block(rect(S(10367 + i * 7.6, d + (i % 2)), U, 6.2, 4), 3, TENT, i % 3 === 1 && d === 19 ? 0x6f96c4 : 0xf7f6f2);
  // the low white house round its yard, with striped awnings
  for (const p of [[[10401, 14426], [10409, 14429], [10421, 14398], [10413, 14395]], [[10409, 14429], [10440, 14441], [10443, 14433], [10412, 14422]], [[10422, 14404], [10443, 14412], [10446, 14406], [10424, 14398]]] as P[][]) { const z = block(ccw(p), 4.2, 0xefece4, 0xd9d5ca); s.plant(p, z + 4.2, 3, Math.round(p[0][1])); }
  // the kiosk under yellow parasols and the planted island at the eastern end
  block(rect([10450, 14440], U, 6, 3.4), 3, 0xf1ede2, 0x9aa49a);
  for (const [i, q] of ([[10448, 14434], [10453, 14433], [10457, 14438], [10445, 14438]] as P[]).entries()) parasol(q, i % 3 ? 0xf0c33c : 0xf4f1ea, 1.9);
  for (let i = 0; i < 9; i++) tree([10483 + hash(i, 71) * 24, 14442 + hash(i, 72) * 24], 1.4 + hash(i, 73) * 1.4, i % 3 ? "leaf" : "pine", 900 + i);
  // trees of the median, lamps along the drive, the green-bannered fence of the summit's edge
  for (let x = 10118; x < 10462; x += 7.4) tree(S(x, 10.6), 1.25, "leaf", Math.round(x));
  for (let x = 10122; x < 10520; x += 24) lamp(S(x, 12.4), 9, false);
  walk([S(10118, 51), S(10526, 51)], 3, 0, (x, y, dx, dy, at) => { const z = heightAt(x, y); rod([x, y], z - 0.2, [x, y], z + 2.5, 0.08, 0x5b6167); box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 2.8, 0.14, z + 0.4, z + 2.3, plain(Math.floor(at / 3) % 5 === 4 ? WHITE : GREEN)); });
  // cars in the parking lane and the service ground, coaches waiting, the white minibuses of the protocol
  const park = (x0: number, x1: number, d: number, full: number, seed: number) => { for (let x = x0, i = 0; x < x1; x += 3, i++) if (hash(seed, i) < full) car(...S(x, d), hash(seed, i, 2) < 0.5 ? N : [-N[0], -N[1]], seed + i); };
  park(10118, 10486, 6.4, 0.6, 81); park(10122, 10196, 16, 0.55, 82); park(10262, 10318, 16.5, 0.5, 83); park(10270, 10316, 40, 0.7, 84); park(10384, 10398, 14, 0.8, 85); park(10448, 10490, 24, 0.6, 86);
  for (const [x, d, l, c] of [[10270, 25, 12, 0xf4f5f3], [10286, 25.5, 12, 0xf4f5f3], [10302, 26, 12, 0x3f9f6f], [10474, -5, 12, 0xf4f5f3], [10488, -5, 7, 0x20262d], [10236, -5, 7, 0x20262d], [10226, -5, 7, 0x20262d], [10145, 3, 12, 0x2c56a6], [10461, 34, 7, 0xf4f5f3]]) coach(...S(x, d), U, l, c);
  for (let i = 0; i < 5; i++) coach(...S(10492 + i * 7.6, 5.4), N, 7, i % 2 ? 0x20262d : 0xf4f5f3);
  gable(s, S(10521, 30), 11, 7, 3, 1.4);
  canopy(rect(S(10258, 45), U, 8, 3), 2.6, WHITE);
  for (let x = 10135; x < 10460; x += 36) lamp(S(x, 37), 6, false);
  for (let i = 0; i < 40; i++) { const x = 10125 + hash(i, 91) * 340, [a, b] = S(x, i % 3 ? 37 + hash(i, 92) * 3 : 46.6); person(a, b, 800 + i); }
}

export const garden: Resort = {
  name: "garden", zone: ZONES.garden,
  tree: (x, y, r, k) => {
    if (inBowl(x, y) || onPath(x, y, Math.min(r, 3) * 0.6) || y > S(x, 53)[1] || inside(YARD, x, y)) return null;
    if (y > 14285 && x < 10420) return k < 0.72 ? "pine" : "leaf";
    return k < 0.08 && r < 3 ? "palm" : k < 0.4 ? "pine" : "leaf";
  },

  ground({ paint, way, ring }) {
    paint(ccw(ZONES.garden), C.LAWN);
    // the bare earth over the winding glass house
    paint(curve([[10214, 14240], [10250, 14246], [10290, 14244], [10330, 14250], [10350, 14242], [10340, 14241], [10280, 14240], [10230, 14240]]), C.SOIL);
    paint(curve([[10343, 14244], [10352, 14262], [10366, 14256], [10364, 14244]]), C.SOIL);
    // the walks
    for (const l of TRACKS) way(l, 1.6, C.SOIL);
    for (const [w, l] of PATHS) way(l, w, C.KORDON);
    way(EAST, 9, C.PAVERS); way(MAIN, 11, C.KORDON); way(MAIN, 0.5, C.PLAZA);
    paint(arc([10389, 14320], 9.6, 0, 350, 28), C.KORDON); paint(arc([10389, 14320], 4.4, 0, 350, 20), C.LAWN);
    // the paving round the stage, the way past its back
    paint(ccw([...arc(SEAT, FIRST, 55, 205, 30), APEX, [10430, 14206], [10446, 14212], [10478, 14244], [10496, 14268]]), C.PLAZA);
    paint(ccw([...arc(SEAT, 47, 62, 198, 24), ...arc(SEAT, 45.6, 62, 198, 24).reverse()]), C.KORDON);
    // the maze: lawn and beds, white walks, stone terraces and steps
    paint(curve([M(230, 250), M(330, 160), M(500, 190), M(500, 300), M(660, 360), M(740, 540), M(880, 660), M(890, 760), M(760, 830), M(630, 770), M(520, 690), M(350, 700), M(150, 690), M(0, 700), M(0, 590), M(160, 540), M(230, 420)]), C.LAWN);
    paint(ccw(ml(262, 290, 322, 245, 385, 310, 385, 394, 262, 372)), C.BEDS);
    paint(ccw(ml(375, 310, 462, 316, 470, 406, 370, 394)), C.SOIL); paint(ccw(ml(632, 575, 718, 584, 716, 668, 632, 670)), C.BEDS);
    paint(ccw(ml(470, 412, 632, 412, 632, 566, 470, 566)), C.PLAZA);
    for (const l of [...KNOTS, ...WAVES]) way(l, 2.2, C.PLAZA);
    ring(ml(482, 424, 620, 424, 620, 554, 482, 554), 1.2, C.PLAZA);
    paint(ccw(ml(598, 320, 712, 325, 712, 455, 640, 455, 596, 408)), C.PAVE);
    paint(ccw(ml(236, 262, 330, 186, 362, 216, 268, 296)), C.STEPS); paint(ccw(ml(720, 790, 840, 700, 876, 742, 752, 812)), C.STEPS);
    // terraces of the cafes, the spiral floors, the kiosk row
    paint(curve([M(560, 30), M(690, -5), M(790, 20), M(900, 130), M(950, 260), M(1060, 370), M(1000, 400), M(860, 330), M(700, 250), M(590, 200)]), C.KORDON);
    paint(curve([E(30, 170), E(120, 130), E(250, 122), E(360, 138), E(520, 172), E(520, 200), E(420, 230), E(300, 270), E(150, 250), E(60, 215)]), C.KORDON);
    paint(curve([E(805, 420), E(890, 470), E(910, 600), E(900, 780), E(800, 800), E(770, 650), E(780, 520)]), C.KORDON);
    way(el(866, 100, 812, 280, 750, 470, 690, 690, 630, 920), 7.6, C.KORDON);
    for (const [px, py, r] of SPIRALS) { const q = E(px, py); paint(arc(q, r, 0, 350, 24), C.PLAZA); ring(arc(q, r * 0.72, 0, 350, 24), 0.5, C.KORDON); ring(arc(q, r * 0.38, 0, 350, 20), 0.5, C.KORDON); }
    paint(curve([[10262, 14293], [10272, 14300], [10290, 14294], [10299, 14279], [10290, 14272], [10272, 14276], [10261, 14284]]), C.KORDON);
    paint(ccw(YARD), C.CONCRETE);
    // the north: the service ground, its footway, the pale drive with its parking lane, the median
    paint(ccw([[10095, 14340], [10112, 14346.5], [10112, 14322]]), C.PLAZA);
    paint(band(10112, 10531, -11, 50), C.PLAZA);
    paint(band(10112, 10531, 44, 50), C.KORDON);
    paint(band(10112, 10531, -11, 9), C.CONCRETE);
    for (let x = 10114; x < 10484; x += 9) way([S(x, -1.6), S(x + 4.5, -1.6)], 0.25, C.LINE);
    way([S(10114, 4), S(10484, 4)], 0.2, C.LINE);
    for (let x = 10116; x < 10484; x += 3) way([S(x, 4.2), S(x, 8.8)], 0.16, C.LINE);
    paint(band(10114, 10466, 9.4, 11.8), C.LAWN);
    paint(curve([[10478, 14446], [10488, 14470], [10500, 14473], [10511, 14460], [10505, 14441], [10490, 14434]]), C.LAWN);
    paint(curve([[10441, 14432], [10452, 14428], [10463, 14440], [10455, 14447]]), C.KORDON);
    // the green-roofed lavatory house in the eastern wood and its planted bend
    paint(curve([[10519, 14400], [10525, 14419], [10541, 14416], [10539, 14398], [10529, 14396]]), C.KORDON);
    way([[10525, 14380], [10544, 14388]], 1.2, C.PLAZA);
  },

  shapes(s) {
    const { block, hedge, turn, canopy, heightAt } = s;
    amphitheatre(s); maze(s); terraces(s); walks(s); north(s); woods(s);
    { const z = block(ccw([[10526, 14410], [10528, 14403], [10536, 14406], [10534, 14413]]), 3.4, 0xece6d6, 0x93ab98, { roof: Roof.HIP, slope: 0.3 }); canopy(rect([10522, 14408], [0.93, 0.37], 4, 3), 2.6, 0xe9e4da); hedge([[10531, 14385], [10528, 14394], [10533, 14401], [10541, 14401]], 1.3, 1.1, z | 0); }
    { const q: P = [10389, 14320], z = heightAt(...q); turn(...q, [[z, 4.6], [z + 0.45, 4.6]], 0xd9d3c4); s.tree(q, 4, "leaf", 41); }
  },
};
