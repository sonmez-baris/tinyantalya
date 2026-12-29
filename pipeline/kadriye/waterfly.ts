// Waterfly, the park's land of May 2026: the Dragonfly Tower with its slides, the rainbow racing lanes, the sod-roofed rock house round a palm
// bed, the little slide rock with Butterfly Beach, and the Kids Play corner under the painted sail.
// Ground positions from the satellite pictures of 2026; the slides were traced through the park's one-slide-at-a-time photographs (web/og/waterfly_*)
// and a drone picture from the south-west: the cameras of those pictures were solved against ground points of the satellite (lanes, pools, roofs),
// which gives each slide its plan and height to a metre or two. The tower's top came out 51 m up (52 m officially).
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { curve, type Resort, type Stage } from "../kundu/resort.ts";
import { type P3, parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const NAVY = 0x2b3350, STEEL = 0x4a5164, FOOT = 0xe4e0d6, WHITE = 0xf2efe8;
/** White-cream cast rock of the beach's side, warm sandstone by the lanes. */
const CHALK = [0xf1ebdc, 0xe4dccb, 0xf8f3e6, 0xd9d0bd], TAN = [0xc2ab86, 0xb39c78, 0xd2bd98, 0xa89272];
const ORANGE = 0xf07a1d, RED = 0xdc2a1e, YELLOW = 0xf8bd17, GOLD = 0xf59c12, BLUE = 0x1f66d0, SKY = 0x1f9fe0, GREEN = 0x23a945, LIME = 0x8cd32c, PINK = 0xe3358c, PURPLE = 0x8e3fb4, TEAL = 0x17b0b8, BRICK = 0xb5441f;
/** A colour as its own lamps show it at night. */
const lit = (c: number) => ((((c >> 16) * 0.7) | 0) << 16) | (((((c >> 8) & 255) * 0.7) | 0) << 8) | (((c & 255) * 0.7) | 0);

// ---------------------------------------------------------------------------------------------------------------- the outlines on the ground
/** Butterfly Beach, the mosaic splash pad, and the plain shallow water by the slide rock. */
const PAD: P[] = [[23491.5, 12525], [23494.8, 12520], [23497.7, 12519.1], [23501.6, 12518.3], [23504.9, 12518.8], [23507.6, 12520], [23509.7, 12522], [23511.2, 12524.4], [23512.7, 12527.6], [23514, 12531.8], [23514.4, 12535.6], [23513.7, 12538.7], [23512.1, 12542.1], [23510.8, 12546.1], [23508.5, 12553.8], [23507.5, 12558.5], [23504.3, 12559.6], [23501.5, 12556.8], [23498.3, 12549.9], [23495.5, 12542.5], [23492.5, 12537.2], [23491, 12532.8]];
const SPLASH: P[] = [[23487.5, 12529], [23491, 12532.8], [23495.5, 12542.5], [23498.3, 12549.9], [23501.5, 12556.8], [23504.3, 12559.6], [23501, 12564], [23495, 12561], [23491.5, 12553], [23489, 12544], [23486.5, 12535]];
/** The teal pool of Kids Play, as far as our side of the fence goes. */
const KIDSPOOL: P[] = [[23392.7, 12457.4], [23393, 12462.3], [23397, 12465], [23401, 12463], [23403, 12458], [23401, 12452], [23396, 12451], [23394.4, 12451.4]];
/** The curved house east of the lanes, its sod roof as the satellite shows it: it wraps round the palm bed's south and east. */
const SODHOUSE: P[] = [[23493, 12461], [23501, 12461], [23509, 12464], [23514, 12470], [23516, 12478], [23518, 12486], [23523, 12492], [23532, 12494.5], [23542.5, 12494], [23546, 12486], [23537, 12458], [23528, 12464], [23520, 12469], [23514, 12462], [23505, 12457], [23494, 12457]];
/** Where trees really stand: the belt east of the tower, the thicket west of the lanes, the north end, beside the beach's cafe. */
const WOODS: P[][] = [
  [[23478, 12413], [23489, 12416], [23505.5, 12462], [23487, 12463], [23479, 12456], [23478, 12432]],
  [[23439, 12470], [23449, 12477], [23452, 12488], [23447, 12498], [23448, 12506], [23442, 12495], [23420, 12490], [23405, 12485], [23401, 12481], [23420, 12478], [23434, 12477]],
  [[23490, 12570], [23499, 12573], [23504, 12585], [23499, 12597], [23489, 12584]],
  [[23529, 12497], [23546, 12497], [23546, 12501], [23532, 12503], [23529, 12515], [23525.5, 12508]],
];
/** Beds with shrubs: round the tower's foot and between the paths west of the lanes. */
const SHRUBS: P[][] = [
  [[23440, 12410], [23447, 12406], [23449, 12419], [23443, 12427], [23440, 12424]],
  [[23455, 12405], [23470, 12411], [23477, 12417], [23470, 12419], [23456, 12416]],
  [[23474, 12431], [23479, 12428], [23479, 12452], [23473, 12446]],
  [[23430, 12446], [23441, 12449], [23445, 12458], [23437, 12462], [23431, 12454]],
  [[23436, 12463], [23446, 12464], [23452, 12470], [23444, 12471], [23437, 12468]],
  [[23401, 12441], [23414, 12438.5], [23413, 12444], [23402, 12446]],
  [[23439, 12471], [23448, 12478], [23451, 12488], [23446, 12497], [23442, 12492], [23425, 12488], [23411, 12485], [23420, 12481], [23435, 12478]],
  [[23461, 12514], [23466, 12516], [23466, 12526], [23461, 12523]],
  [[23401, 12466], [23407, 12468], [23407, 12475], [23402, 12477], [23399, 12472]],
];
/** Trees of the last of them, by the cafe, one by one. */
const CAFE_TREES: P[] = [[23529.5, 12500], [23534, 12499.5], [23539, 12499.5], [23544, 12499], [23529, 12505.5], [23528, 12511]];
/** Butterflies of the beach: where each one's wings are, and its colour (from the aerial picture of the beach). */
const FLIES: [number, number, string][] = [[23499.5, 12520.7, "o"], [23503.5, 12520.7, "p"], [23507.7, 12521.8, "b"], [23510.5, 12525, "b"], [23512.3, 12529.7, "p"], [23499, 12526.5, "o"], [23497.5, 12531.5, "b"], [23506.5, 12529.9, "t"], [23503, 12533.3, "p"], [23508.6, 12535.1, "t"], [23512.6, 12535.4, "t"], [23504, 12540.6, "p"], [23509.4, 12540.8, "b"], [23500, 12542.5, "o"], [23506.7, 12547.3, "t"], [23509.6, 12548.1, "p"], [23505.8, 12554.5, "o"]];
const LOUNGE: P[] = [[23498, 12517], [23500.8, 12516.7], [23503.7, 12516.7], [23506.5, 12517.6], [23509.2, 12518.6], [23511.9, 12519.5], [23514.3, 12520.8], [23516.6, 12522.5], [23518.2, 12525], [23519.6, 12527.7], [23519.8, 12531.1], [23520, 12533.9], [23519.5, 12537.3], [23518.4, 12540.6], [23516.9, 12543.5], [23512.4, 12522.5], [23513.7, 12524.8], [23515.3, 12527.2], [23516.4, 12529.4], [23517.1, 12532.1], [23517.2, 12534.8], [23516.6, 12537.8], [23515.5, 12540.4]];
/** The outer edge of the boardwalk round the loungers. */
const WALK: P[] = [[23505, 12515.4], [23510.9, 12516.2], [23515.8, 12517.6], [23519, 12520.4], [23521.4, 12524], [23522.8, 12526.5], [23522.8, 12529.8], [23522.3, 12534.6], [23520.6, 12539], [23517.8, 12544.8], [23516, 12550], [23512.6, 12557]];
/** Palms, from the pictures: round the palm bed, by the lane ends, along the thicket's path. */
const PALMS: P[] = [[23505.4, 12473.6], [23499.8, 12468.7], [23499.4, 12479.7], [23496.1, 12473], [23492.8, 12469.7], [23488.8, 12480.8], [23493.7, 12486.3], [23492, 12494], [23490.4, 12501], [23456.7, 12494.7], [23451.7, 12493.9], [23457.1, 12486.5], [23454.9, 12487.2], [23449.5, 12473], [23486.6, 12515], [23519.5, 12515], [23524.5, 12541], [23522, 12548.5], [23428, 12447], [23421, 12444], [23504, 12503], [23495, 12505]];

// ---------------------------------------------------------------------------------------------------------------- the slides
/** Golden-wing spiral: from the top, orange then red, round the tower down to the red lane. */
const SPIRAL: P3[] = [[23462, 12427, 43.5], [23460.9, 12424.3, 42.6], [23465.3, 12423.3, 42.1], [23472, 12431.5, 40.8], [23470, 12437.6, 39.8], [23465.8, 12440.6, 39.1], [23459.8, 12441.5, 38.5], [23452.7, 12438.2, 38.4], [23452, 12431.8, 37.8], [23454.5, 12429.1, 37.5], [23458.3, 12439.7, 36.3], [23453.4, 12437.7, 36], [23453, 12432.4, 35.6], [23455.1, 12430.7, 35.5], [23455.1, 12436.5, 33.7], [23460, 12423.5, 32.9], [23465.8, 12423.5, 31.1], [23470.9, 12433.1, 30], [23471.3, 12437.6, 27.4], [23467.4, 12441, 26], [23462.1, 12443, 25], [23454, 12441.4, 24.3], [23452, 12431.2, 23], [23455.4, 12427.1, 22], [23458.9, 12441.1, 21.9], [23453.4, 12437.7, 21.1], [23453.2, 12429.9, 19.8], [23455.5, 12427.1, 18.8], [23461, 12443.8, 18.4], [23456.4, 12446.6, 17.3], [23448, 12445.2, 15.6], [23445.2, 12434.7, 13.6], [23448.3, 12428.9, 12.5], [23452.4, 12424.5, 10.6], [23458.3, 12421, 9.4], [23465.3, 12420.2, 9], [23474.4, 12430.3, 8.8], [23474.3, 12436.1, 8.3], [23471.5, 12440.4, 7.4], [23468.9, 12443.6, 5.5], [23467, 12445.5, 4.5], [23470, 12452, 4], [23474, 12462, 3.5], [23477.8, 12473, 3]];
/** Emerald blur: the blue tube from the very top. */
const EMERALD: P3[] = [[23467.7, 12433.6, 47], [23467.5, 12436, 43.5], [23465.3, 12437.5, 39.9], [23462, 12438.9, 37.2], [23455.5, 12429.2, 36.9], [23457.1, 12426.6, 36.2], [23466.1, 12441.5, 34.6], [23461.2, 12442.9, 34.4], [23453.8, 12441.9, 34.2], [23452.2, 12434.2, 34], [23454.1, 12427.5, 33.8], [23461.2, 12441.8, 33.4], [23456.8, 12443.4, 32.8], [23458, 12444, 31.5], [23462.5, 12443, 29.9], [23468.2, 12440.5, 28.8], [23472, 12432.4, 27.7], [23464.1, 12423.1, 26.9], [23456.5, 12425.8, 26.3], [23454.2, 12437.2, 25.1], [23451.2, 12439.3, 23], [23454.8, 12442.1, 21], [23448.4, 12441.6, 20.3], [23450.2, 12434.5, 18.3], [23455.7, 12423.8, 16], [23464.8, 12422.2, 14.3], [23470.5, 12425.4, 11.9], [23473.8, 12427.9, 10.2], [23473.2, 12436.1, 9.4], [23469.2, 12441.1, 9.2], [23461.9, 12442.9, 9.1], [23452.3, 12438.5, 6.5], [23451.4, 12439.1, 5.4], [23456, 12443, 4.6], [23465, 12448, 4.2], [23473, 12458, 3.6], [23478.5, 12468, 3], [23480.2, 12475, 2.5]];
/** Sunset drop: the steep straight yellow. */
const SUNSET: P3[] = [[23461, 12429, 24], [23464, 12431.5, 23.9], [23466, 12436, 23.4], [23467.8, 12442, 20], [23469.5, 12448, 16], [23470.8, 12454, 11], [23472.3, 12460, 6.8], [23473.6, 12467, 4.2], [23474.8, 12473, 3]];
/** Skimmer race: a green and a blue tube twisted round each other, each with a loop before its lane. */
const SKIM_G: P3[] = [[23465, 12431, 20], [23470.9, 12432.9, 18.5], [23471.8, 12436.7, 16.4], [23473.3, 12428, 14.5], [23466.9, 12422.8, 12.8], [23472.9, 12433.3, 12.4], [23473.7, 12437.5, 11.5], [23463.3, 12423, 9.4], [23472.8, 12434, 9], [23473.5, 12447.3, 8.6], [23470.5, 12450.3, 8.5], [23469, 12455.1, 8.4], [23469.6, 12459.6, 8.3], [23472, 12467.1, 8.2], [23472.7, 12472, 8.1], [23474.6, 12477.1, 8], [23477.5, 12478.1, 7.5], [23479.4, 12476.1, 7.2], [23477.8, 12473.3, 6.8], [23473.3, 12472.2, 5.6], [23471.6, 12474, 4], [23472.3, 12476, 3]];
const SKIM_B: P3[] = [[23465, 12431, 18.5], [23470.9, 12433.3, 17.2], [23471.5, 12435.1, 15.6], [23470.4, 12437.2, 13.2], [23467.6, 12442, 11.7], [23463.3, 12445, 11], [23456.3, 12423.2, 9], [23471.1, 12449.4, 7.8], [23469.5, 12454.2, 7.6], [23469.7, 12459.8, 7.5], [23472.4, 12469.3, 7.4], [23474.4, 12476.8, 7.3], [23474.6, 12481.1, 7.2], [23471.2, 12481.4, 7.1], [23472.2, 12477.4, 6.6], [23471.4, 12473.7, 5.2], [23470.3, 12472.4, 4], [23470.2, 12475.7, 3.2], [23470.8, 12479.8, 2.5]];
/** Triple twister: wide loops west of the tower, then into the rainbow lanes. */
const TRIPLE: P3[] = [[23462, 12433, 19], [23452, 12424, 15.5], [23444, 12421, 13.8], [23440, 12430, 13], [23441, 12438, 12.4], [23447, 12443, 12], [23451, 12436, 11.3], [23446, 12428, 10.6], [23442, 12433, 10], [23446, 12444, 9.6], [23455, 12450, 9], [23462, 12456, 7.6], [23466, 12462, 6], [23467.5, 12468, 4.2], [23467.4, 12474, 3]];
/** Dragonfly jet: the water coaster, red from the tower into the orange bowl, down, up over yellow and green humps far to the west, a green coil and a blue run-out. */
const JET: P3[] = [[23457, 12431, 24.5], [23447.9, 12429.2, 23], [23439.5, 12426.3, 19], [23433.2, 12426.4, 16], [23429.2, 12427.1, 14.8], [23424.2, 12428.7, 15.5], [23419, 12429, 17], [23414.5, 12427.5, 18.5], [23411, 12427.2, 19], [23407.3, 12425.5, 19], [23406.6, 12426.3, 18], [23404.5, 12426.3, 16], [23402, 12426.6, 13], [23399.3, 12427.6, 11.5], [23397.1, 12429.8, 11], [23396.4, 12432.7, 11.2], [23396.6, 12436.3, 11.8], [23396.8, 12439.2, 12.5], [23397.7, 12444.8, 11.5], [23397.4, 12448.6, 12.6], [23398.8, 12454.8, 11.6], [23400.7, 12464.4, 11.8], [23401.2, 12471.6, 13], [23402, 12477.8, 13.5], [23402.5, 12482.5, 13.6], [23404.1, 12484.5, 13.6], [23407.6, 12484.9, 13], [23412.7, 12483, 11], [23416.6, 12479.6, 9], [23419.3, 12476.2, 7.5], [23421.5, 12470.9, 6.2], [23424.3, 12467, 7], [23427.4, 12464.3, 8.8], [23431, 12462.2, 10.2], [23434.3, 12459.6, 11.3], [23437.9, 12457, 11], [23441.1, 12453.8, 10], [23442.1, 12449.7, 9.2], [23438.3, 12447.8, 8.8], [23435.3, 12449.5, 8.2], [23436.7, 12453.9, 7.6], [23441.1, 12454.8, 7], [23442.3, 12451.1, 6.4], [23439.5, 12449.1, 5.8], [23435.7, 12447.7, 4.5], [23430.7, 12445.7, 3], [23428.2, 12443, 1.8], [23427.8, 12436, 0.9], [23428.5, 12431.5, 0.6]];
/** The racing lanes: where each starts at the tower's foot and where it ends, and its width. */
const LANES: { a: P; b: P; c: number }[] = [
  { a: [23480.2, 12475], b: [23484.6, 12500], c: 0x1a3f9e }, { a: [23477.8, 12473], b: [23482.6, 12500], c: RED }, { a: [23474.8, 12473], b: [23480, 12503.5], c: YELLOW },
  { a: [23472.3, 12476], b: [23477.2, 12501], c: GREEN }, { a: [23470.8, 12479.8], b: [23475.8, 12501.2], c: BLUE },
];
const RAINBOW = [RED, ORANGE, YELLOW, LIME, SKY, PINK];
// the slide rock of Butterfly Beach, traced in the pictures taken from south-east of it
const GLIDE: P3[] = [[23479.5, 12540.5, 11.4], [23482.5, 12545.5, 11], [23487, 12544, 10], [23489.5, 12539, 9.4], [23491.9, 12540.2, 8.6], [23491.1, 12538.5, 8], [23491.3, 12535.3, 7], [23491.7, 12533.7, 6], [23489.4, 12530.6, 6], [23486.4, 12530.3, 6], [23484.1, 12527.8, 6], [23483.3, 12524.7, 5.5], [23481.4, 12522.8, 5], [23476.5, 12522.9, 4.8], [23474.2, 12521, 4.5], [23473.5, 12518.5, 3.8], [23472.5, 12517.2, 3.2], [23471, 12515.6, 3], [23470.7, 12514.6, 2.8], [23472.9, 12516.1, 2.5], [23473, 12518.9, 2], [23475.2, 12519.1, 1.5], [23478.7, 12519.9, 0.8], [23483.7, 12520.9, 0.4]];
const TWIN: P3[] = [[23476.4, 12539.5, 11], [23480.1, 12536, 10.6], [23483, 12534.7, 10.3], [23485.3, 12536.4, 10], [23488.5, 12536.8, 9.6], [23490.8, 12535.8, 9.3], [23491.8, 12533.5, 9], [23491.4, 12532.4, 8.6], [23489.9, 12530.9, 8.3], [23487.4, 12530.6, 8], [23485.1, 12532.8, 7.5], [23483.9, 12537, 7], [23478, 12537, 6], [23473, 12532, 4.8], [23471.5, 12526.9, 3.5], [23472.6, 12524.4, 3], [23474.8, 12524.3, 2.6], [23476.8, 12525.3, 2], [23479.5, 12526.7, 1.2], [23482.5, 12527.1, 0.8], [23486.7, 12527.3, 0.6], [23492.6, 12527.9, 0.4]];
const TUNNEL: P3[] = [[23473.8, 12539.1, 11], [23479.6, 12533.4, 10.5], [23482.1, 12531.3, 10], [23484.6, 12531.3, 9.6], [23485.9, 12533.1, 9.3], [23487.4, 12534.4, 9], [23487.6, 12532.9, 8.8], [23484.7, 12532.8, 8.4], [23482.6, 12532.7, 8.2], [23478.9, 12530.3, 7.6], [23475.6, 12527.2, 7], [23474.3, 12526.3, 6.7], [23475.6, 12526.4, 6.5], [23477.1, 12528.8, 6], [23477.8, 12528.6, 5.7], [23477.4, 12526.4, 5.4], [23474.8, 12525.4, 5], [23469, 12526.7, 4.6], [23464.8, 12526.4, 4], [23463.9, 12523.5, 3.5], [23466.6, 12521.8, 3], [23469.2, 12521.3, 2.5], [23471.7, 12521.2, 2], [23473.1, 12522.8, 1], [23479.1, 12523.1, 0.6], [23485, 12523.4, 0.4]];

// ---------------------------------------------------------------------------------------------------------------- drawing
/** The tower's middle, and its sides: `U` points down the racing lanes. */
const AXIS: P = [23462.5, 12431], U: P = [0.54, 0.84], V: P = [-0.84, 0.54], HALF = 5.5;
const onTower = (a: number, b: number): P => [AXIS[0] + U[0] * a + V[0] * b, AXIS[1] + U[1] * a + V[1] * b];

function draw(s: Stage) {
  const { bar, sail, crag, ledge } = parkKit(s), { box, prism, turn, add, heightAt, person, bend, palm } = s, g = heightAt(...AXIS);
  /** A limb between points given with their heights above the ground. */
  const rod = (a: P3, b: P3, r: number, c: number, neon?: number, r1 = r) => bar([a[0], a[1], g + a[2]], [b[0], b[1], g + b[2]], r, c, neon, r1);
  const post = (x: number, y: number, h: number, c = STEEL, r = 0.26) => { rod([x, y, -0.2], [x, y, h], r, c); turn(x, y, [[g, r * 2.4], [g + 0.5, r * 1.8]], FOOT); };
  /** A closed tube of fibreglass with its flanges; `col`: the colour from one point of the line on. */
  const tube = (l: P3[], d: number, col: (k: number) => number) => {
    const p = bend(l, 6);
    for (let i = 0, run = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], c = col(i / 6), len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      rod([a[0], a[1], a[2] + d / 2], [b[0], b[1], b[2] + d / 2], d / 2, c, lit(c));
      if ((run += len) > 2.6) { run = 0; const t = Math.min(1, 0.22 / (len || 1)); rod([a[0], a[1], a[2] + d / 2], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + d / 2], d / 2 + 0.1, lit(c), lit(lit(c))); }
    }
  };
  /** An open trough: a floor, two raised sides, water running in it. */
  const chute = (l: P3[], w: number, col: (k: number) => number, water = true, n = 6) => {
    const p = bend(l, n);
    for (let i = 0; i + 1 < p.length; i++) {
      const [x0, y0, z0] = p[i], [x1, y1, z1] = p[i + 1], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.02) continue;
      const u: P = [(x1 - x0) / d, (y1 - y0) / d], z = g + (z0 + z1) / 2, x = (x0 + x1) / 2, y = (y0 + y1) / 2, c = col(i / n);
      box(x, y, u, d + 0.25, w, z, z + 0.22, plain(c));
      for (const e of [-w / 2, w / 2]) box(x - u[1] * e, y + u[0] * e, u, d + 0.25, 0.26, z + 0.1, z + 0.72, plain(lit(c), c, { neon: lit(c) }));
      if (water) box(x, y, u, d + 0.2, w * 0.4, z + 0.22, z + 0.28, plain(0xbfeaf4));
    }
  };
  /** What holds a slide: arms to the tower's side where it is near, legs from the ground where it is not. */
  const hold = (l: P3[], every: number, far = true) => {
    const p = bend(l, 6);
    for (let i = 1, run = every / 2; i < p.length; i++) {
      const [x, y, z] = p[i]; if ((run += Math.hypot(x - p[i - 1][0], y - p[i - 1][1], z - p[i - 1][2])) < every || z < 2.2) continue; run = 0;
      const dx = x - AXIS[0], dy = y - AXIS[1], a = Math.max(-HALF, Math.min(HALF, dx * U[0] + dy * U[1])), b = Math.max(-HALF, Math.min(HALF, dx * V[0] + dy * V[1])), q = onTower(a, b), reach = Math.hypot(x - q[0], y - q[1]);
      if (reach < 7) { if (reach > 1) rod([x, y, z], [q[0], q[1], z - 0.8], 0.14, NAVY); } else if (far) { post(x, y, z, STEEL, 0.28); }
    }
  };

  // ------------------------------------------------------------------ the Dragonfly Tower: dark steel, stairs inside, coloured screens, dragonflies
  const corner = [onTower(-HALF, -HALF), onTower(HALF, -HALF), onTower(HALF, HALF), onTower(-HALF, HALF)];
  const mid = corner.map((c, i): P => [(c[0] + corner[(i + 1) % 4][0]) / 2, (c[1] + corner[(i + 1) % 4][1]) / 2]);
  for (const c of corner) { post(c[0], c[1], 50, NAVY, 0.4); }
  for (const i of [1, 2]) post(mid[i][0], mid[i][1], 46, NAVY, 0.2);
  for (let h = 4, k = 0; h <= 48; h += 4, k++) for (let i = 0; i < 4; i++) {
    const a = corner[i], b = corner[(i + 1) % 4], [p, q] = k % 2 ? [a, b] : [b, a];
    rod([a[0], a[1], h], [b[0], b[1], h], 0.14, NAVY); rod([p[0], p[1], h - 4], [q[0], q[1], h], 0.08, i % 3 ? NAVY : STEEL);
  }
  // the stairs wind up inside: a pale flight from landing to landing, turning round the middle
  for (let h = 0, k = 0; h < 46; h += 2.9, k++) {
    const way: P[] = [onTower(-3.2, -3.2), onTower(3.2, -3.2), onTower(3.2, 3.2), onTower(-3.2, 3.2)], a = way[k % 4], b = way[(k + 1) % 4];
    rod([a[0], a[1], h], [b[0], b[1], h + 2.9], 0.42, 0xa7adbd); rod([a[0], a[1], h + 1.1], [b[0], b[1], h + 4], 0.07, 0xd5d8e0); turn(a[0], a[1], [[g + h - 0.2, 1], [g + h, 1]], 0x8a91a5);
  }
  /** Start decks of the slides, and the top one with its little roofs. */
  const deck = (h: number, a0: number, a1: number, b0: number, b1: number) => {
    const p = [onTower(a0, b0), onTower(a1, b0), onTower(a1, b1), onTower(a0, b1)];
    prism(p, g + h - 0.35, g + h, plain(0x454c66, 0x8a8f9e));
    for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; rod([a[0], a[1], h + 1.1], [b[0], b[1], h + 1.1], 0.07, 0x9aa0b0); walk([a, b], 2.2, 0, (x, y) => rod([x, y, h], [x, y, h + 1.1], 0.05, 0x9aa0b0)); }
  };
  deck(46.5, -HALF, 1.5, -HALF, HALF); deck(43.4, -5.5, 2, -5.5, 0); deck(24, -3, 5.5, -5.5, 1); deck(19.5, -5.5, 4, -2, 5.5); deck(11, -5.5, 5.5, -5.5, 5.5);
  for (const [a0, a1, b0, b1, h] of [[-5.6, -2.4, 2.4, 5.6, 50.2], [1.8, 5, 1.6, 4.8, 49.4], [0.2, 3.2, -5.2, -2.4, 50.8]]) { const p = [onTower(a0, b0), onTower(a1, b0), onTower(a1, b1), onTower(a0, b1)]; prism(p, g + h, g + h + 0.35, plain(NAVY, 0x87788a)); for (const q of p) rod([q[0], q[1], 46.5], [q[0], q[1], h], 0.14, NAVY); }
  for (let i = 0; i < 4; i++) { const a = corner[i], b = corner[(i + 1) % 4]; rod([a[0], a[1], 50], [b[0], b[1], 50], 0.22, NAVY); }
  for (const h of [46.5, 24, 11]) for (let k = 0; k < 5; k++) turn(...onTower((hash(h, k, 5) - 0.5) * 8, (hash(h, k, 6) - 0.5) * 8), [[g + h, 0.34], [g + h + 1.2, 0.3], [g + h + 1.3, 0.2], [g + h + 1.75, 0.14]], pick([0xd23b2e, 0x2f6fae, 0xf0c33c, 0xd9a07a, 0xe8e4da], hash(h, k, 7)));
  /** A coloured screen of crossed steel on a face: 0 south-east, 1 north-east, 2 north-west, 3 south-west. */
  const screen = (face: number, from: number, to: number, lo: number, hi: number, c: number) => {
    const at = (t: number, h: number): P3 => [...(face === 0 ? onTower(t, -HALF - 0.5) : face === 1 ? onTower(HALF + 0.5, t) : face === 2 ? onTower(t, HALF + 0.5) : onTower(-HALF - 0.5, t)), h];
    for (const [a, b] of [[at(from, lo), at(from, hi)], [at(to, lo), at(to, hi)], [at((from + to) / 2, lo), at((from + to) / 2, hi)]]) rod(a, b, 0.2, c, lit(c));
    for (let h = lo, k = 0; h <= hi + 0.01; h += (hi - lo) / 5, k++) { rod(at(from, h), at(to, h), 0.17, c, lit(c)); if (h + 1 < hi) { const [p, q] = k % 2 ? [from, to] : [to, from], m = (from + to) / 2, up = (hi - lo) / 5; rod(at(p, h), at(m, h + up), 0.15, c, lit(c)); rod(at(m, h), at(q, h + up), 0.15, c, lit(c)); } }
  };
  screen(3, 4, 8.4, 40, 51.8, 0xe0409c); screen(2, -5.5, -1, 39, 50, 0xe0409c); screen(0, 1.8, 5.8, 39.5, 50, 0x34b84a); screen(3, -1.8, 2.6, 25, 38, 0x2f66d8);
  screen(1, -1.6, 2.6, 17, 29, 0x2f66d8); screen(3, -4.4, -2, 12, 21, TEAL); screen(3, 3.6, 5.8, 29, 36, 0xe8b01e); screen(0, 2.8, 4.8, 18, 26, 0xe8b01e); screen(1, -4.6, -0.8, 33, 45, PURPLE);
  /** A dragonfly of sheet steel: a long body, a head with eyes, two pairs of glassy wings. */
  const dragonfly = (p: P3, turnBy: number, c: number, wing: number, size = 1) => {
    const [x, y, h] = p, u: P = [Math.cos(turnBy), Math.sin(turnBy)], at = (along: number, side: number, up = 0): P3 => [x + (u[0] * along - u[1] * side) * size, y + (u[1] * along + u[0] * side) * size, h + up * size];
    rod(at(-3, 0, -0.3), at(0, 0), 0.1 * size, c, lit(c), 0.32 * size); rod(at(0, 0), at(0.7, 0, 0.1), 0.32 * size, c, lit(c)); rod(at(0.9, -0.3, 0.2), at(0.9, 0.3, 0.2), 0.26 * size, 0x7ee04a, 0x58b83a);
    for (const e of [-1, 1]) for (const [a, reach, back] of [[0.35, 2.7, 0.5], [-0.35, 2.2, -0.9]]) {
      const tip = at(a + back, e * reach, 0.35);
      sail([at(a + 0.2, 0, 0), at(a + back + 0.35, e * reach * 0.75, 0.3), tip, at(a + back - 0.45, e * reach * 0.7, 0.2)].map((v): P3 => [v[0], v[1], g + v[2]]), wing, { thick: 0.08, neon: lit(wing), airy: true });
      rod(at(a, 0), tip, 0.06, c);
    }
  };
  dragonfly([...onTower(HALF + 2.2, -HALF - 0.6), 49.5], 0.4, PINK, 0xf2a8d2, 1.15); dragonfly([...onTower(HALF + 1.6, HALF + 1), 45], 2.1, 0x2a9d8f, 0xa9e6df); dragonfly([...onTower(-HALF - 2, -HALF - 1.4), 51.5], 4, 0x5a3fb4, 0xc9b9f0);
  dragonfly([...onTower(-HALF - 2.6, -HALF - 0.8), 38], 3.6, 0x2a9d8f, 0xbfeaa0, 0.9); dragonfly([...onTower(-HALF - 2.4, HALF + 1.4), 31], 2.8, PINK, 0xf6c4de, 0.8); dragonfly([...onTower(0, 0), 53.4], 1, 0x3a6fd8, 0xbcd6fa, 1.2);
  rod([...AXIS, 46.5], [...AXIS, 53], 0.14, NAVY);

  // ------------------------------------------------------------------ its slides
  tube(SPIRAL, 1.35, k => (k < 6 ? (k < 3 ? YELLOW : GOLD) : k < 34 ? (Math.floor(k / 2.2) % 3 === 0 ? ORANGE : RED) : k < 39 ? ORANGE : RED)); hold(SPIRAL, 6);
  tube(EMERALD, 1.35, k => (Math.floor(k / 5) % 3 === 1 ? SKY : BLUE)); hold(EMERALD, 6.5);
  chute(SUNSET, 1.35, () => YELLOW); hold(SUNSET, 8);
  tube(SKIM_G, 1.2, k => (Math.floor(k / 3) % 4 === 3 ? LIME : GREEN)); hold(SKIM_G, 6);
  tube(SKIM_B, 1.2, k => (k > 10 && k < 13 ? PURPLE : Math.floor(k / 4) % 2 ? SKY : BLUE)); hold(SKIM_B, 6.5);
  tube(TRIPLE, 1.4, k => [PURPLE, PINK, TEAL][Math.floor(k / 1.4) % 3]); hold(TRIPLE, 6);

  // the jet: an open trough, its colour changing as in the park, on braced legs of its own
  chute(JET, 1.6, k => (k < 7 ? RED : k < 11 ? ORANGE : k < 17 ? BRICK : k < 24.6 ? (Math.floor(k * 1.6) % 2 ? YELLOW : GOLD) : k < 43.5 ? GREEN : TEAL));
  for (const [x, y, z] of [[23440.5, 12426.8, 19.2], [23431, 12426.7, 14.8], [23421, 12429.2, 16], [23397.6, 12428.8, 11], [23396.6, 12436.3, 11.8], [23397.5, 12446, 11.8], [23400.3, 12461, 11.6], [23402.2, 12478, 13.4], [23409, 12484.6, 12.4], [23418.5, 12477, 7.8], [23427, 12464.6, 8.6], [23437.9, 12457, 11], [23441.5, 12450, 8.8], [23436, 12450.5, 6.5]]) {
    const u: P = [-0.71, 0.71];
    for (const e of [-1.1, 1.1]) rod([x + u[0] * e * 1.7, y + u[1] * e * 1.7, -0.2], [x + u[0] * e * 0.55, y + u[1] * e * 0.55, z - 0.2], 0.3, STEEL);
    for (const t of [0.35, 0.68]) if (z > 7) { const w = 1.1 * (1.7 - 1.15 * t); rod([x - u[0] * w, y - u[1] * w, z * t], [x + u[0] * w, y + u[1] * w, z * t], 0.14, STEEL); }
    rod([x - u[0] * 0.9, y - u[1] * 0.9, z - 0.25], [x + u[0] * 0.9, y + u[1] * 0.9, z - 0.25], 0.2, STEEL); turn(x, y, [[g, 1.3], [g + 0.35, 1.1]], FOOT);
  }
  // the orange bowl high on four legs that the jet spins round
  const [bx, by]: P = [23410.4, 12423];
  for (const e of [-1, 1]) for (const f of [-1, 1]) { rod([bx + e * 2.4, by + f * 2.4, -0.2], [bx + e * 1.7, by + f * 1.7, 17.4], 0.3, STEEL); rod([bx + e * 2.2, by + f * 2.2, 5], [bx - e * f * 1.9, by + e * f * 1.9, 12], 0.12, STEEL); }
  add({ k: "lathe", x: bx, y: by, prof: [[g + 16.8, 1.2], [g + 17.4, 3.2], [g + 18.6, 4.4]], tex: 0, c: GOLD, seed: 7, neon: lit(GOLD) });
  // its yellow inside, flames of red on it, and the orange wall round it, open where the slide goes in and out
  turn(bx, by, [[g + 18.62, 4.2], [g + 18.7, 4.2]], 0xfbc62c);
  for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.3; sail([[bx + Math.cos(a) * 1.1, by + Math.sin(a) * 1.1, g + 18.74], [bx + Math.cos(a - 0.3) * 3.9, by + Math.sin(a - 0.3) * 3.9, g + 18.74], [bx + Math.cos(a + 0.3) * 3.1, by + Math.sin(a + 0.3) * 3.1, g + 18.74]], k % 2 ? RED : ORANGE, { thick: 0.05 }); }
  turn(bx, by, [[g + 18.75, 1], [g + 18.8, 1]], 0x8f2a18);
  for (let k = 0; k < 24; k++) {
    const a = k * 0.2618, b = a + 0.2618, front = Math.sin(a + 0.13) < -0.5;
    for (const h of front ? [18.8, 19.3] : [18.8, 19.5, 20.2, 20.9]) rod([bx + Math.cos(a) * (4.3 + (h - 18.8) * 0.25), by + Math.sin(a) * (4.3 + (h - 18.8) * 0.25), h], [bx + Math.cos(b) * (4.3 + (h - 18.8) * 0.25), by + Math.sin(b) * (4.3 + (h - 18.8) * 0.25), h], 0.42, h > 20 ? RED : ORANGE, lit(ORANGE));
  }
  // the lattice pier the south-west side leans on
  for (let h = 0; h < 15; h += 3) for (const [a, b] of [[[-1.6, -1.6], [1.6, -1.6]], [[1.6, -1.6], [1.6, 1.6]], [[1.6, 1.6], [-1.6, 1.6]], [[-1.6, 1.6], [-1.6, -1.6]]]) { rod([23431 + a[0], 12421 + a[1], h], [23431 + a[0], 12421 + a[1], h + 3], 0.22, 0xc9cdd3); rod([23431 + a[0], 12421 + a[1], h + 3], [23431 + b[0], 12421 + b[1], h + 3], 0.13, 0xc9cdd3); rod([23431 + a[0], 12421 + a[1], h], [23431 + b[0], 12421 + b[1], h + 3], 0.11, 0xb3b8c0); }

  // ------------------------------------------------------------------ the racing lanes, shooting out northwards, mats at their ends
  for (const [i, { a, b, c }] of LANES.entries()) {
    const l = Array.from({ length: 6 }, (_, k): P3 => { const t = k / 5; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.25 + 2.8 * (1 - t) ** 2.2]; });
    chute(l, 1.5, () => c, true, 4); for (const t of [0.12, 0.34]) post(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.2 + 2.8 * (1 - t) ** 2.2, STEEL, 0.16);
    box(b[0] + 0.12, b[1] + 0.65, [0.16, 0.99], 1.3, 1.5, g, g + 0.7, plain(i === 2 ? GOLD : c));
  }
  for (const [i, [a, b]] of ([[[23466.3, 12474], [23470.7, 12499.8]], [[23467.6, 12474], [23472, 12500.6]], [[23468.9, 12474], [23473.3, 12501.2]]] as [P, P][]).entries()) {
    const l = Array.from({ length: 13 }, (_, k): P3 => { const t = k / 12; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.25 + 2.8 * (1 - t) ** 2 + (t > 0.2 && t < 0.8 ? Math.abs(Math.sin(t * 18)) * 0.25 : 0)]; });
    chute(l, 1.15, k => RAINBOW[Math.min(5, Math.floor(k / 2))], false, 3);
    if (i !== 1) for (let k = 0; k + 1 < l.length; k++) { const e = i ? 0.68 : -0.68; rod([l[k][0] + e, l[k][1], l[k][2] + 0.75], [l[k + 1][0] + e, l[k + 1][1], l[k + 1][2] + 0.75], 0.16, 0x1d3fb0); }
    post(a[0], a[1] + 3, 2.5, STEEL, 0.16);
  }

  // ------------------------------------------------------------------ the slide rock of Butterfly Beach: white crags, a stair, a deck on top
  /** One tooth of cast rock. */
  const tooth = (x: number, y: number, r: number, h: number, seed: number, tones = CHALK) => {
    const n = 6, c = pick(tones, hash(seed, 1)), ring = (f: number, dx: number): P[] => Array.from({ length: n }, (_, i): P => { const a = hash(seed, 2) * 6 + (i / n) * 6.2832, q = r * f * (0.78 + hash(seed, i, 3) * 0.44); return [x + dx + Math.cos(a) * q, y + Math.sin(a) * q]; });
    prism(ring(1, 0), g - 0.3, g + h * 0.55, { roof: Roof.PLAIN, wall: Wall.STONE, wc: c, rc: c }); prism(ring(0.72, 0.15), g + h * 0.5, g + h * 0.82, { roof: Roof.PLAIN, wall: Wall.STONE, wc: c, rc: c }); prism(ring(0.42, 0.25), g + h * 0.8, g + h, { roof: Roof.PLAIN, wall: Wall.STONE, wc: pick(tones, hash(seed, 4)), rc: c });
  };
  const ROCKS: [number, number, number, number][] = [[23480.5, 12536.5, 3.4, 15], [23477.8, 12540, 3, 12.5], [23483.5, 12540.5, 3.2, 10.5], [23476, 12535, 2.8, 9], [23481, 12544, 3, 8], [23486.5, 12545, 2.4, 6], [23475.5, 12545, 2.8, 7], [23478.5, 12531.5, 2.4, 8], [23473.5, 12540, 2.6, 6.5], [23474.5, 12530.5, 2.2, 4.5], [23483.5, 12534, 2.4, 8], [23486, 12537.5, 2.2, 6.5],
    [23480.7, 12525.6, 1.7, 4.4], [23483.2, 12526.2, 1.5, 3.2], [23487, 12529, 1.8, 3.8], [23489.5, 12533.5, 1.6, 4], [23490.2, 12537.5, 1.3, 3.2], [23487.8, 12549, 1.9, 4.4], [23492.6, 12550, 1.5, 3.6], [23497, 12551.8, 1.4, 4], [23492, 12555.5, 1.6, 3.4], [23489, 12552, 2, 5.2], [23494.5, 12564.5, 1.8, 4], [23502.5, 12564, 1.4, 3], [23499.5, 12565, 1.5, 3.4],
    [23470, 12529, 2.1, 4.4], [23468.2, 12519.5, 1.7, 2.8], [23471, 12534, 2.3, 5.5], [23486, 12561, 2, 5], [23485, 12555.5, 2.2, 6.5], [23479, 12550, 2.4, 6], [23473, 12549, 2, 4.5]];
  for (const [i, [x, y, r, h]] of ROCKS.entries()) tooth(x, y, r, h, 300 + i);
  // the deck on the rock with its rail, the white steel legs of the slides, the stair up from the lanes' side
  prism([[23477, 12533.5], [23484, 12535.5], [23482.5, 12542], [23475.5, 12540]], g + 11.2, g + 11.6, plain(0x8a6a4a, 0xb8a58a));
  for (const [a, b] of [[[23477, 12533.5], [23484, 12535.5]], [[23484, 12535.5], [23482.5, 12542]], [[23482.5, 12542], [23475.5, 12540]], [[23475.5, 12540], [23477, 12533.5]]] as [P, P][]) { rod([a[0], a[1], 11.6], [a[0], a[1], 12.9], 0.1, WHITE); rod([a[0], a[1], 12.8], [b[0], b[1], 12.8], 0.08, WHITE); }
  for (let k = 0; k < 6; k++) turn(23477.5 + hash(k, 141) * 5, 12535.5 + hash(k, 142) * 5, [[g + 11.6, 0.34], [g + 12.8, 0.3], [g + 12.9, 0.2], [g + 13.35, 0.14]], pick([0xd23b2e, 0x2f6fae, 0xf0c33c, 0xd9a07a], hash(k, 143)));
  // the little flat roof on posts that crowns the rock
  prism([[23476.4, 12538], [23481.4, 12539.4], [23480, 12544.6], [23475, 12543.2]], g + 16, g + 16.3, plain(0x8f7a66, 0xc4ab94));
  for (const [x, y] of [[23476.4, 12538], [23481.4, 12539.4], [23480, 12544.6], [23475, 12543.2]]) rod([x, y, 11.6], [x, y, 16], 0.12, WHITE);
  for (const [x, y, h] of [[23480.7, 12539, 11], [23486.7, 12540.3, 10], [23486.8, 12549.5, 8.5], [23478.2, 12531, 7.5], [23483.1, 12530.7, 6.4], [23473.8, 12527.9, 5], [23490.8, 12532.6, 8.6], [23475.5, 12547.5, 10]]) { rod([x, y, -0.2], [x, y, h], 0.34, WHITE); rod([x - 1.2, y, h - 0.6], [x + 1.2, y, h - 0.6], 0.12, WHITE); }
  for (let k = 0; k < 16; k++) { const t = k / 16; box(23483.5 + t * 3.4, 12527 + t * 8.5, [0.93, -0.37], 2.4, 0.62, g - 0.2, g + 0.35 + t * 6, plain(0xa89c88, k % 2 ? 0xd6ccba : 0xc4b9a4)); }
  tube(GLIDE.slice(0, 4), 1.4, () => YELLOW); chute(GLIDE.slice(3), 1.5, k => (Math.floor(k * 1.3) % 2 ? GOLD : YELLOW));
  turn(23471.6, 12516.4, [[g + 2.3, 1.6], [g + 3.1, 2.5], [g + 3.9, 2.6]], GOLD); turn(23471.6, 12516.4, [[g + 3.92, 2.1], [g + 3.98, 2.1]], 0xf7d24a);
  tube(TWIN.slice(0, 15), 1.2, k => (Math.floor(k / 2) % 2 ? ORANGE : PINK)); tube(TWIN.slice(0, 13).map(([x, y, z]): P3 => [x, y - 0.9, z - 0.9]), 1, () => TEAL);
  chute(TWIN.slice(14), 1.1, () => PINK); chute(TWIN.slice(14).map(([x, y, z]): P3 => [x, y - 1.15, z]), 1.1, () => TEAL);
  tube(TUNNEL.slice(0, 22), 1.3, k => (Math.floor(k / 3) % 2 ? SKY : 0x1a7fd6)); chute(TUNNEL.slice(21), 1.2, () => SKY);
  hold(GLIDE, 99, false);
  // wing race: four wavy lanes side by side, orange to yellow, pink feet in the water
  for (let i = 0; i < 4; i++) {
    const o = (i - 1.5) * 1.25, l = Array.from({ length: 9 }, (_, k): P3 => { const t = k / 8; return [23486.4 + 10.2 * t - 0.42 * o, 12540.6 + 4.6 * t + 0.91 * o, 0.3 + 9.2 * (1 - t) ** 1.25 + (k % 2 && t < 0.85 ? 0.45 : 0)]; });
    chute(l, 1.1, () => [0xf4641a, 0xfa8f14, 0xf9b818, 0xfbd326][i], false, 4); box(l[8][0] + 0.3, l[8][1] + 0.15, [0.91, 0.42], 0.8, 1.12, g, g + 0.55, plain(PINK));
  }
  post(23492, 12543, 4.4, WHITE, 0.2); post(23488.5, 12541.6, 7.4, WHITE, 0.2);
  // the two curly ones, the pink boomerang's half-bowl and the green jet, all into the shallow water
  tube([...s.coil([23489.3, 12537.6], 2.9, 100, -1.6, 8.6, 1.4), [23493.5, 12536.4, 0.8], [23495.4, 12537.4, 0.4]], 1.2, () => BLUE);
  tube([...s.coil([23487.5, 12541.5], 2.2, 250, 1.3, 7, 1.6), [23491.5, 12538.6, 0.8], [23493.8, 12540, 0.4]], 1.1, () => SKY);
  const half = (l: P3[], w: number, inner: number, rim: number, lift: number) => {
    chute(l, w, () => inner, false);
    for (const e of [-w / 2 - 0.2, w / 2 + 0.2]) { const p = bend(l, 6); for (let i = 0; i + 1 < p.length; i++) { const d = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) || 1, nx = (-(p[i + 1][1] - p[i][1]) / d) * e, ny = ((p[i + 1][0] - p[i][0]) / d) * e; rod([p[i][0] + nx, p[i][1] + ny, p[i][2] + lift], [p[i + 1][0] + nx, p[i + 1][1] + ny, p[i + 1][2] + lift], 0.5, rim); } }
  };
  half([[23487.6, 12554.6, 6.5], [23489.6, 12556.6, 3.6], [23492, 12558, 1.4], [23496, 12558.8, 0.3]], 3.2, PINK, TEAL, 1);
  half([[23489.5, 12565.5, 6], [23492.8, 12567, 3.8], [23496.5, 12565.5, 2], [23499.3, 12561.5, 0.4]], 2.8, 0x2fbf3f, 0x1d9c34, 1.3);
  rod([23492.6, 12566.8, 5.2], [23496.6, 12564.8, 3.2], 1.7, GREEN, lit(GREEN)); box(23499.6, 12561.3, [0.6, -0.8], 1.4, 3.6, g, g + 0.3, plain(0xd9e23a));
  for (const [x, y, h] of [[23489.6, 12556.8, 3.6], [23492.8, 12567, 3.8], [23489.5, 12565.5, 6]]) post(x, y, h, WHITE, 0.22);
  // a plain painted shade on the boomerang's start and the blue canvas beside it
  sail([[23485.5, 12552, g + 7.6], [23489.5, 12551.5, g + 7.6], [23490, 12556, g + 7.6], [23486, 12556.5, g + 7.6]], 0xd99bb0);
  for (const [x, y] of [[23485.5, 12552], [23489.5, 12551.5], [23490, 12556], [23486, 12556.5]]) rod([x, y, 0], [x, y, 7.6], 0.14, WHITE);
  sail([[23502, 12552.6, g + 3], [23506.6, 12554.4, g + 3.2], [23505, 12560, g + 3], [23500.6, 12557.8, g + 3.2]], 0x4f7fc4);
  for (const [x, y] of [[23502, 12552.6], [23506.6, 12554.4], [23505, 12560], [23500.6, 12557.8]]) rod([x, y, 0], [x, y, 3], 0.12, WHITE);

  // ------------------------------------------------------------------ Butterfly Beach: stained-glass butterflies on bent poles over the mosaic
  const HUES: Record<string, [number, number, number]> = { o: [0xea6f14, 0xf9ab52, 0xfbd9a0], p: [0xc9207c, 0xf083bd, 0xf9cbe2], b: [0x1f4fb8, 0x62a2ec, 0xbfdcfa], t: [0x12808f, 0x56cfce, 0xc9f1ec] };
  /** Wings spread `size` metres each way round (x, y, h), the head toward `head` (radians); `foot`: where the pole stands. */
  const butterfly = (x: number, y: number, h: number, head: number, size: number, hue: string, foot: P) => {
    const [frame, fill, pale] = HUES[hue], f: P = [Math.cos(head), Math.sin(head)];
    const at = (side: number, along: number, up = 0): P3 => [x + (f[1] * side + f[0] * along) * size, y + (-f[0] * side + f[1] * along) * size, g + h + up + Math.abs(side) * 0.14 * size];
    for (const e of [-1, 1]) for (const wing of [[[0.05, 0.1], [0.4, 0.8], [1, 0.95], [1.18, 0.5], [0.85, 0.02]], [[0.05, -0.08], [0.85, -0.05], [0.95, -0.5], [0.62, -0.88], [0.22, -0.66]]]) {
      const p = wing.map(([a, b]) => at(a * e, b)), c = wing.reduce((m, q) => [m[0] + q[0] / 5, m[1] + q[1] / 5], [0, 0]);
      sail([p[0], p[1], p[2], p[3]], fill, { thick: 0.06, neon: lit(fill), airy: true }); sail([p[0], p[3], p[4]], fill, { thick: 0.06, airy: true });
      const inner = wing.map(([a, b]) => at((c[0] + (a - c[0]) * 0.5) * e, c[1] + (b - c[1]) * 0.5, 0.08)); sail([inner[0], inner[1], inner[2], inner[3]], pale, { thick: 0.05, airy: true }); sail([inner[0], inner[3], inner[4]], pale, { thick: 0.05, airy: true });
      for (let i = 0; i < 5; i++) { const a = p[i], b = p[(i + 1) % 5]; bar([a[0], a[1], a[2] + 0.08], [b[0], b[1], b[2] + 0.08], 0.09, frame, lit(frame)); }
      const eye = at(c[0] * e, c[1], 0.16); bar(eye, [eye[0] + 0.25, eye[1], eye[2]], 0.14, frame);
    }
    bar(at(0, -0.55, 0.05), at(0, 0.45, 0.1), 0.16, frame);
    const top = at(0, 0), knee: P3 = [foot[0] + (x - foot[0]) * 0.12, foot[1] + (y - foot[1]) * 0.12, g + h * 0.7], neck: P3 = [foot[0] + (x - foot[0]) * 0.55, foot[1] + (y - foot[1]) * 0.55, g + h + 0.15];
    bar([foot[0], foot[1], g], knee, 0.15, frame, lit(frame)); bar(knee, neck, 0.13, frame, lit(frame)); bar(neck, [top[0], top[1], top[2] - 0.05], 0.11, frame, lit(frame));
  };
  for (const [i, [x, y, hue]] of FLIES.entries()) butterfly(x, y, 4.3 + hash(i, 11) * 1.3, 1.5 + (hash(i, 12) - 0.5) * 1.1, 1.85 + hash(i, 13) * 0.35, hue, [x + 0.7 + hash(i, 14), y - 1.2 - hash(i, 15) * 0.8]);
  // green stalks with sprays among them
  for (const [x, y, h, c] of [[23501, 12523.5, 3.6, LIME], [23505.5, 12525.5, 2.6, GREEN], [23503, 12528.5, 3, GREEN], [23509, 12531.5, 2.4, LIME], [23501.5, 12537, 2.8, GREEN], [23507, 12543.5, 2.2, LIME]]) {
    rod([x, y, 0], [x + 0.25, y, h], 0.1, GREEN);
    for (let k = 0; k < 6; k++) { const a = k * 1.047; rod([x + 0.25, y, h], [x + 0.25 + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, h - 0.35], 0.14, c, undefined, 0.05); }
  }
  // dark wicker loungers in pairs along two arcs, the cream umbrellas between them still furled
  for (const [i, q] of LOUNGE.entries()) {
    const dx = 23503 - q[0], dy = 12536 - q[1], d = Math.hypot(dx, dy), u: P = [dx / d, dy / d];
    for (const e of [-0.6, 0.6]) { const x = q[0] - u[1] * e, y = q[1] + u[0] * e; box(x, y, u, 1.8, 0.62, g, g + 0.38, plain(0x4f4741, 0x786e66)); box(x - u[0] * 0.66, y - u[1] * 0.66, u, 0.5, 0.62, g + 0.35, g + 0.75, plain(0x5c534c, 0x8a8078)); }
    if (i % 2 === 0) { turn(q[0], q[1], [[g, 0.07], [g + 1.1, 0.07], [g + 1.2, 0.3], [g + 2.3, 0.16], [g + 2.7, 0.03]], 0xd9d5cc); }
    if (hash(i, 21) < 0.25) person(q[0] - u[0] * 1.6, q[1] - u[1] * 1.6, 920 + i);
  }
  // the painted sails of the cafe at the beach's south-east corner, on yellow poles
  const patch = (p: P[], h: number, colours: number[], seed: number, rise = 0.5) => {
    const m: P = [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], half: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], in_ = (q: P, t: number): P3 => [m[0] + (q[0] - m[0]) * t, m[1] + (q[1] - m[1]) * t, g + h + rise * (1 - t) - Math.sin(t * 3.14) * 0.05];
      sail([in_(m, 0), in_(a, 1), in_(half, 0.9)], pick(colours, hash(seed, i, 1)), { thick: 0.07 }); sail([in_(m, 0), in_(half, 0.9), in_(b, 1)], pick(colours, hash(seed, i, 2)), { thick: 0.07 });
      sail([in_(half, 0.45), in_(a, 0.62), in_(half, 0.72), in_(b, 0.62)].map((v): P3 => [v[0], v[1], v[2] + 0.12]), pick(colours, hash(seed, i, 3)), { thick: 0.04 });
      rod([a[0], a[1], 0], [a[0], a[1], h + 0.3], 0.14, 0xd9b53a);
      bar([a[0], a[1], g + h], [b[0], b[1], g + h], 0.07, 0xd9b53a);
    }
  };
  const CAFE = [0xf2b84a, 0xe8769c, 0xb9cf5a, 0xf29a5c, 0xf6d978, 0x8fc9c4];
  for (const [i, p] of ([[[23506.6, 12511.6], [23512.6, 12512.2], [23511.8, 12515], [23507.4, 12514.4]], [[23512.6, 12512.2], [23519, 12514], [23517.4, 12517], [23511.8, 12515]], [[23519, 12514], [23524.6, 12519], [23521.8, 12521.6], [23517.4, 12517]], [[23506.6, 12511.6], [23509, 12506], [23515, 12507.6], [23512.6, 12512.2]], [[23524.6, 12519], [23528.4, 12523.6], [23524.6, 12526], [23521.8, 12521.6]]] as P[][]).entries()) patch(p, 3.2 + (i % 2) * 0.35, CAFE, 40 + i);
  // the thatched square parasol-house behind them and the wooden hut with its louvred roof
  patch([[23499, 12505], [23505.6, 12506.5], [23504.4, 12513.4], [23498, 12512]], 3.1, [0xc9a88a, 0xd9bca0, 0xb8977a], 50, 1.4);
  const HUT: P[] = [[23516, 12495], [23526, 12500], [23519, 12513], [23509, 12508]];
  prism(HUT, g, g + 3.2, { wall: Wall.PLAIN, wc: 0x9a7650, roof: Roof.HIP, rc: 0x6e5344, slope: 0.18 });
  for (let k = 0; k < 6; k++) box(23515 + k * 1.1, 12509 - k * 2.1, [0.89, 0.45], 5.4, 0.45, g + 4.1, g + 4.4, plain(0x54402f, 0x8a6a52));
  box(23517.8, 12504, [0.45, -0.89], 4.2, 1.6, g + 4.3, g + 4.8, plain(0xcfd5da, 0xeef0ee));
  for (const k of [0.25, 0.55, 0.8]) box(23509 + 7 * k, 12508 - 13 * k - 0.1, [0.47, -0.88], 1.6, 0.2, g, g + 2.2, plain(0x4a3426));

  // ------------------------------------------------------------------ the curved rock house with its sod roof, the cave wall beside the lanes
  prism(SODHOUSE, g - 0.4, g + 4.2, { wall: Wall.STONE, wc: 0xbda883, roof: Roof.PLAIN, rc: 0x8e836a });
  for (let k = 0; k < 500; k++) {
    const x = 23492 + hash(k, 61) * 55, y = 12456 + hash(k, 62) * 40; if (!inside(SODHOUSE, x, y) || hash(k, 66) < 0.3) continue;
    const r = 0.3 + hash(k, 63) * 0.7, c = pick([0x968a6c, 0x83805a, 0x9b8f70, 0x7d7b58, 0xa39678], hash(k, 64));
    prism([[x - r, y], [x - r * 0.3, y - r * 0.8], [x + r * 0.8, y - r * 0.4], [x + r, y + r * 0.3], [x, y + r * 0.8]], g + 4.2, g + 4.28 + hash(k, 65) * 0.14, plain(c));
  }
  // the timber ribs that reach out over its inner edge, the rocks along its foot, the doorways on the south
  for (const [x, y, u] of [[23512.5, 12468.5, [0.8, -0.6]], [23517.5, 12488.5, [0.9, -0.43]], [23529, 12494.5, [0.2, -0.98]], [23497, 12460, [0.1, -1]]] as [number, number, P][]) box(x, y, u, 3.6, 0.7, g + 4.2, g + 4.9, plain(0x5e4c38, 0x7a6448));
  ledge([[23493, 12461], [23501, 12461], [23509, 12464], [23514, 12470], [23516, 12478], [23518, 12486], [23523, 12492], [23532, 12494.5]], 1.8, 1.7, 71, TAN);
  ledge([[23537, 12458], [23528, 12464], [23520, 12469]], 2.2, 1.8, 72, TAN);
  for (const [x, y, u] of [[23532.5, 12460.6, [0.83, 0.56]], [23517, 12465.4, [0.76, -0.65]], [23509.5, 12459.3, [0.87, -0.49]], [23499.5, 12457, [1, 0]]] as [number, number, P][]) { box(x, y - 0.45, u, 2, 0.5, g, g + 2.5, plain(0x3c3128)); box(x, y - 0.6, u, 2.5, 0.5, g + 2.5, g + 2.9, plain(0x7a5c3a)); }
  // the cave at its west end: fluted stone columns, a dark mouth, a white ladder up them, a little tiled roof and a smooth boulder behind
  for (let k = 0; k < 11; k++) { const x = 23477 + k, y = 12470.4 - k * 0.55 + (k % 2) * 0.5; tooth(x, y, 0.95, 5 + hash(k, 81) * 2.4, 500 + k, TAN); }
  box(23481.4, 12467.2, [0.88, -0.48], 2.6, 0.9, g, g + 2.6, plain(0x3a3028));
  for (const e of [-0.45, 0.45]) rod([23484.5 + e, 12465.6 - e * 0.5, 0], [23484.8 + e, 12466.6 - e * 0.5, 6.4], 0.09, WHITE);
  for (let h = 0.5; h < 6.4; h += 0.6) rod([23484.05 + (h / 6.4) * 0.3, 12465.83 + h / 6.4, h], [23484.95 + (h / 6.4) * 0.3, 12465.37 + h / 6.4, h], 0.06, WHITE);
  prism([[23476.5, 12471], [23482.5, 12470], [23483.4, 12476], [23477.4, 12477]], g, g + 3.4, { wall: Wall.STONE, wc: 0xbda883, roof: Roof.HIP, slope: 0.35, rc: 0xb09478 });
  turn(23486.5, 12460, [[g + 3, 3], [g + 5, 2.8], [g + 6.6, 2], [g + 7.4, 0.8]], 0xb3aca0); turn(23490, 12458.5, [[g + 2, 2], [g + 4.6, 1.5], [g + 5.4, 0.5]], 0xa79f92);
  butterfly(23489.5, 12465, 7.6, 1.9, 0.8, "b", [23489.5, 12464.6]); butterfly(23486.5, 12460, 9, 1.3, 0.9, "o", [23486.5, 12459.6]);
  // the white canopy between the beach's cafe and the avenue's houses
  sail([[23533, 12504], [23541.5, 12503], [23541, 12511], [23533.5, 12512]].map(([x, y], i): P3 => [x, y, g + 3.4 + (i % 2) * 0.4]), 0xf2f0ea);
  for (const [x, y] of [[23533, 12504], [23541.5, 12503], [23541, 12511], [23533.5, 12512]]) rod([x, y, 0], [x, y, 3.8], 0.12, WHITE);
  // white boulders and a bamboo palisade along the lanes' east side, two tall butterfly lamps over them
  for (let y = 12477, k = 0; y < 12503; y += 1.5, k++) { const x = 23486.6 + (y - 12477) * 0.09; tooth(x, y, 0.95, 1.1 + hash(k, 91) * 0.8, 600 + k); rod([x + 1.5, y, 0], [x + 1.5, y, 2.2 + (k % 2) * 0.2], 0.1, 0xd9a23c); for (const d of [0.5, 1]) rod([x + 1.5 + d * 0.045, y + d, 0], [x + 1.5 + d * 0.045, y + d, 2.2], 0.1, 0xc9902e); rod([x + 1.5, y, 1.6], [x + 1.64, y + 1.5, 1.6], 0.08, 0xa8741f); }
  butterfly(23486.8, 12483.5, 7, 1.4, 1.7, "t", [23488.6, 12483]); butterfly(23487.4, 12491, 5.8, 1.7, 1.4, "p", [23489.2, 12490.5]);
  // rocks south-east of the tower's foot, the white service house behind
  crag([[23469, 12413.5], [23475, 12414.5], [23479.5, 12424], [23476, 12428], [23471.5, 12421]], 4.5, 95, { tones: TAN, size: 1.8 });
  ledge([[23442, 12409], [23452, 12406.5], [23466, 12409.5]], 1.4, 1.6, 96, TAN);
  prism([[23472.8, 12408.2], [23482.4, 12408.5], [23482.2, 12416.6], [23472.6, 12416.2]], g, g + 3.6, { wall: Wall.PLAIN, wc: 0xeeeae0, roof: Roof.FLAT, rc: 0xd9d8d2 });
  box(23476, 12412, [1, 0], 2, 1.4, g + 3.6, g + 4.4, plain(0xb9bec1, 0xd6d9da));

  // ------------------------------------------------------------------ the sails near the tower's foot and the star over Kids Play
  patch([[23442.6, 12458.6], [23448.4, 12464.6], [23456.4, 12462], [23455, 12452.6], [23446.6, 12449.8]], 4.6, [0xd9b3a6, 0xe8cfc0, 0xc9a9b4, 0xd8c8a8], 101, 1.1);
  patch([[23403.6, 12451.4], [23412, 12454], [23419.4, 12452.6], [23418.4, 12459.6], [23421, 12463.4], [23413.4, 12468], [23411, 12463.6], [23405, 12463.4], [23407.4, 12458]], 5, [0xe8b4a0, 0xf2d06a, 0xb7d27a, 0xc99ad0, 0x8ec6d8, 0xe99aa8, 0xf0c0a0], 102, 1.2);
  for (const [x, y] of [[23411, 12456], [23415, 12460], [23409, 12461]]) { turn(x, y, [[g + 0.7, 0.6], [g + 0.82, 0.6]], 0xf4f1ea); turn(x, y, [[g, 0.08], [g + 0.7, 0.08]], STEEL); for (let k = 0; k < 3; k++) person(x + Math.cos(k * 2.1) * 1.2, y + Math.sin(k * 2.1) * 1.2, Math.round(x * 3 + k)); }
  // Kids Play: a low deck and six short slides side by side into the teal pool
  prism([[23385.6, 12467.2], [23388.4, 12465], [23394, 12472.2], [23391.2, 12474.4]], g, g + 2.6, plain(0x7a6a58, 0xc9b79a));
  for (const [i, c] of [TEAL, PINK, GREEN, GOLD, SKY, BLUE].entries()) {
    const o = i * 1.2, a: P = [23387.6 + o * 0.62, 12466.6 + o * 0.78], l: P3[] = [[a[0], a[1], 2.6], [a[0] + 2.4, a[1] - 1.9, 1.7], [a[0] + 4.2, a[1] - 3.3, 1.2], [a[0] + 6.6, a[1] - 5.2, 0.3]];
    if (i === 0 || i === 5) tube([...s.coil([a[0] + 2, a[1] - 1.4], 1.5, 140, i ? 1 : -1, 2.6, 0.8), l[3]], 0.9, () => c); else chute(l, 0.95, () => c);
    post(a[0] + 0.4, a[1] - 0.3, 2.3, WHITE, 0.12);
  }

  // the young planting round the tower's foot and along the thicket: shrubs, flowers, more palms
  for (const [i, p] of SHRUBS.entries()) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    for (let y = y0, j = 0; y < Math.max(...ys); y += 2.1, j++) for (let x = x0 + (j % 2); x < Math.max(...xs); x += 2.3) {
      const k = Math.round(x * 7 + y * 131) + i, px = x + (hash(k, 161) - 0.5) * 1.6, py = y + (hash(k, 162) - 0.5) * 1.6; if (!inside(p, px, py) || hash(k, 163) < 0.45) continue;
      if (hash(k, 164) < 0.1) palm([px, py], 4.5 + hash(k, 165) * 3, k, 1.9); else if (hash(k, 164) < 0.2) turn(px, py, [[g, 0.5], [g + 0.45, 0.42], [g + 0.6, 0.1]], pick([0xe0b928, 0xc9548a, 0xd9672c], hash(k, 166))); else s.bush(px, py, 0.45 + hash(k, 165) * 0.75, k);
    }
  }

  // ------------------------------------------------------------------ the rest: palm bed, rings stacked by the lanes, railings, people, palms
  for (let k = 0; k < 36; k++) { const a = k * 0.1745; box(23498 + Math.cos(a) * 6, 12477 + Math.sin(a) * 6, [-Math.sin(a), Math.cos(a)], 1.1, 0.5, g - 0.2, g + 0.45, plain(0xd8cfbc)); }
  for (let k = 0; k < 22; k++) { const a = hash(k, 111) * 6.28, r = Math.sqrt(hash(k, 112)) * 5; s.bush(23498 + Math.cos(a) * r, 12477 + Math.sin(a) * r, 0.5 + hash(k, 113) * 0.6, 700 + k); }
  for (const [x, y] of [[23459.4, 12486.6], [23460.6, 12489], [23458.4, 12489.4]]) for (let k = 0; k < 4; k++) { const c = (k + Math.round(x)) % 3 ? 0x2fb53a : YELLOW; turn(x, y, [[g + k * 0.42, 0.8], [g + k * 0.42 + 0.2, 1], [g + k * 0.42 + 0.4, 0.8]], c); }
  for (const [x, y] of [[23459.4, 12486.6], [23460.6, 12489], [23458.4, 12489.4]]) turn(x, y, [[g + 1.7, 0.36], [g + 1.72, 0.36]], 0x2d5a3a);
  for (const l of [[[23469.5, 12511.6], [23488.6, 12510]], [[23486.6, 12505], [23488.6, 12510]], [[23465, 12501], [23468, 12506], [23469.5, 12511.6]], [[23462, 12492], [23465, 12501]]] as P[][]) walk(l, 1.6, 0, (x, y, dx, dy) => { rod([x, y, 0], [x, y, 1.1], 0.07, 0x8a6a48); rod([x, y, 1], [x + dx * 1.6, y + dy * 1.6, 1], 0.06, 0xa8845c); });
  walk(WALK, 1.8, 0.9, (x, y, dx, dy) => { rod([x + dy * 0.2, y - dx * 0.2, 0], [x + dy * 0.2, y - dx * 0.2, 1.1], 0.07, 0x6a6258); rod([x + dy * 0.2, y - dx * 0.2, 1.05], [x + dy * 0.2 + dx * 1.8, y - dx * 0.2 + dy * 1.8, 1.05], 0.05, 0x8a8278); });
  for (const [i, q] of PALMS.entries()) palm(q, 6.5 + hash(i, 121) * 3.5, 800 + i, 2.3);
  for (const [i, q] of CAFE_TREES.entries()) s.tree(q, 2 + hash(i, 122), "leaf", 860 + i);
  s.crowd([[23488, 12466], [23506, 12470], [23506, 12500], [23488, 12504]], 22, 131);
  s.crowd([[23452, 12504], [23486, 12504], [23486, 12518], [23452, 12516]], 16, 132);
  s.crowd(PAD, 34, 133);
  s.crowd([[23448, 12462], [23466, 12462], [23462, 12500], [23452, 12498]], 12, 134);
  s.crowd([[23442, 12406], [23470, 12408], [23468, 12424], [23442, 12424]], 8, 135);
  s.crowd([[23394, 12452], [23402, 12453], [23400, 12463], [23394, 12461]], 7, 136);
  for (const [i, [x, y]] of ([[23467.5, 12482], [23471, 12491], [23478.5, 12489], [23496, 12534], [23494.5, 12545.5], [23482.5, 12523], [23398.5, 12460]] as P[]).entries()) person(x, y, 950 + i);
}

