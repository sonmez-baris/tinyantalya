// ATSO, the chamber of commerce on Gazi Bulvari: cream stone wings with the name on the tall western slab, a middle block behind a screen
// of brown louvres over green glass, a round drum of dark glass on columns before it, the conference hall to the east under its hovering
// roof, ramps with glass rails up from the avenue between two dark ponds, and solar panels on every flat roof. Plan off satellite
// pictures of 2026, fronts off Street View of February 2026 and September 2024 and photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside } from "../grid.ts";
import { rect, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Tex, Wall } from "../shapes.ts";

const STONE = 0xeadfca, WHITE = 0xf7f5ef, CREAM = 0xe6ddca, BLUE = 0x3f6f9a, GREEN = 0x3f6e68, LOUVRE = 0x8a5236, PANE = 0x40505c, BRICK = 0xb3603c, ORANGE = 0xf29a2e, SKY = 0x3f9ac8;

const WEST = ccw([[3208, 4178], [3224, 4178], [3229.5, 4192], [3229.5, 4227], [3208, 4227]]);
const BACK = ccw([[3229.5, 4214], [3262, 4212.5], [3262, 4226], [3229.5, 4227]]);
const MIDDLE = ccw([[3229.5, 4203.5], [3254, 4197], [3257, 4212.6], [3229.5, 4214.2]]);
const EASTBACK = ccw([[3262, 4209], [3272, 4209], [3272, 4212], [3290, 4212], [3290, 4225], [3262, 4226]]);
const HALL = ccw([[3268, 4169], [3292, 4167.5], [3294.5, 4212], [3268, 4212]]);
const ATRIUM = ccw([[3251, 4176], [3268, 4176], [3268, 4209], [3257, 4210], [3254, 4197], [3251, 4197]]);
const DRUM: P = [3240.5, 4186];
const zone = ccw([[3196, 4143], [3314, 4139], [3314, 4190], [3308, 4215], [3298, 4243], [3285, 4268], [3216, 4268], [3201, 4244], [3196, 4205]]);

