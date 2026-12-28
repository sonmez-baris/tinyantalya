// The Expo grounds round the Kubbe Restoran at COP31: its glass dome on the island in the ring canal with four bridges, the Olive restaurant,
// Vegan Square, the flower of the Zero Waste Museum, the serpentine pergola, the pond garden, the lawns and the Green Zone transfer gate.
// Read off the aerial photograph of November 2026 (colours, what stood), satellite of summer 2026 and OpenStreetMap (metres), the Blue Zone map.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, thick, walk } from "../grid.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f3ee, CREAM = 0xe9e4da, BLUE = 0x2c56a6, GREEN = 0x3f9f6f, WOOD = 0x8a5a3c, GLASS = 0x8fb3c4;
/** The middle of dome and canal; the radii of the dome's drum, the island, the water and the walk round it. */
const O: P = [10271.5, 14065], DRUM = 34, ISLE = 50, RING = 76, WALK = 86;
const polar = (r: number, a: number, [x, y]: P = O): P => [x + Math.cos((a * Math.PI) / 180) * r, y + Math.sin((a * Math.PI) / 180) * r];
const circle = (r: number, q: P = O, n = 56) => ccw(arc(q, r, 0, 360 - 360 / n, n - 1));
/** The angles of the four bridges over the canal. */
const BRIDGES = [44, 132, 206, 316];
/** The maze to the north-east is the garden's: the lawn goes round it. */
const BASE: P[] = [[10170, 13992], [10205, 13935], [10250, 13870], [10290, 13830], [10300, 13777], [10500, 13870], [10520, 13940], [10470, 13990], [10500, 14075], [10480, 14098], [10385, 14098], [10385, 14182], [10375, 14215], [10330, 14240], [10230, 14240], [10175, 14185], [10170, 14125], [10190, 14080], [10178, 14012]];
/** The canal's arm to the lake; both banks end where the lake's own shores begin, under the wooden bridge. */
const ARM_N: P[] = [[10318, 14112], [10329, 14096], [10340, 14079], [10352, 14068], [10364, 14061], [10378, 14056], [10394, 14055], [10410, 14060], [10424, 14056], [10445, 14055], [10462, 14056], [10492, 14050]];
const ARM_S: P[] = [[10476, 14008], [10462, 14012], [10445, 14017], [10420, 14023], [10400, 14028], [10382, 14034], [10362, 14039], [10345, 14043], [10330, 14030]];
/** The wooden bridge at the arm's end, from the south bank to the north. */
const PIER_S: P = [10440, 13974], PIER_N: P = [10488, 14086];
/** The square lawn south of the arm, with its white walks. */
const LAWN: P[] = [[10341, 14008], [10355, 14029], [10391, 14015], [10373, 13973]];
/** The pergola: the wavy white edge of its roof, west to east. */
const WAVE: P[] = [[10229, 14202], [10240, 14209], [10253, 14208], [10260, 14203], [10267, 14196], [10276, 14192], [10285, 14191], [10295, 14193], [10302, 14197], [10310, 14204], [10318, 14211], [10329, 14215], [10338, 14214], [10345, 14211], [10351, 14205], [10360, 14210]];
/** Vegan Square: its two curved houses and the lines of their steps. */
const VEG_W: P[] = [[10306.7, 13965], [10309.4, 13974], [10312.6, 13973], [10312.6, 13962], [10314.5, 13956], [10319, 13950], [10315.5, 13947.5], [10310, 13954], [10307, 13959]];
const VEG_E: P[] = [[10330.5, 13985], [10332, 13989], [10338, 13987], [10348, 13980], [10350, 13975], [10347.5, 13969.5], [10345.5, 13971], [10339, 13979.5]];
const STEPS_W: P[] = [[10313, 13977], [10313, 13966], [10315.5, 13957], [10320, 13951], [10323, 13946]], STEPS_E: P[] = [[10326, 13985], [10333, 13981.5], [10340, 13976], [10345, 13969.5], [10348, 13964]];
/** The pond garden: its water, pavilions (middle, axis, length, width) and boardwalk. */
const POND = curve([[10250, 13898], [10260, 13899], [10268, 13895], [10280, 13897], [10281, 13887], [10274, 13881], [10266, 13877], [10258, 13872], [10250, 13874], [10246, 13881], [10248, 13890]], 4);
const HOUSES: [P, P, number, number][] = [[[10241, 13887], [0.3, 0.95], 13, 8], [[10248, 13903], [0.8, 0.6], 11, 4], [[10258, 13907], [1, 0.1], 6, 4.5], [[10267, 13905], [0.9, -0.45], 7, 4.5], [[10259, 13861], [0.95, 0.3], 8, 4.5], [[10287, 13875], [0.35, -0.94], 11, 4]];
/** The museum's petals: body, the arm that runs on from its tip, the body's midrib and the arm's planted strip. */
const PETALS: { body: P[]; arm: P[]; rib: P[]; strip: P[] }[] = [
  { body: [[10349, 13901], [10359, 13905], [10366, 13905], [10373, 13903], [10383, 13897], [10379, 13895], [10368, 13892], [10356, 13893], [10345, 13897]], arm: [[10331, 13925], [10336, 13925], [10337, 13913], [10349, 13901], [10345, 13897], [10334, 13911]], rib: [[10380, 13897], [10366, 13899], [10349, 13899]], strip: [[10333.5, 13923], [10335.5, 13912], [10341, 13905], [10347, 13900]] },
  { body: [[10358, 13871], [10369, 13871], [10372, 13877], [10378, 13883], [10388, 13889], [10398, 13889], [10396, 13885], [10386, 13875], [10377, 13870], [10367, 13867], [10357, 13867]], arm: [[10342, 13872], [10343, 13875], [10349, 13872], [10358, 13871], [10357, 13867], [10347, 13868]], rib: [[10392, 13886], [10378, 13875], [10360, 13869]], strip: [[10343.5, 13873], [10349, 13870], [10357, 13869]] },
  { body: [[10404, 13852], [10408, 13857], [10405, 13864], [10404, 13872], [10405, 13881], [10408, 13886], [10411, 13891], [10415, 13879], [10415, 13871], [10411, 13856], [10406, 13850]], arm: [[10387, 13837], [10387, 13840], [10397, 13845], [10404, 13852], [10406, 13850], [10398, 13842]], rib: [[10411, 13887], [10410, 13870], [10406, 13854]], strip: [[10388.5, 13839], [10398, 13844], [10404.5, 13850.5]] },
  { body: [[10441, 13869], [10443, 13870], [10441, 13879], [10438, 13887], [10432, 13893], [10423, 13900], [10424, 13888], [10426, 13882], [10433, 13874]], arm: [[10439, 13856], [10435, 13848], [10438, 13846], [10443, 13860], [10443, 13870], [10441, 13869]], rib: [[10425, 13896], [10435, 13884], [10441, 13871]], strip: [[10437, 13848], [10441.5, 13860], [10442, 13868]] },
  { body: [[10431, 13909], [10437, 13902], [10443, 13895], [10453, 13890], [10454, 13894], [10451, 13902], [10446, 13909], [10441, 13914], [10434, 13918], [10429, 13918]], arm: [[10453, 13890], [10462, 13889], [10470, 13888], [10478, 13891], [10476, 13896], [10467, 13892], [10454, 13894]], rib: [[10433, 13915], [10443, 13903], [10453, 13893]], strip: [[10455, 13892], [10466, 13890.5], [10476, 13893]] },
];
/** The tree masses the photograph shows (outline, how many): the north bank of the arm, round the museum, the pergola's garden, by the gates. */
const GROVES: [P[], number][] = [
  [[[10334, 14112], [10345, 14090], [10362, 14072], [10385, 14065], [10416, 14064], [10416, 14084], [10395, 14086], [10368, 14095], [10346, 14112]], 110],
  [[[10421, 14064], [10455, 14064], [10464, 14076], [10448, 14071], [10434, 14076], [10432, 14085], [10421, 14084]], 26],
  [[[10310, 13832], [10345, 13818], [10400, 13838], [10495, 13880], [10495, 13902], [10470, 13876], [10440, 13860], [10412, 13835], [10378, 13838], [10352, 13860], [10338, 13866], [10322, 13886]], 170],
  [[[10318, 13846], [10342, 13846], [10342, 13864], [10330, 13898], [10320, 13912], [10314, 13884]], 40],
  [[[10443, 13918], [10470, 13920], [10488, 13910], [10490, 13936], [10470, 13940], [10446, 13935]], 26],
  [[[10416, 13974], [10434, 13976], [10444, 13998], [10436, 14012], [10420, 14014], [10417, 13998]], 20],
  [[[10456, 13958], [10482, 13958], [10482, 13964], [10482, 13990], [10468, 14004], [10455, 13990]], 18],
  [[[10268, 14166], [10292, 14170], [10290, 14182], [10270, 14178]], 12], [[[10318, 14180], [10342, 14182], [10346, 14196], [10322, 14196]], 16], [[[10244, 14164], [10262, 14168], [10258, 14178], [10246, 14176]], 8],
  [[[10356, 14104], [10383, 14098], [10383, 14128], [10370, 14134]], 20], [[[10173, 14165], [10196, 14168], [10214, 14188], [10208, 14204], [10180, 14186]], 30],
  [[[10228, 13934], [10240, 13912], [10290, 13930], [10296, 13940], [10262, 13942]], 26], [[[10292, 13860], [10303, 13862], [10302, 13898], [10292, 13912], [10286, 13898]], 22],
];
/** White shelters for smokers, as the Blue Zone map marks them. */
const SHELTERS: P[] = [[10178, 14149], [10209, 14007], [10286, 13973], [10345, 14011], [10324, 13944], [10301, 13811]];