export const waterfly: Resort = {
  name: "waterfly",
  zone: ZONES.waterfly,
  ground(q) {
    q.paint(ZONES.waterfly, C.PLAZA);
    // planting under and beside the tower, and the woods
    q.paint([[23439, 12412], [23448, 12403], [23470, 12409], [23478, 12414], [23478, 12426], [23473, 12446], [23462, 12452], [23446, 12446], [23440, 12432]], C.BARK);
    q.paint([[23401, 12441], [23408, 12440], [23414, 12438.5], [23413, 12444], [23402, 12446]], C.BARK);
    q.paint(curve([[23431, 12446], [23441, 12449], [23444, 12457], [23437, 12461], [23431, 12453]]), C.BARK);
    for (const [i, p] of WOODS.entries()) q.paint(p, i === 2 ? C.BEDS : i === 3 ? C.BARK : C.LAWN);
    q.paint(curve([[23436, 12463], [23446, 12464], [23452, 12470], [23444, 12471], [23437, 12468]]), C.BARK);
    // grey paths under the tower
    q.way([[23449, 12404], [23452.5, 12417], [23446, 12428], [23443, 12437], [23447, 12448], [23456, 12458]], 3, C.PAVERS);
    q.way([[23452.5, 12417], [23466, 12421], [23474, 12427], [23473, 12446], [23467, 12458]], 2.4, C.PAVERS);
    // paths: round Kids Play, up the west side of the lanes, south of the rock house, west of the beach
    q.way([[23438, 12467], [23431, 12473], [23418, 12478], [23408, 12477], [23401, 12476]], 2.6, C.PAVERS);
    q.way([[23436, 12473], [23441, 12458], [23433, 12448], [23420, 12442], [23409, 12443.6], [23399, 12445]], 2.6, C.PAVERS);
    q.way([[23438, 12467], [23449, 12475], [23455, 12486], [23447, 12499], [23448, 12508], [23444, 12503]], 2.8, C.PAVERS);
    q.way([[23501, 12455.5], [23495, 12448], [23492, 12433], [23487.5, 12417]], 2.4, C.PAVERS);
    q.way([[23505, 12513], [23499, 12517], [23491, 12516]], 3, C.PAVERS);
    q.way([[23492.5, 12562], [23490, 12567], [23497, 12570]], 2.4, C.PAVERS);
    // the lanes' apron
    q.paint([[23463, 12470], [23482, 12470], [23486, 12505], [23466, 12505]], C.PAVERS);
    // the palm bed and the little ones
    q.paint(curve([[23492, 12477], [23495, 12472], [23501, 12471.5], [23504, 12477], [23501, 12482.5], [23495, 12482.5]]), C.BARK);
    q.paint([[23486, 12511.5], [23491, 12510], [23494, 12516], [23489, 12519]], C.BARK);
    // the beach: gravel under the loungers, the boardwalk, red earth beyond it
    q.paint([...WALK, [23505, 12558], [23508, 12546], [23513, 12533], [23509, 12522], [23500, 12517.5], [23492, 12522], [23492, 12517], [23497, 12514.6]], C.GRAVEL);
    q.paint([...WALK.map(([x, y]): P => [x, y]), ...WALK.map(([x, y]): P => { const dx = x - 23503, dy = y - 12536, d = Math.hypot(dx, dy); return [x - (dx / d) * 2, y - (dy / d) * 2]; }).reverse()], C.WOOD);
    q.paint([[23523, 12526.5], [23530, 12520], [23524, 12540], [23515, 12560], [23513, 12556], [23517.5, 12547], [23522.6, 12533]], C.BARK);
    // the little reddish boards south of the lanes' ends
    q.paint([[23470, 12506.5], [23488, 12505], [23488.6, 12509.6], [23470.4, 12511.4]], C.WOOD);
    // the water: the slide rock's shallows and the Kids Play pool
    q.paint(SPLASH, C.AZURE);
    q.ring(KIDSPOOL, 0.8, C.RIM); q.paint(KIDSPOOL, C.AZURE);
    // the mosaic of Butterfly Beach: small triangles, cream and sand at the rim, turquoise and blue toward the slides
    const step = 1.7;
    for (let j = 0, y = 12517; y < 12561; y += step, j++) for (let x = 23489 + (j % 2) * step * 0.5; x < 23516; x += step) for (const up of [0, 1]) {
      const t: P[] = up ? [[x, y], [x + step, y], [x + step / 2, y + step]] : [[x + step / 2, y + step], [x + step, y], [x + step * 1.5, y + step]], cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
      if (!inside(PAD, cx, cy)) continue;
      const r = hash(Math.round(cx * 7), Math.round(cy * 7), 151), rim = Math.hypot((cx - 23499) / 14.5, (cy - 12538) / 20) + (r - 0.5) * 0.24;
      q.paint(t, rim > 0.86 ? pick([C.SAND, C.RIM, C.SAND, C.OCHRE], r) : rim > 0.64 ? pick([C.RIM, C.AZURE, C.SAND, C.AZURE], r) : pick([C.AZURE, C.WATER, C.AZURE, C.AZURE, C.RIM, C.AZURE, C.WATER, C.COBALT], r));
    }
  },
  shapes(s) {
    draw(s);
    for (const q of [[23452.5, 12466], [23451, 12482], [23451.5, 12496], [23462, 12507], [23491, 12488], [23505, 12492], [23492, 12515], [23494, 12449], [23489, 12420], [23428, 12474], [23437, 12456], [23444, 12412], [23456, 12418], [23478, 12445], [23476, 12463], [23463.5, 12483], [23486.5, 12504], [23499, 12515], [23512, 12514], [23521.5, 12532], [23515, 12553], [23506, 12562], [23467, 12524], [23478, 12515], [23405, 12448], [23417, 12443], [23420, 12462], [23398, 12473]] as P[]) s.lamp(q, 4.6);
  },
  tree: (x, y, r, k) => (WOODS.some(p => inside(p, x, y)) ? (k < 0.2 && r < 2.5 ? "palm" : k < 0.45 ? "pine" : "leaf") : null),
};