export const atso: Resort = {
  name: "ATSO", zone,
  lots: [{ l: [[3206, 4235.5], [3290, 4234]], full: 0.5 }, { l: [[3214, 4256], [3276, 4255]], full: 0.7 }, { l: [[3214, 4261.4], [3274, 4260.5]], full: 0.55 }],
  pools: [
    { p: [[3227, 4176], [3226.5, 4169], [3230, 4165], [3237, 4163], [3243, 4165], [3244.5, 4176]], c: C.ASPHALT, bathers: false },
    { p: [[3260.5, 4175], [3261.5, 4165], [3268, 4159], [3278, 4156.5], [3288, 4158], [3295, 4164], [3297, 4173], [3292, 4175]], c: C.ASPHALT, bathers: false },
  ],
  lamps: [[[3204, 4147], [3240, 4146]], [[3266, 4145], [3308, 4143]]],
  tree: (x, y, r, k) => ([WEST, BACK, MIDDLE, EASTBACK, HALL, ATRIUM].some(p => inside(p, x, y)) || Math.hypot(x - DRUM[0], y - DRUM[1]) < 14 || (x > 3207 && x < 3300 && y > 4154 && y < 4178) || (y > 4225 && y < 4232) ? null : r < 1.4 ? "bush" : y > 4232 && k < 0.6 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PAVERS);
    paint(ccw([[3200, 4151], [3226, 4150], [3226, 4176], [3207, 4177], [3200, 4170]]), C.LAWN);
    paint(ccw([[3258, 4153], [3304, 4150], [3304, 4180], [3298, 4182], [3292, 4166], [3264, 4168], [3258, 4176]]), C.LAWN);
    // the approach between the ponds; the car park behind; the drive on the east
    way([[3252, 4142], [3252, 4176]], 14, C.PLAZA); way([[3198, 4145.5], [3312, 4141.5]], 4, C.BRICKS);
    paint(ccw([[3202, 4229], [3298, 4228], [3286, 4266], [3218, 4266], [3204, 4246]]), C.ASPHALT);
    way([[3300, 4176], [3302, 4200], [3296, 4230]], 7, C.ASPHALT);
    for (const y of [4246.5, 4250.5]) way([[3212, y], [3284, y - 1]], 2.6, C.LAWN);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, board, solar, plant, hedge, bush, palm, car, add } = s, g = heightAt(3250, 4185);
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const block = (p: P[], h: number, wc = STONE, rc = CREAM) => { prism(p, g - 1, g + h, { wall: Wall.STONE, wc, rc, roof: Roof.FLAT, floor: 3, bright: true }); };
    /** A box on the wall from a to b (the open air on its right), from d0 to d1 along it, standing `proud` of it. */
    const on = (a: P, b: P, d0: number, d1: number, proud: number, z0: number, z1: number, wc: number, o: Partial<Prism> = {}) => { const e = unit(a, b), d = (d0 + d1) / 2; box(a[0] + e[0] * d + (e[1] * proud) / 2, a[1] + e[1] * d - (e[0] * proud) / 2, e, d1 - d0, proud, g + z0, g + z1, plain(wc, wc, { bright: true, ...o })); };
    const long = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    /** Square windows in rows and columns over a stone wall. */
    const windows = (a: P, b: P, n: number, from: number, floors: number, rise: number) => { const l = long(a, b); for (let f = 0; f < floors; f++) for (let k = 0; k < n; k++) { const d = ((k + 0.5) / n) * l; on(a, b, d - 0.75, d + 0.75, 0.15, from + f * rise, from + f * rise + 1.9, PANE, (f * 7 + k * 3) % 5 < 2 ? { neon: 0xffd48a } : {}); } };
    /** A wall of blue glass in white mullions, a white brim over it. */
    const glazed = (a: P, b: P, d0: number, d1: number, z0: number, z1: number) => {
      on(a, b, d0, d1, 0.7, z0, z1, BLUE); for (let z = z0 + 3; z < z1 - 1; z += 3.3) on(a, b, d0, d1, 0.8, z, z + 0.25, 0x8fb4cc);
      for (let d = d0 + 1.7; d < d1 - 0.5; d += 1.7) on(a, b, d, d + 0.18, 0.82, z0, z1, 0x8fb4cc);
      on(a, b, d0 - 0.8, d1 + 0.8, 2.2, z1, z1 + 1.3, WHITE);
    };

    // ---- the western wing: stone, the tall slab with the name, blue glass, a splayed face of windows
    block(WEST, 26);
    { const a: P = [3208, 4178], b: P = [3224, 4178];
      box(3212.6, 4178.3, [1, 0], 9.6, 3, g - 1, g + 31, { wall: Wall.STONE, wc: 0xefe5d1, rc: CREAM, roof: Roof.FLAT, floor: 3, bright: true });
      // the emblem: a ring, orange above and blue below, the four letters across it
      for (let k = 0; k < 40; k++) { const t = (k / 40) * 6.2832, x = 3212.8 + Math.cos(t) * 3.7, z = 25.2 + Math.sin(t) * 3.9; box(x, 4176.7, [1, 0], 0.75, 0.15, g + z - 0.45, g + z + 0.45, plain(t > 5.6 || t < 2.9 ? ORANGE : SKY, ORANGE, { bright: true, neon: t > 5.6 || t < 2.9 ? ORANGE : SKY })); }
      box(3212.6, 4176.55, [1, 0], 8.4, 0.2, g + 23.4, g + 27, plain(0xefe5d1, 0xefe5d1, { bright: true, sign: { text: "ATSO", colours: [0x3a4048], cell: 0.5, rise: 0.68, left: 0.6, up: 0.1 } }));
      for (const [text, z] of [["ANTALYA", 18.6], ["TICARET VE", 16.6], ["SANAYI ODASI", 14.6]] as [string, number][]) box(3212.8, 4176.6, [1, 0], 9.2, 0.2, g + z, g + z + 1.8, plain(0xefe5d1, 0xefe5d1, { bright: true, sign: { text, colours: [0x5a5248], cell: 0.19, rise: 0.33, left: (9.2 - 0.19 * (text.length * 4 - (text.match(/[I ]/g)?.length ?? 0) * 2 - 1)) / 2, up: 0.1 } }));
      glazed(a, b, 9.6, 15.4, 9, 24.8);
    }
    { const a: P = [3224, 4178], b: P = [3229.5, 4192]; windows(a, b, 3, 14, 3, 3.9); }
    windows([3229.5, 4192], [3229.5, 4204], 3, 14, 3, 3.9);

    // ---- the middle block: green glass behind a screen of brown slats, a fence of glass on top
    prism(MIDDLE, g - 1, g + 28, { wall: Wall.CURTAIN, wc: GREEN, rc: CREAM, roof: Roof.FLAT, floor: 0, bright: true });
    { const a: P = [3229.5, 4203.5], b: P = [3254, 4197], l = long(a, b);
      for (let d = 0.2; d < l - 0.2; d += 1.05) on(a, b, d, d + 0.3, 1.1, 8, 26, LOUVRE);
      for (let z = 10; z < 26; z += 2.7) on(a, b, 0, l, 0.9, z, z + 0.45, 0x74432c);
      on(a, b, 0, l, 1.2, 26, 26.6, LOUVRE);
      for (let d = 0.3; d < l; d += 1.4) on(a, b, d, d + 0.2, 0.5, 26.8, 30, 0xbfe0da, { airy: true }); on(a, b, 0, l, 0.5, 29.6, 30.1, 0xd4ece8, { airy: true }); on(a, b, 0, l, 0.6, 26.6, 28.2, 0x5f9a90);
    }
    { const a: P = [3254, 4197], b: P = [3257, 4212.6], l = long(a, b); for (let d = 0.3; d < l; d += 1.05) on(a, b, d, d + 0.3, 0.9, 8, 26, LOUVRE); }

    // ---- the back and the north-eastern tower
    block(BACK, 23);
    block(EASTBACK, 28);
    { const a: P = [3262, 4209], b: P = [3272, 4209]; windows(a, b, 3, 13.5, 4, 3.6); }
    { const a: P = [3272, 4212], b: P = [3290, 4212]; glazed(a, b, 1.5, 10, 12, 26.6); windows([3282.5, 4212], b, 2, 13.5, 4, 3.6); }

    // ---- the atrium's low roof with its square lights
    prism(ATRIUM, g - 1, g + 11.5, { wall: Wall.GLASS, wc: 0x35505a, rc: CREAM, roof: Roof.FLAT });
    for (const x of [3256, 3263]) for (let y = 4180; y < 4206; y += 6.2) prism(rect([x, y], [1, 0], 4, 4), g + 11.5, g + 12.1, { roof: Roof.PYRAMID, slope: 0.6, wc: WHITE, rc: 0x7f9ea8 });

    // ---- the conference hall: stone and terracotta, louvres, its roof hovering out on white struts
    prism(HALL, g - 1, g + 11, { wall: Wall.STONE, wc: STONE, rc: CREAM, roof: Roof.FLAT, floor: 3, bright: true });
    { const a: P = [3268, 4169], b: P = [3292, 4167.5], l = long(a, b);
      on(a, b, 1, 9, 0.2, 1, 9.6, BRICK); on(a, b, 10, l - 6, 0.2, 3.6, 9.6, PANE); for (let z = 4; z < 9.6; z += 0.8) on(a, b, 10, l - 6, 0.5, z, z + 0.3, 0x6f6a60);
      on(a, b, l - 5, l, 1.4, -0.5, 11.6, 0xefe5d1); }
    { const roof = ccw([[3266.5, 4169.5], [3293.5, 4167.8], [3296.5, 4213], [3266.5, 4213]]);
      prism(roof, g + 12.8, g + 13.6, plain(WHITE, 0xeee9dc, { bright: true }));
      for (const x of [3270.5, 3281.5]) solar(ccw([[x, 4173], [x + 9.5, 4172.6], [x + 10, 4209], [x, 4209]]), g + 13.6, [1, 0], 2.3);
      for (const [x, y, dx, dy] of [[3269, 4171, -1.6, -2], [3290, 4170, 2.4, -2], [3280, 4170.4, 0, -2.4], [3293, 4190, 3, 0]] as number[][]) rod([x, y], g + 8, [x + dx, y + dy], g + 13.2, 0.28, WHITE);
      rod([3294.5, 4168], g, [3295.5, 4167], g + 22, 0.3, WHITE); rod([3296, 4205], g, [3296.6, 4205.5], g + 20, 0.25, WHITE); }

    // ---- the drum: a ring of floor on white columns, dark glass that widens as it rises, a white brim, the round roof
    { const [x, y] = DRUM, ring = (r0: number, r1: number, z0: number, z1: number, c: number) => turn(x, y, [[g + z0, r0], [g + z1, r1]], c);
      ring(8, 8, -0.5, 5, 0x35505a);
      for (let k = 0; k < 12; k++) { const a = k * 0.5236; turn(x + Math.cos(a) * 10, y + Math.sin(a) * 10, [[g - 0.4, 0.38], [g + 5, 0.38]], WHITE); }
      ring(11.8, 12, 5, 5.9, WHITE);
      add({ k: "lathe", x, y, prof: [[g + 5.9, 10.4], [g + 14.2, 12]], tex: Tex.FLUTES, c: 0x2f5a5c, seed: 21, neon: 0x8a7440 });
      for (let k = 0; k < 26; k++) { const a = 3.14 + (k / 25) * 3.14; rod([x + Math.cos(a) * 10.45, y + Math.sin(a) * 10.45], g + 5.9, [x + Math.cos(a) * 12.05, y + Math.sin(a) * 12.05], g + 14.2, 0.09, 0x9fc4c0); }
      for (const z of [8.7, 11.4]) { const r = 10.4 + ((z - 5.9) / 8.3) * 1.6; ring(r + 0.08, r + 0.12, z, z + 0.22, 0x8fb4b2); }
      ring(12.4, 12.4, 14.2, 15.1, WHITE); ring(11, 10.9, 15.1, 15.25, CREAM); ring(7.6, 7.6, 15.25, 15.8, WHITE); ring(6.9, 6.9, 15.8, 15.9, 0xe2dccb);
      for (let k = 0; k < 3; k++) { const a = 0.4 + k * 2.094; rod([x, y], g + 16, [x + Math.cos(a) * 6.8, y + Math.sin(a) * 6.8], g + 16, 0.12, 0xc9c2b0); } }

    // ---- before it: the long framed gallery on the west, the white canopy over the doors on the east, the terrace with its glass rail
    { const a: P = [3210, 4172.5], b: P = [3230.5, 4172.5];
      for (const [z0, z1] of [[7.6, 8.6], [12, 13.2]]) box(3220.3, 4175.3, [1, 0], 20.6, 6, g + z0, g + z1, plain(WHITE, 0xeee9dc, { bright: true }));
      on(a, b, 0.6, 19.9, -0.5, 8.6, 12, 0x4a5358); for (let z = 8.9; z < 12; z += 0.75) on(a, b, 0.6, 19.9, -0.2, z, z + 0.28, 0x9a968a);
      for (const d of [0.2, 20]) on(a, b, d, d + 0.6, 0.2, 7.6, 13.2, WHITE); for (const x of [3211, 3220, 3229.5]) turn(x, 4173.4, [[g - 0.4, 0.4], [g + 7.6, 0.4]], WHITE); }
    box(3259.5, 4175.5, [1, 0], 26, 9, g + 9.2, g + 10.4, plain(WHITE, 0xeee9dc, { bright: true }));
    for (const x of [3249, 3258, 3269]) turn(x, 4172, [[g - 0.4, 0.34], [g + 9.2, 0.34]], WHITE);
    for (let x = 3250; x < 3270; x += 4) box(x, 4170.9, [1, 0], 1.4, 0.1, g + 9.3, g + 9.7, plain(0xfff4d8, 0xfff4d8, { airy: true, neon: 0xffe4a8 }));
    for (let x = 3212; x < 3230; x += 4) box(x, 4172, [1, 0], 1.6, 0.1, g + 12.3, g + 12.8, plain(0xfff4d8, 0xfff4d8, { airy: true, neon: 0xffe4a8 }));
    { const a: P = [3257, 4176], b: P = [3268, 4176]; on(a, b, 0, 2.2, 0.5, -0.5, 9.2, BRICK); on(a, b, 2.2, 11, 0.2, 4.2, 9.2, 0x4a5358); for (let z = 4.6; z < 9; z += 0.8) on(a, b, 2.2, 11, 0.5, z, z + 0.3, 0x9a968a); }
    box(3236, 4174.5, [1, 0], 56, 5, g + 3.4, g + 4.2, plain(WHITE, 0xd9d3c4, { bright: true }));
    for (let x = 3209; x <= 3263; x += 2) box(x, 4172.1, [1, 0], 0.14, 0.14, g + 4.2, g + 5.5, plain(0x9fbcc0, 0x9fbcc0, { airy: true })); box(3236, 4172.1, [1, 0], 56, 0.14, g + 5.4, g + 5.6, plain(0xcfe6e8, 0xcfe6e8, { airy: true }));
    box(3235, 4174, [1, 0], 52, 2, g - 0.5, g + 3.4, plain(0x6a747a));
    // the two ramps up from the gate, rails of glass along them
    for (const x of [3247.4, 3256.6]) for (let k = 0; k < 14; k++) { const y = 4151 + k * 1.5, z = (k + 1) * 0.3; box(x, y, [1, 0], 4.2, 1.55, g - 0.4, g + z, plain(0xcfc9bb, 0xe4dfd2)); for (const e of [-2.15, 2.15]) { box(x + e, y, [0, 1], 1.55, 0.14, g + z, g + z + 1, plain(0x9fbcc0, 0xcfe6e8, { airy: true })); } }

    // ---- roofs: panels, machines, lift heads
    solar(ccw([[3209.5, 4184], [3222, 4184], [3222, 4207], [3209.5, 4207]]), g + 26, [1, 0], 2.1);
    solar(ccw([[3231, 4216], [3261, 4215], [3261, 4224.5], [3231, 4225]]), g + 23, [1, 0], 2.1);
    solar(ccw([[3231, 4204.6], [3252.5, 4199], [3254.5, 4210], [3231, 4212.4]]), g + 28, unit([3229.5, 4203.5], [3254, 4197]), 2.4);
    solar(ccw([[3264, 4213], [3270, 4213], [3270, 4224], [3264, 4224]]), g + 28, [1, 0], 2.1);
    plant(ccw([[3208, 4209], [3229, 4209], [3229, 4227], [3208, 4227]]), g + 26, 9, 2001); plant(EASTBACK, g + 28, 8, 2002);
    for (const [x, y, l, w, h] of [[3214, 4221, 7, 5, 26], [3284, 4219, 8, 6, 28]]) box(x, y, [1, 0], l, w, g + h, g + h + 3, plain(STONE, CREAM, { bright: true }));

    // ---- the avenue's edge: white railings, the two walls with the names, flagpoles, palms, a row of clipped trees
    for (const [a, b] of [[[3199, 4147.5], [3244, 4146]], [[3260, 4145.5], [3310, 4143]]] as [P, P][]) { const l = long(a, b), e = unit(a, b); for (let d = 0; d <= l; d += 1) rod([a[0] + e[0] * d, a[1] + e[1] * d], g, [a[0] + e[0] * d, a[1] + e[1] * d], g + 1.7, 0.06, WHITE); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, e, l, 0.12, g + 1.4, g + 1.55, plain(WHITE, WHITE, { airy: true })); }
    board(3232, 4148, g + 0.3, "ANTALYA TICARET VE SANAYI ODASI", 1, 0x6a5a48, WHITE); board(3275, 4146.5, g + 0.3, "ATATURK KONFERANS SALONU", 1, 0x6a5a48, WHITE);
    for (let k = 0; k < 5; k++) { const x = 3214 + k * 4, y = 4163; rod([x, y], g, [x, y], g + 13, 0.14, 0xe9ebea); if (k % 2 === 0) add({ k: "flag", x, y, t: g + 12.8, g: 2 }); else box(x + 1.3, y, [1, 0], 2.4, 0.1, g + 11, g + 12.8, plain(0xf4f4f0, 0xf4f4f0, { airy: true })); }
    for (const [x, y] of [[3236, 4166], [3244, 4164], [3266, 4153], [3300, 4180], [3200, 4186], [3200, 4196]]) palm([x, y], 11, Math.round(x + y), 2.6);
    hedge([[3201, 4150.5], [3236, 4149]], 1.3, 2.6, 2010); hedge([[3266, 4149], [3302, 4147.5]], 1.3, 2.6, 2011); hedge([[3198, 4176], [3198.5, 4226]], 1.1, 2.4, 2012);
    for (let k = 0; k < 9; k++) bush(3264 + k * 3.6, 4229.5, 1.6, 2020 + k);
    for (let k = 0; k < 17; k++) s.tree([3217 + k * 3.8, 4248.6 - k * 0.07], 2.3, "pine", 2040 + k);
    for (const [x, y] of [[3302, 4186], [3302.5, 4194]]) car(x, y, [0.1, 1], 2030 + y);
  },
};