export const dome: Resort = {
  name: "dome", zone: ZONES.dome,
  decks: [{ p: circle(WALK + 2, O, 36), out: 5 }],
  lamps: [
    arc(O, 81, 52, 124, 10), arc(O, 81, 140, 198, 8), arc(O, 81, 214, 308, 12),
    [[10172, 14144], [10204, 14158], [10236, 14156], [10268, 14162], [10300, 14158], [10334, 14142]],
    [[10192, 14008], [10214, 13996], [10250, 13980], [10288, 13972], [10300, 13950], [10308, 13926], [10322, 13886], [10324, 13852]],
    [[10312, 13937], [10342, 13951], [10374, 13961], [10400, 13962]], [[10348, 14110], [10374, 14098], [10420, 14091], [10468, 14096]],
    // round the museum, the square lawn, the yards of the restaurant and Vegan Square, the pergola's garden, the pond
    [[10318, 13920], [10342, 13934], [10368, 13936], [10396, 13945]], [[10424, 13936], [10452, 13942], [10478, 13918], [10474, 13892]], [[10350, 13886], [10376, 13866], [10398, 13852], [10424, 13874]],
    [[10342, 14004], [10372, 13976], [10390, 14013], [10356, 14027]], [[10408, 14012], [10416, 13984]], [[10222, 13968], [10250, 13976]], [[10308, 13946], [10330, 13940], [10350, 13958]], [[10318, 13980], [10340, 13970]],
    [[10236, 14182], [10256, 14190], [10276, 14184], [10300, 14186], [10320, 14200], [10344, 14196]], [[10244, 13898], [10268, 13905], [10288, 13886]],
  ],
  tree: (_x, y, _r, k) => (y < 13865 ? (k < 0.6 ? "pine" : "leaf") : k < 0.14 ? "palm" : k < 0.3 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(ccw(BASE), C.LAWN);
    // the walk round the canal, the broad way north of it, the passage to the one-way gate
    paint(circle(WALK), C.KORDON); way(arc(O, 93, 38, 142, 20), 10, C.KORDON); way([[10350, 14138], [10374, 14158], [10392, 14176]], 11, C.PLAZA);
    way([[10171, 14143], [10188, 14146], [10205, 14160], [10214, 14170]], 7, C.KORDON); way([[10182, 14012], [10200, 14003], [10214, 13996], [10250, 13980], [10288, 13972]], 8, C.KORDON);
    // the walks south: down to the pond garden and the service road, east to the two-way gate
    way([[10290, 13975], [10303, 13950], [10311, 13924], [10316, 13905]], 8, C.KORDON); way([[10310, 13928], [10340, 13946], [10376, 13960], [10404, 13966]], 8, C.KORDON);
    way([[10218, 13922], [10250, 13924], [10282, 13917], [10303, 13912]], 5, C.KORDON); way([[10282, 13916], [10302, 13899], [10305, 13891], [10312, 13873], [10315, 13860], [10314, 13849], [10311, 13839], [10304, 13829], [10292, 13821]], 6, C.KORDON);
    way([[10292, 13821], [10310, 13815], [10332, 13810.5], [10357, 13808]], 7, C.TARMAC);   // the depot drive joins the service road
    way([[10419, 13955], [10446, 13951], [10478, 13954], [10500, 13954]], 7, C.TARMAC); way([[10421, 13958], [10430, 13966], [10437, 13973]], 9, C.KORDON);
    // the restaurant's yard, Vegan Square and the toilets' apron
    paint(ccw([[10184, 13983], [10204, 13996], [10230, 13975], [10258, 13966], [10262, 13945], [10232, 13925], [10214, 13924]]), C.PLAZA);
    paint(ccw([[10298, 13978], [10318, 13992], [10336, 13992], [10354, 13977], [10352, 13962], [10333, 13940], [10310, 13938], [10299, 13953]]), C.PAVE); paint(curve([[10321, 13975], [10331, 13966], [10334, 13953], [10327, 13950], [10318, 13962]], 4), C.KORDON);
    paint(rect([10289, 13955], [0.42, -0.91], 22, 12), C.CONCRETE);
    // round the museum: white forecourt on the north, terraces between the petals
    paint(curve([[10366, 13922], [10385, 13938], [10408, 13946], [10428, 13938], [10434, 13920], [10420, 13905], [10395, 13900], [10374, 13908]], 4), C.PLAZA);
    way([[10399, 13964], [10397, 13945], [10400, 13922]], 7, C.PLAZA); way([[10392, 13946], [10366, 13936], [10340, 13936], [10318, 13926]], 4, C.KORDON); way([[10422, 13938], [10450, 13944], [10470, 13936], [10480, 13918], [10478, 13900], [10456, 13884], [10430, 13884]], 3.4, C.KORDON);
    paint(curve([[10352, 13903], [10368, 13884], [10388, 13874], [10398, 13858], [10414, 13868], [10430, 13872], [10440, 13890], [10428, 13906], [10400, 13900], [10374, 13912]], 4), C.PAVE);
    // the square lawn, its walks and the little squares over the water
    way([...LAWN, LAWN[0]], 7, C.KORDON); paint(ccw(LAWN), C.LAWN); way([[10310, 14016], [10341, 14008]], 7, C.KORDON); way([[10373, 13973], [10388, 13962]], 6, C.KORDON);
    way([[10391, 14015], [10406, 14016], [10416, 14004], [10414, 13988], [10420, 13978]], 3.6, C.KORDON); paint(circle(7.5, [10407, 14001], 24), C.KORDON); paint(circle(4.5, [10407, 14001], 18), C.BEDS);
    for (const q of [[10362, 14030], [10374, 14027], [10392, 14021]] as P[]) paint(rect(q, [0.94, -0.34], 7, 7), C.PLAZA);
    // north of the arm: the winding walk, the round bed at the bridge's end
    way([[10340, 14120], [10350, 14108], [10370, 14099], [10395, 14092], [10420, 14088], [10445, 14090], [10468, 14096], [10490, 14092]], 7, C.KORDON); way([[10434, 14089], [10437, 14077], [10448, 14073], [10458, 14080], [10454, 14090]], 3, C.KORDON);
    way([[10418, 14088], [10418, 14062]], 2.4, C.KORDON);
    // ---- the water: the ring and its arm to the lake, their white kerbs, the island
    paint(circle(RING), C.POND); ring(circle(RING), 1.6, C.RIM); paint(ccw([...ARM_N, [10498, 14052], [10486, 14009], ...ARM_S]), C.POND); way(ARM_N, 1.4, C.RIM); way(ARM_S, 1.4, C.RIM);
    paint(circle(ISLE), C.PLAZA); ring(circle(ISLE), 1.6, C.RIM); ring(circle(43), 2, C.KORDON);
    way(arc(O, 46.4, 140, 196, 10), 3.6, C.BEDS); way(arc(O, 46.4, 216, 306, 16), 3.6, C.BEDS); way(arc(O, 46.4, 326, 348, 6), 3.6, C.BEDS);
    // ---- the pergola's garden and the bare earth of the bank behind it
    paint(ccw([...WAVE, [10366, 14202], [10367, 14182], [10376, 14192], [10373, 14214], [10346, 14232], [10330, 14240], [10232, 14240], [10217, 14226], [10220, 14212]]), C.SOIL);
    way(WAVE.map(([x, y]): P => [x, y - 6]), 5, C.KORDON); paint(curve([[10214, 14180], [10226, 14196], [10246, 14199], [10262, 14190], [10250, 14178], [10232, 14172], [10216, 14172]], 4), C.KORDON);
    paint(curve([[10316, 14198], [10340, 14204], [10358, 14198], [10361, 14180], [10352, 14168], [10342, 14180], [10330, 14194]], 4), C.KORDON); paint(circle(9, [10338, 14153], 24), C.KORDON); paint(circle(5.5, [10338, 14153], 18), C.LAWN);
    // ---- the pond garden: paving round the water, the pond with its stone edge, the boardwalk over it
    ring(POND, 6, C.KORDON); ring(POND, 1.8, C.SETTS); paint(POND, C.POND);
    way([[10255, 13871], [10257, 13877], [10262, 13879], [10263, 13885], [10268, 13884]], 2.2, C.BOARDS); way([[10247, 13903], [10252, 13899], [10262, 13901], [10272, 13899]], 3, C.KORDON);
    // the service corner's yard
    paint(rect([10309, 13800], [0.9, 0.42], 16, 17), C.PAVERS);
  },

  shapes(s) {
    const { add, prism, turn, box, rod, block, canopy, table, parasol, board, boulder, heightAt, plain, person, crowd, clear, on, footbridge, tree, palm, lamp } = s, g = heightAt(...O), night = 0xffd08a;
    const bar = (a: P, za: number, b: P, zb: number, r: number, c: number, neon?: number) => add({ k: "limb", from: [...a, za], to: [...b, zb], r0: r, r1: r, c, dark: true, neon });
    /** A mass of trees inside an outline, wherever the ground is free. */
    const grove = (p: P[], n: number, seed: number) => {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
      for (let k = 0, put = 0; k < n * 5 && put < n; k++) { const q: P = [x0 + hash(seed, k, 3601) * w, y0 + hash(seed, k, 3602) * h], c = s.classAt(...q); if (!inside(p, ...q) || (c !== C.LAWN && c !== C.SOIL) || !clear(...q, 1.3)) continue; put++; const t = hash(seed, k, 3603), r = 1.5 + hash(seed, k, 3604) * 1.6; if (t < 0.08) palm(q, 6 + r * 1.4, seed + k, 2.2); else tree(q, r, t < 0.34 ? "pine" : "leaf", seed * 100 + k); }
    };
    /** The security fence: mesh 2.4 m high between posts, strips of banner in the zones' colours. */
    const fence = (l: P[], colours: number[]) => walk(l, 3, 0, (x, y, dx, dy, at) => { if (!on([x, y])) return; const z = heightAt(x, y), k = Math.round(at / 3); rod([x, y], z - 0.2, [x, y], z + 2.5, 0.09, 0x5b6167); box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3, 0.1, z + 0.2, z + 2.2, plain(0x9aa3a8, 0x9aa3a8, { airy: true })); if (k % 3 !== 2) { const c = colours[k % colours.length]; box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 2.6, 0.18, z + 0.8, z + 2.1, plain(c, c)); } });
    /** A tall pole with a banner of a zone's colour. */
    const banner = (q: P, c: number) => { const z = heightAt(...q); rod(q, z, q, z + 6, 0.11, 0xd9dcdb); box(q[0] + 0.65, q[1], [1, 0], 1.1, 0.12, z + 2.6, z + 5.8, plain(c, c, { airy: true })); };

    // ---- the Kubbe Restoran: a glazed drum on white struts, the dome of glass in twenty-two ribs, its cap
    prism(circle(DRUM - 0.6, O, 44), g - 0.5, g + 4.8, { wall: Wall.CURTAIN, wc: 0x7d97a2, rc: WHITE });
    for (let k = 0; k < 44; k++) { const a = k * (360 / 44) + 4; rod(polar(DRUM - 0.3, a), g, polar(DRUM - 0.3, a), g + 4.8, 0.22, WHITE); if (k % 2 === 0) { rod(polar(DRUM + 2.6, a), g, polar(DRUM, a + 4), g + 5.2, 0.32, WHITE); if (Math.sin((a * Math.PI) / 180) < 0.2) box(...polar(DRUM - 0.3, a + 4), unit(polar(1, a + 94), O), 2.6, 0.3, g + 0.3, g + 3.4, plain(0x4b5c69, 0x4b5c69, { neon: night })); } }
    turn(...O, [[g + 4.8, DRUM + 1.4], [g + 5.7, DRUM + 0.9]], WHITE);
    { const z0 = g + 5.7, H = 16, R = (DRUM * DRUM + H * H) / (2 * H), mid = z0 + H - R, radius = (z: number) => Math.sqrt(Math.max(0.04, R * R - (z - mid) ** 2)), ribs = Array.from({ length: 154 }, (_, k) => (k % 7 === 0 ? 0xe4ecee : k % 14 < 7 ? 0x9dbcc8 : 0x93b3c0));
      add({ k: "lathe", x: O[0], y: O[1], prof: Array.from({ length: 13 }, (_, k): P => { const z = z0 + H * Math.sin((k / 12) * 1.5708); return [z, radius(z)]; }), tex: Tex.PLAIN, c: 0x9dbcc8, seed: 1, gores: ribs, neon: 0x24545e });   // lit from inside at night
      for (let k = 0; k < 22; k++) for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map((j): [P, number] => { const z = z0 + H * Math.sin((j / 6) * 1.45); return [polar(radius(z) + 0.05, k * (360 / 22)), z]; }); bar(a[0], a[1], b[0], b[1], 0.14, 0xe4ecee, 0x5fa8b2); }
      for (const h of [3.6, 7, 10, 12.6, 14.6]) add({ k: "lathe", x: O[0], y: O[1], prof: [[z0 + h, radius(z0 + h) + 0.12], [z0 + h + 0.22, radius(z0 + h + 0.22) + 0.12]], tex: Tex.PLAIN, c: 0xd5e2e6, seed: 1, neon: 0x6fb8c0 });
      add({ k: "lathe", x: O[0], y: O[1], prof: [[z0 + H - 0.3, 3.6], [z0 + H + 0.6, 3], [z0 + H + 1.1, 0.4]], tex: Tex.PLAIN, c: WHITE, seed: 1, neon: 0x7fc8d0 }); rod(O, z0 + H + 1, O, z0 + H + 3.4, 0.14, 0xd9dcdb);
      for (let k = 0; k < 22; k++) { const a = k * (360 / 22); add({ k: "lathe", x: polar(radius(z0 + 0.5) + 0.2, a)[0], y: polar(radius(z0 + 0.5) + 0.2, a)[1], prof: [[z0 + 0.2, 0.3], [z0 + 0.8, 0.2]], tex: Tex.PLAIN, c: 0xe4ecee, seed: k, neon: 0x7fe0e8 }); } }
    // its four doors at the bridges, under white porches; the name over the south one
    for (const a of BRIDGES) { const u = unit(O, polar(1, a)), q = polar(DRUM + 2.6, a); prism(rect(q, u, 5.4, 8.6), g + 3.8, g + 4.4, plain(WHITE, 0xfaf9f6)); for (const e of [-3.8, 3.8]) rod([q[0] + u[0] * 2.3 - u[1] * e, q[1] + u[1] * 2.3 + u[0] * e], g, [q[0] + u[0] * 2.3 - u[1] * e, q[1] + u[1] * 2.3 + u[0] * e], g + 3.9, 0.2, WHITE); box(...polar(DRUM - 0.1, a), u, 0.5, 4.4, g, g + 3.3, plain(0x39495a, 0x39495a, { neon: night })); }
    board(10256, 14021, g + 4.4, "KUBBE RESTORAN", 2, 0x2a4a5c, WHITE);
    // tables of the restaurant on the island under white parasols, low shrubs and palms along its edge
    for (let a = 222; a <= 300; a += 7) if (Math.abs(a - 316) > 14) { const q = polar(39, a); table(q, 0xf4f1ea, (a * Math.PI) / 180); if (a % 14 === 12) parasol(polar(40.6, a + 2), WHITE, 1.7); }
    for (let a = 334; a <= 560; a += 9) { const q = polar(46.4, a % 360); if (BRIDGES.every(b => Math.abs((a % 360) - b) > 9)) { if (a % 27 === 1) palm(q, 6.5, a, 2); else tree(q, 1.3 + hash(a, 3601) * 0.5, "bush", a); } }
    crowd(circle(42), 46, 3602);
    // ---- the four bridges, the white fountain lines in the water, the tall lamp masts
    for (const a of BRIDGES) { footbridge(polar(ISLE - 1.5, a), polar(RING + 1.5, a), 6.4, 0.2, 0xd9d2c4, WHITE); for (const r of [55, 71]) lamp(polar(r, a + 2.6), 3.2); for (let k = 0; k < 3; k++) person(...polar(55 + k * 7, a + (hash(a, k, 3603) - 0.5) * 3), a * 7 + k); }
    for (const [from, to] of [[96, 122], [168, 197], [236, 284]]) for (let a = from; a <= to; a += 1.9) { const q = polar(63 + Math.sin(((a - from) / (to - from)) * 3.14) * 3, a); add({ k: "lathe", x: q[0], y: q[1], prof: [[g, 0.5], [g + 0.5, 0.3], [g + 1, 0.12]], tex: Tex.PLAIN, c: 0xe6f4f6, seed: Math.round(a), neon: 0x57d8e8 }); }
    for (const a of [66, 118, 222, 338]) { const q = polar(79, a), z = heightAt(...q), t = polar(73, a); rod(q, z, q, z + 15, 0.22, 0xe9ebea); bar(q, z + 15, t, z + 14.4, 0.14, 0xe9ebea); box(...t, unit(O, q), 1.8, 0.7, z + 13.9, z + 14.3, plain(WHITE, WHITE, { neon: 0xfff2d0 })); add({ k: "lamp", x: t[0], y: t[1], b: z, h: 14, warm: false }); }
    // benches and planters on the outer walk, the delegates strolling
    for (let a = 58; a < 396; a += 12) { const q = polar(79.6, a % 360), u = unit(O, q); if (BRIDGES.some(b => Math.abs((a % 360) - b) < 8) || (a % 360 < 34 || a % 360 > 336)) continue; const z = heightAt(...q); box(q[0], q[1], [-u[1], u[0]], 2.4, 0.7, z, z + 0.5, plain(WOOD, 0xb98a5c)); if (a % 24 === 10) { const w = polar(83.6, a % 360); box(w[0], w[1], [-u[1], u[0]], 2.2, 2.2, z, z + 0.7, plain(CREAM, 0x6f8f4a)); tree(w, 1.2, "bush", a + 3610); } }
    for (let k = 0; k < 120; k++) { const a = 45 + hash(k, 3604) * 280, q = polar(78 + hash(k, 3605) * 7, a); if (clear(...q, 0.5)) person(...q, 3620 + k); }
    for (let k = 0; k < 24; k++) { const q = polar(90 + hash(k, 3606) * 6, 44 + hash(k, 3607) * 96); if (clear(...q, 0.5)) person(...q, 3750 + k); }

    // ---- the wooden bridge at the arm's end: broad planks rising over the water, two pale waving bands
    footbridge(PIER_S, PIER_N, 13, 0.9, 0xb9906a, CREAM);
    { const u = unit(PIER_S, PIER_N), l = Math.hypot(PIER_N[0] - PIER_S[0], PIER_N[1] - PIER_S[1]), z = Math.max(heightAt(...PIER_S), heightAt(...PIER_N));
      for (let d = 0.6; d < l; d += 1.2) for (const [off, ph] of [[-2.8, 0], [2.8, 2.2]]) { const e = off + Math.sin(d / 7 + ph) * 1.7, x = PIER_S[0] + u[0] * d - u[1] * e, y = PIER_S[1] + u[1] * d + u[0] * e, h = z + 0.55 + Math.sin((d / l) * Math.PI) * 0.9; box(x, y, unit([0, 0], [u[0] - u[1] * Math.cos(d / 7 + ph) * 0.24, u[1] + u[0] * Math.cos(d / 7 + ph) * 0.24]), 1.4, 0.9, h, h + 0.1, plain(0xe6dccb)); }
      for (let d = 8; d < l; d += 18) for (const e of [-6.2, 6.2]) lamp([PIER_S[0] + u[0] * d - u[1] * e, PIER_S[1] + u[1] * d + u[0] * e], 3.6);
      for (let k = 0; k < 16; k++) { const d = 4 + hash(k, 3608) * (l - 8), e = (hash(k, 3609) - 0.5) * 9; person(PIER_S[0] + u[0] * d - u[1] * e, PIER_S[1] + u[1] * d + u[0] * e, 3660 + k); } }
    // low white walls along the arm's north bank, a little float with its jet
    for (const l of [[[10350, 14066], [10362, 14062.5], [10376, 14058]], [[10398, 14058], [10412, 14062], [10424, 14058.5], [10438, 14058]]] as P[][]) for (const q of thick(l, 0.8, false)) prism(q, g - 0.5, g + 1, plain(CREAM, WHITE));
    box(10389, 14046, [0.9, -0.4], 3, 1.6, g, g + 0.6, plain(WHITE)); turn(10389, 14046, [[g + 0.6, 0.3], [g + 2.2, 0.08]], 0xe2f7fb);
    // benches and rails on the little squares over the water
    for (const [x, y] of [[10362, 14030], [10374, 14027], [10392, 14021]] as P[]) { s.rail([[x - 3, y + 3.6], [x + 3.4, y + 1.4]], WHITE, 0.07); box(x - 0.6, y - 2, [0.94, -0.34], 3, 0.7, g, g + 0.5, plain(WOOD, 0xb98a5c)); }

    // ---- the square lawn: young trees round it, flowers in the middle
    for (const [a, b] of [[[10343, 14003], [10369, 13975]], [[10359, 14031], [10389, 14019]]] as P[][]) for (let t = 0.08; t < 1; t += 0.17) { const u = unit(a, b), q: P = [a[0] + (b[0] - a[0]) * t - u[1] * 1.2, a[1] + (b[1] - a[1]) * t + u[0] * 1.2]; tree([q[0] - 4.6, q[1] - 2.2], 1.2, "leaf", Math.round(t * 100) + 3670); }
    for (let k = 0; k < 70; k++) { const x = 10358 + (hash(k, 3611) - 0.5) * 17, y = 14004 + (hash(k, 3612) - 0.5) * 6 - (x - 10358) * 0.4; turn(x, y, [[g, 0.6], [g + 0.35, 0.3]], [0x4f7f3a, 0x6f9a4a, 0x4f7f3a, 0xd96a8c][k % 4]); }

    // ---- restaurant Olive: white tents in an L, glazed fronts, tables out in the yard
    { const u = unit([10196.5, 13986], [10227.5, 13935.5]), tent = { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.3, wc: 0xf0eee8, rc: 0xf6f5f0 } as const;
      for (let k = 0; k < 4; k++) prism(rect([10200.4 + u[0] * 14.6 * k, 13979.6 + u[1] * 14.6 * k], u, 14.2, 17), g - 0.4, g + 3.8, tent);
      for (let k = 0; k < 2; k++) prism(rect([10233.2 + k * 10.6, 13944.4 + k * 6.6], [0.85, 0.53], 12, 13), g - 0.4, g + 3.6, tent);
      board(10236, 13934.5, g + 0.4, "OLIVE", 2, 0xffffff, 0x4f6b2f); board(10250, 13941.6, g + 0.4, "WC", 1, 0xffffff, BLUE);
      // lit windows along the tents' fronts, lanterns over the yard
      for (let d = 4; d < 54; d += 4.2) box(10200.4 + u[0] * (d - 7) + u[1] * 8.6, 13979.6 + u[1] * (d - 7) - u[0] * 8.6, u, 2.4, 0.25, g + 0.6, g + 2.6, plain(0x8aa0ac, 0x8aa0ac, { neon: night }));
      for (let d = 0; d < 5; d++) box(10228.6 + d * 4.4, 13936.4 + d * 2.7, [0.85, 0.53], 2.4, 0.25, g + 0.6, g + 2.4, plain(0x8aa0ac, 0x8aa0ac, { neon: night }));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q: P = [10219 + i * 6.4 + j * 3, 13976 - i * 3.6 - j * 5.4]; if (i + j > 4 || !clear(...q, 1.4)) continue; table(q, 0xf4f1ea, i); if ((i + j) % 2 === 0) parasol([q[0] + 1.2, q[1] + 0.8], 0x9aa86a, 1.9); person(q[0] - 1.8, q[1], 3680 + i * 4 + j); }
      crowd([[10226, 13958], [10256, 13964], [10252, 13978], [10226, 13978]], 18, 3681); }
    // the toilets by the walk: white cabins with a blue band
    { const u: P = [0.42, -0.91]; for (let k = -1; k <= 1; k++) { const q: P = [10289 + u[0] * k * 5.4, 13955 + u[1] * k * 5.4]; box(q[0], q[1], u, 5, 7, g, g + 2.8, plain(WHITE, 0xe3e6e6)); box(q[0], q[1], u, 5.1, 7.1, g + 2.2, g + 2.5, plain(BLUE, 0xe3e6e6)); box(q[0], q[1], u, 1.6, 0.8, g + 2.8, g + 3.3, plain(0xb9bfc2)); } board(10288, 13944, g + 0.3, "WC", 1, 0xffffff, BLUE); }

    // ---- Vegan Square: two curved houses with roofs to sit on, white steps down to the yard, green stalls
    for (const [p, steps, side] of [[VEG_W, STEPS_W, 1], [VEG_E, STEPS_E, -1]] as [P[], P[], number][]) {
      prism(ccw(p), g - 0.4, g + 3.4, { wall: Wall.PIERS, wc: CREAM, rc: 0xe6dccb, roof: Roof.FLAT }); for (const q of thick([...p, p[0]], 0.5, false)) prism(q, g + 3.4, g + 3.9, plain(WHITE, WHITE, { neon: 0x8fbf6a }));
      for (let k = 0; k < 3; k++) for (let i = 0; i + 1 < steps.length; i++) { const a = steps[i], b = steps[i + 1], u = unit(a, b), n: P = [-u[1] * side, u[0] * side], o = (k - 1) * 1.5; box((a[0] + b[0]) / 2 + n[0] * o, (a[1] + b[1]) / 2 + n[1] * o, u, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.3, 1.5, g - 0.3, g + 2.4 - k * 0.8, plain(k % 2 ? CREAM : WHITE, k % 2 ? 0xd9d2c4 : WHITE)); }
    }
    for (const [x, y, c] of [[10323, 13968, 0x5f9a3f], [10328.5, 13959, 0x8fb04a], [10323, 13951, 0x3f7f4a], [10318, 13944, 0x8fb04a], [10336, 13950, 0x5f9a3f]] as [number, number, number][]) { block(rect([x, y], [0.9, -0.43], 4.4, 3), 2.5, CREAM, CREAM); prism(rect([x, y - 0.6], [0.9, -0.43], 5.2, 4.2), g + 2.5, g + 3.5, { roof: Roof.HIP, slope: 0.35, wc: c, rc: c }); box(x, y - 1.9, [0.9, -0.43], 3.4, 0.3, g + 1, g + 1.9, plain(0x5a4a3c, 0x5a4a3c, { neon: night })); }
    for (const [x, y] of [[10332, 13964], [10335, 13958], [10330, 13945], [10315, 13940], [10343, 13958], [10322, 13940]] as P[]) { table([x, y], 0xf4f1ea, x); parasol([x + 0.8, y + 0.6], 0x6f9a4a, 1.6); person(x - 1.5, y - 0.3, Math.round(x * 3)); }
      board(10346, 13944, g + 0.6, "VEGAN", 2, 0xffffff, 0x3f7f3a); crowd(VEG_W.concat([[10340, 13946], [10346, 13962]]), 26, 3682);

    // ---- the Zero Waste Museum, a flower: five white petals about its heart, tall slits in their walls, planted arms
    { const z = heightAt(10404, 13905), core = ccw(s.outline(556858129)), white = plain(0xeeede7, 0xf6f5f0);
      const slits = (p: P[], top: number, c: number) => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (u[0] < 0.1) continue; for (let d = 1.6; d < l - 0.8; d += 3.1) box(a[0] + u[0] * d + u[1] * 0.12, a[1] + u[1] * d - u[0] * 0.12, u, 1.1, 0.3, z + 0.6, top - 1.4, plain(c, c, { neon: hash(Math.round(a[0] + d), i, 3691) < 0.75 ? night : undefined })); } };
      const rim = (p: P[], h: number) => { for (const q of thick([...p, p[0]], 0.7, false)) prism(q, h, h + 0.45, plain(0xfaf9f6)); };
      prism(core, z - 1, z + 7.6, white); rim(core, z + 7.6); slits(core, z + 7.6, 0x52626c);
      // its flat roof: seams fanning from the rotunda, skylights, air handlers
      for (const q of [[10378, 13920], [10384, 13903], [10398, 13892], [10415, 13894], [10423, 13910], [10421, 13928]] as P[]) { const u = unit([10401, 13915], q); rod([10401 + u[0] * 9.6, 13915 + u[1] * 9.6], z + 7.8, q, z + 7.8, 0.22, 0xd3d6d4); }
      for (const q of [[10381, 13911], [10391, 13896], [10408, 13893], [10420, 13902]] as P[]) box(...q, unit([10401, 13915], q), 2.4, 4.2, z + 7.6, z + 8.1, plain(0x7d97a2, 0x9fbac4, { neon: night }));
      for (const [x, y] of [[10378, 13920], [10422, 13924], [10424, 13918], [10396, 13890]] as P[]) box(x, y, [0.9, 0.42], 2.6, 1.8, z + 7.6, z + 8.8, plain(0xb9bec1, 0xd9dcdb));
      for (const [i, f] of PETALS.entries()) {
        const body = ccw(f.body), glass = i === 4, h = z + 8.2 - (i % 2) * 0.5;
        prism(body, z - 1, h, glass ? { wall: Wall.GLASS, wc: 0x4f7fa6, rc: 0xf6f5f0, roof: Roof.PLAIN } : white); rim(body, h); if (!glass) slits(body, h, 0x52626c);
        for (const q of thick(f.rib, 0.9, false)) prism(q, h, h + 0.35, plain(0xd3d6d4));
        for (let k = 0; k + 1 < f.rib.length; k++) for (const t of [0.2, 0.55, 0.9]) { const a = f.rib[k], b = f.rib[k + 1], u = unit(a, b), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; for (const e of [-1, 1]) rod([x, y], h + 0.12, [x + u[0] * 3 - u[1] * e * 3.4, y + u[1] * 3 + u[0] * e * 3.4], h + 0.12, 0.12, 0xd3d6d4); }
        const arm = ccw(f.arm); prism(arm, z - 1, z + 4, white); slits(arm, z + 4, 0x6d7a80); rim(arm, z + 4); for (const q of thick(f.strip, 1.9, false)) prism(q, z + 4, z + 4.6, plain(0x6f8f46, 0x7fa052));
      }
      // the glass rotunda over the court, on white columns
      { const q: P = [10401, 13915]; for (let k = 0; k < 10; k++) rod(polar(8.4, k * 36, q), z, polar(8.4, k * 36, q), z + 6.4, 0.24, WHITE); turn(...q, [[z + 6.4, 9.4], [z + 7, 9.2]], WHITE); add({ k: "lathe", x: q[0], y: q[1], prof: [[z + 7, 8.6], [z + 8.6, 7], [z + 9.6, 4], [z + 10, 0.3]], tex: Tex.PLAIN, c: GLASS, seed: 2, gores: Array.from({ length: 48 }, (_, k) => (k % 4 ? 0x8fb0b4 : 0xe4ecee)), neon: 0x4f9a86 }); turn(...q, [[z + 10, 0.8], [z + 10.5, 0.2]], WHITE); }
      { const p = ccw(s.outline(556858119)); block(p, 3, WHITE, 0xe3e6e6); for (const q of thick([...p, p[0]], 0.4, false)) prism(q, z + 3, z + 3.3, plain(GREEN)); }
      // the service racks east of the south petal, the name by the forecourt
      for (let k = 0; k < 4; k++) box(10446 + k * 2.6, 13882 - k * 2.6, [0.7, 0.7], 3, 1.4, z, z + 1.4, plain(0x9aa3a8, 0xc3cacd));
      board(10386, 13929, z + 0.6, "SIFIR ATIK", 2, 0xffffff, 0x2f7a4a); crowd([[10385, 13932], [10415, 13932], [10405, 13966], [10392, 13964]], 34, 3692);
      // the white edges of the petals washed with light at night
      for (const f of PETALS) for (let i = 0; i < f.rib.length; i++) add({ k: "lathe", x: f.rib[i][0], y: f.rib[i][1], prof: [[z + 8.4, 0.5], [z + 8.8, 0.3]], tex: Tex.PLAIN, c: 0xdfe8e4, seed: i, neon: 0x9fe8c0 }); }
    for (const [x, y, c] of [[10382, 13945, 0x5f9a3f], [10415, 13944, 0x2f8fa0], [10420, 13934, 0xd9a23c]] as [number, number, number][]) { turn(x, y, [[g, 1.1], [g + 1, 1.3], [g + 1.1, 0.9]], c); turn(x, y, [[g + 1.1, 0.8], [g + 1.8, 0.2]], 0x4f7f3a); }

    // ---- the two-way gate to the Green Zone: a white tent of twelve peaks over the arches and scanners
    { const u: P = [0.99, -0.14], n: P = [0.14, 0.99], at = (a: number, b: number): P => [10413 + u[0] * a + n[0] * b, 13966 + u[1] * a + n[1] * b];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const q = at((i - 1) * 5.6, (j - 1.5) * 5.6); prism(rect(q, u, 5.6, 5.6), g + 4.2, g + 4.5, { roof: Roof.TENT, slope: 0.55, wc: WHITE, rc: 0xfaf9f6 }); }
      for (const a of [-8.4, 0, 8.4]) for (const b of [-11.2, 0, 11.2]) rod(at(a, b), g, at(a, b), g + 4.3, 0.16, 0xd9dcdb);
      for (const b of [-7, -1.5, 4, 9.5]) { for (const a of [-1, 1]) rod(at(a, b), g, at(a, b), g + 2.4, 0.16, 0x39495a); bar(at(-1, b), g + 2.4, at(1, b), g + 2.4, 0.16, 0x39495a); box(...at(3.6, b), u, 3, 1.2, g, g + 1.1, plain(0x6d767c, 0xc3cacd)); person(...at(-2.6, b), 3700 + Math.round(b)); }
      board(10404, 13951, g + 4.5, "GREEN ZONE", 2, 0xffffff, GREEN);
      for (const [a, b] of [[-10, -12.6], [10, -12.6]]) banner(at(a, b), GREEN); for (const [a, b] of [[-10, 12.6], [10, 12.6]]) banner(at(a, b), BLUE);
      crowd([at(-7, -18), at(7, -18), at(7, -12), at(-7, -12)], 14, 3701); crowd([at(-6, 12), at(6, 12), at(6, 17), at(-6, 17)], 10, 3702); }
    // ---- the line between the Blue Zone and the Green: from the north to the one-way gate, down to the arm, and from the arm to the two-way gate and the road
    fence([[10336, 14240], [10362, 14215], [10392, 14186]], [BLUE, GREEN]); fence([[10391, 14170], [10370, 14150], [10352, 14128], [10340, 14106], [10333, 14092]], [BLUE, GREEN]);
    fence([[10344, 14040], [10362, 14036], [10382, 14031], [10400, 14025], [10416, 14019], [10428, 14000], [10423, 13980]], [BLUE, GREEN]); fence([[10423, 13954], [10447, 13946], [10470, 13945], [10487, 13934], [10495, 13914], [10496, 13876]], [BLUE, GREEN]);
    // the outer fence along the highway road, the Blue Zone's banners on it, open for the depot drive
    fence([[10301, 13783], [10345, 13802]], [BLUE]); fence([[10362, 13810], [10430, 13841], [10497, 13873]], [BLUE]);
    banner([10347, 13802.5], BLUE); banner([10361, 13809.5], BLUE);

    // ---- the red-roofed house beyond the gate
    { const p = ccw(s.outline(556858117)); block(p, 6.2, 0xf0e8da, 0xb5553a, { wall: Wall.PALACE, roof: Roof.HIP, slope: 0.5 }); }

    // ---- the serpentine pergola: the white wave of its roof edge, the earth bank behind, brown ribs sweeping down to the garden
    { const z = heightAt(10290, 14197), north = WAVE.map(([x, y]): P => [x, y + 1]);
      for (let i = 0; i + 1 < north.length; i++) { const a = north[i], b = north[i + 1]; for (const [d0, d1, h] of [[1, 5, 4.6], [5, 9, 3], [9, 12.5, 1.5]]) prism(ccw([[a[0], a[1] + d0], [b[0], b[1] + d0], [b[0], b[1] + d1], [a[0], a[1] + d1]]), z - 0.4, z + h, plain(0xae9470, hash(i, h * 10, 3705) < 0.5 ? 0xbca27c : 0xb29872)); }
      for (let i = 0; i + 1 < WAVE.length; i++) for (const q of thick([WAVE[i], WAVE[i + 1]], 3.2)) prism(q, z + 5.4, z + 6.2, plain(CREAM, WHITE));
      walk(WAVE, 7, 2, (x, y) => rod([x, y], z, [x, y], z + 5.5, 0.25, CREAM));
      walk(WAVE, 3.4, 1.2, (x, y, dx, dy) => {
        if (x < 10256) return; const n: P = dx > 0 ? [dy, -dx] : [-dy, dx], at = (t: number): P => [x + n[0] * 11 * t + 1.8 * t * t, y + n[1] * 11 * t], h = (t: number) => z + 5.8 * Math.cos(t * 1.5708) ** 0.6 + 0.1;
        for (let k = 0; k < 5; k++) bar(at(k / 5), h(k / 5), at((k + 1) / 5), h((k + 1) / 5), 0.36, k % 2 ? 0x8a5a3c : 0x7d5034);
        add({ k: "lathe", x: at(0.55)[0], y: at(0.55)[1], prof: [[h(0.55) - 0.7, 0.45], [h(0.55) - 0.3, 0.35]], tex: Tex.PLAIN, c: 0x9a7a5a, seed: 1, neon: night });
      });
      walk(WAVE, 2.4, 1, (x, y) => box(x, y - 1.7, [1, 0], 1.2, 0.2, z + 5.5, z + 5.8, plain(CREAM, CREAM, { neon: 0xffc070 })));
      // the east end turns the ribs round like a shell
      for (let a = -52; a <= 40; a += 9.5) { const c: P = [10336, 14186], at = (t: number) => polar(30 - 13 * t, a + 14 * t, c), h = (t: number) => z + 6 * Math.cos(t * 1.5708) ** 0.55 + 0.1; for (let k = 0; k < 5; k++) bar(at(k / 5), h(k / 5), at((k + 1) / 5), h((k + 1) / 5), 0.38, k % 2 ? 0x8a5a3c : 0x7d5034); }
      for (const q of thick([[10360, 14210], [10366.5, 14201], [10367, 14183]], 1.2)) prism(q, z - 0.4, z + 4.6, plain(CREAM, WHITE));
      // the west end is glazed: a fan of glass stepping down to the court
      { const c: P = [10241, 14181]; for (let a = 56; a < 186; a += 10) { for (const [r0, r1, h] of [[14, 19, 3.2], [19, 24, 4.6], [24, 29.5, 5.8]]) prism(ccw([polar(r0, a, c), polar(r1, a, c), polar(r1, a + 10, c), polar(r0, a + 10, c)]), z + h, z + h + 0.3, { roof: Roof.PLAIN, wc: 0x6f8a96, rc: (a / 10) % 2 < 1 ? 0x8aa9b8 : 0x9ab9c6 }); }
        for (let a = 56; a <= 186; a += 10) { for (const [r0, r1, h0, h1] of [[14, 19, 3.6, 3.6], [19, 24, 5, 5], [24, 29.5, 6.2, 6.2]]) bar(polar(r0, a, c), z + h0, polar(r1, a, c), z + h1, 0.2, 0xe4ecee); bar(polar(14, a, c), z + 3.5, polar(11.5, a, c), z, 0.24, 0xd9dcdb); rod(polar(29.5, a, c), z, polar(29.5, a, c), z + 6, 0.2, 0xd9dcdb); add({ k: "lathe", x: polar(16, a, c)[0], y: polar(16, a, c)[1], prof: [[z + 2.6, 0.22], [z + 3, 0.16]], tex: Tex.PLAIN, c: 0xd9dcdb, seed: 1, neon: night }); } }
      for (const q of thick([[10222, 14212], [10229, 14202]], 1.2)) prism(q, z - 0.4, z + 5.6, plain(CREAM, WHITE));
      for (const q of thick([[10211, 14178], [10226, 14181]], 1)) prism(q, z - 0.4, z + 2, plain(CREAM, WHITE));
      // the two thin paths over the bank, benches and a kiosk in the garden below
      for (const l of [[[10255, 14213], [10262, 14222], [10262, 14232]], [[10300, 14203], [10302, 14217], [10310, 14230]]] as P[][]) walk(l, 1.2, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 1.3, 1.1, z - 0.4, z + 4.9 - Math.max(0, y - 14214) * 0.3, plain(0xd3c2a2)));
      for (const [x, y] of [[10266, 14182], [10284, 14180], [10303, 14186], [10342, 14192]] as P[]) if (clear(x, y, 1.5)) box(x, y, [0.95, -0.3], 3, 0.8, z, z + 0.5, plain(WOOD, 0xb98a5c));
      block(rect([10262, 14181], [0.9, -0.45], 6, 4), 2.6, CREAM, 0xc9ced0);
      for (let k = 0; k < 26; k++) { const q: P = [10222 + hash(k, 3706) * 130, 14226 + hash(k, 3707) * 12]; if (on(q) && q[0] < 10330) tree(q, 0.7 + hash(k, 3708), "bush", 3710 + k); }
      crowd([[10268, 14176], [10310, 14174], [10312, 14188], [10268, 14188]], 16, 3709); }

    // ---- the pond garden: brown-roofed pavilions on white terraces, rocks on the water's edge, a yellow-green hedge on the south
    { const z = heightAt(10262, 13885), tiles = { wall: Wall.GLASS, roof: Roof.HIP, slope: 0.55, wc: 0xb98a5c, rc: 0x6e5648 } as const;
      for (const [q, u, l, w] of HOUSES) { const d = unit([0, 0], u), n: P = d[0] > 0 ? [d[1], -d[0]] : [-d[1], d[0]]; prism(rect(q, d, l + 1.6, w + 1.6), z - 0.4, z + 0.5, plain(CREAM, 0xd9d2c4)); prism(rect(q, d, l, w), z + 0.5, z + 3, tiles); for (const e of [-l / 4, l / 4]) box(q[0] + d[0] * e + n[0] * (w / 2 + 0.05), q[1] + d[1] * e + n[1] * (w / 2 + 0.05), d, l / 4, 0.2, z + 0.9, z + 2.2, plain(0x5a4a3c, 0x5a4a3c, { neon: night })); }
      prism(rect([10247.5, 13884.5], [0.3, 0.95], 11, 4), z - 0.4, z + 0.6, plain(CREAM, WHITE));
      { const q: P = [10270, 13882]; turn(...q, [[z, 3.6], [z + 0.6, 3.6]], CREAM); for (let k = 0; k < 8; k++) rod(polar(2.8, k * 45, q), z, polar(2.8, k * 45, q), z + 3, 0.16, 0x9a3f30); turn(...q, [[z + 3, 4.2], [z + 3.4, 3.8], [z + 4.4, 1.6], [z + 5.4, 0.2]], 0x6e5648, Tex.TILES); }
      for (let k = 0; k < 44; k++) { const i = Math.floor((k / 44) * POND.length), [x, y] = POND[i]; if (hash(k, 3712) < 0.7) boulder(x + (hash(k, 3713) - 0.5) * 2, y + (hash(k, 3714) - 0.5) * 2, 0.6 + hash(k, 3715) * 0.9, 3720 + k, [0xb7b0a0, 0x9a9488, 0xc9c2b2]); }
      for (let a = 196; a < 368; a += 8) for (const [r, c, h] of [[22.8, 0xa9b23e, 0.4], [25.6, 0x8a9e3a, 0.6]]) { const c0: P = [10260, 13883], q = [polar(r, a, c0), polar(r + 2.8, a, c0), polar(r + 2.8, a + 8, c0), polar(r, a + 8, c0)]; if (clear(...polar(r + 1.4, a + 4, c0), 0.6)) prism(ccw(q), z - 0.3, z + h, plain(c, c)); }
      for (let a = 20; a < 380; a += 45) { const q = polar(19.5, a, [10262, 13885]); if (clear(...q, 0.5)) lamp(q, 3); }
      s.fountain([10266, 13888], 1.6); }

    // ---- the green-roofed house of the service corner in the south
    block(rect([10309, 13800], [0.9, 0.42], 11, 9), 3.6, WHITE, 0x8fa892, { wall: Wall.SCHOOL, roof: Roof.HIP, slope: 0.3 });

    // ---- the café stand north-west of the canal: a curved counter under a white roof
    { const z = heightAt(10187, 14138), l = arc([10196, 14137], 10, 140, 225, 8); for (const q of thick(l, 3.4, false)) prism(q, z + 3, z + 3.4, plain(WHITE)); for (const q of thick(l, 1.4, false)) prism(q, z - 0.4, z + 1.2, plain(WOOD, 0xc6a075)); walk(l, 4, 0, (x, y) => rod([x, y], z, [x, y], z + 3, 0.14, WHITE));
      for (const [x, y] of [[10192, 14133], [10195, 14140], [10191, 14127]] as P[]) { table([x, y], 0xf4f1ea, y); person(x + 1.6, y, x + y); } }
    // white shelters for smokers
    for (const [i, q] of SHELTERS.entries()) if (clear(...q, 1)) { canopy(rect(q, [0.9, 0.43], 5.2, 3.6), 2.7, WHITE, { airy: false }); for (let k = 0; k < 3; k++) person(q[0] - 1.6 + k * 1.5, q[1] - 0.6, 3730 + i * 3 + k); }
    // flags by the walks, young palms and cypresses on the lawns the summit planted
    s.flags([[10318, 13922], [10336, 13936]], 6, [BLUE]); s.flags([[10350, 13952], [10376, 13958]], 6, [GREEN]);
    for (let a = 150; a <= 236; a += 6.5) { const q = polar(90, a); if (q[0] > 10184 && clear(...q, 1)) palm(q, 6 + hash(a, 3732) * 2, a, 1.9); }
    for (let a = 242; a <= 300; a += 7) { const q = polar(94, a); if (clear(...q, 1)) tree(q, 0.9, "cypress", Math.round(a) + 3740, 4); }
    for (const [i, [p, n]] of GROVES.entries()) grove(p, n, 3900 + i);
    for (let k = 0; k < 90; k++) { const x = 10300 + hash(k, 3741) * 190, y = 13920 + hash(k, 3742) * 170, q: P = [x, y]; if (Math.hypot(x - O[0], y - O[1]) > WALK + 3 && s.classAt(x, y) === C.LAWN && clear(x, y, 1.6) && !(x > 10340 && x < 10392 && y > 13972 && y < 14030)) tree(q, 1 + hash(k, 3743) * 0.9, hash(k, 3744) < 0.25 ? "cypress" : "bush", 3800 + k); }
  },
};
