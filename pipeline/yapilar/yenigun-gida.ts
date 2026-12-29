// The Yenigun Gida factory on Yunus Emre Sokak, south of the banded hall: a broad two-storey block under a patched grey flat roof
// with two glazed hatches, a joint across its middle and plant along its edges, a long sheet canopy on the street side and low sheds
// at its eastern end. Drawn from Google's satellite picture of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const ROOF = 0x9d988e, WALL = 0xd6d0c2, METAL = 0xc2c3c0, DARK = 0x55585c, SHEET = 0xd6d2c8, RUSTY = 0xb89c7e, DOOR = 0x5f6b73;
/** The block's axes: s metres along it from its north-western corner, t metres towards the street. */
const U: P = [0.89, -0.456], V: P = [-0.456, -0.89], F = (s: number, t: number): P => [4216.4 + U[0] * s + V[0] * t, 7380.1 + U[1] * s + V[1] * t];
const at = (s0: number, t0: number, s1: number, t1: number) => ccw([F(s0, t0), F(s1, t0), F(s1, t1), F(s0, t1)]);
// the northern edge is the southern edge of the banded hall's yard, point for point; the street stays outside
const zone = ccw([[4188, 7404], [4200.5, 7396.6], [4296.5, 7351.4], [4306, 7352.4], [4301, 7340], [4288, 7312], [4275, 7303.5], [4250.2, 7314.4], [4189.7, 7345.4]]);

export const yenigunGida: Resort = {
  name: "Yenigun Gida Altinova Fabrika", zone,
  edges: [{ l: [[4202, 7393], [4292, 7350.8]], kind: "hedge", h: 2.4, w: 2.2 }, { l: [[4263, 7308.5], [4275, 7304.5], [4288, 7313], [4300, 7340]], kind: "fence", h: 1.4 }],
  tree: (x, y, r) => (y > 7330 && x < 4275 ? null : r < 1.4 ? "bush" : "leaf"),

  ground({ paint }) {
    paint(zone, C.CONCRETE);
  },

  shapes(s) {
    const { box, prism, rod, turn, heightAt, car, palm } = s, g = heightAt(...F(37, 16)), top = 7.4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    // ---- the block and its parapet; the south-eastern corner steps back
    const plan = ccw([F(0, 0), F(74.4, 0), F(74.4, 24), F(60, 32), F(0, 32)]);
    prism(plan, g - 1, g + top, plain(WALL, ROOF));
    for (let k = 0; k < plan.length; k++) rod(plan[k], g + top + 0.25, plan[(k + 1) % plan.length], g + top + 0.25, 0.28, 0xc9c4b8);
    // patches of newer and older felt, the joint across the middle, pipes strayed over the eastern half
    for (let k = 0; k < 34; k++) { const a = 3 + hash(k, 9600) * 66, t = 3 + hash(k, 9601) * 25; box(...F(a, t), U, 2 + hash(k, 9602) * 5, 1.2 + hash(k, 9603) * 3, g + top, g + top + 0.06 + k * 0.002, plain(k % 3 ? 0xaca69a : 0x8e8a82, k % 3 ? 0xaca69a : 0x8e8a82)); }
    rod(F(37.4, 0), g + top + 0.3, F(37.6, 32), g + top + 0.3, 0.2, DARK);
    for (const [a, b] of [[F(70, 6), F(56, 14)], [F(56, 14), F(44, 13)], [F(44, 13), F(40, 22)], [F(62, 12), F(54, 24)], [F(54, 24), F(40, 26)]] as [P, P][]) rod(a, g + top + 0.3, b, g + top + 0.3, 0.09, DARK);
    // ---- the two glazed hatches, small vents, the plant at the north-western corner, the room on the roof
    for (const [a, t] of [[12.5, 11.3], [62, 11]]) { box(...F(a, t), U, 6.4, 5, g + top, g + top + 0.7, plain(0x7d8288)); box(...F(a, t), U, 6, 4.6, g + top + 0.7, g + top + 2, { wall: Wall.PLAIN, roof: Roof.PYRAMID, slope: 0.6, wc: 0xaebcc4, rc: 0xb9c6cd }); }
    for (const [a, t, l] of [[23.8, 3.2, 1.6], [30.8, 2.7, 3], [42.3, 5.5, 1.4], [20, 30, 2.4], [66, 20, 1.2]]) box(...F(a, t), U, l, 1.6, g + top, g + top + 1.1, plain(DARK, 0x6e7072));
    for (let k = 0; k < 6; k++) box(...F(2 + (k % 3) * 2.2, 2.6 + (k > 2 ? 2.4 : 0)), U, 1.7, 1.8, g + top, g + top + 1.2, plain(METAL, 0xdcdddb));
    box(...F(61, 27.5), U, 8, 5.6, g + top, g + top + 2.6, plain(0xbdb7a9, 0xa29d93));
    // ---- the narrow roofs along the north wall and the western one, under its row of small units
    for (const [a, b] of [[10, 30], [34, 40], [46, 66]]) prism(at(a, -3.6, b, -0.6), g - 0.5, g + 4, plain(0xb3b0a8, 0xa9abaa, { roof: Roof.METAL }));
    prism(at(-8.5, 1, -4.5, 31), g - 0.5, g + 4.4, plain(0xc7c2b6, 0xb6b4ac));
    for (let t = 3; t < 30; t += 2.6) box(...F(-6.5, t), U, 1.4, 1.5, g + 4.4, g + 5.2, plain(METAL, 0xdcdddb));
    // ---- the canopy of roof sheets along the street, some gone rusty, posts under its edge; doors and windows in the wall behind
    for (let k = 0, a = -7.5; a < 57; k++, a += 3.6) {
      const c = a > -4 && a < 11 ? RUSTY : [SHEET, 0xe4e1d9, 0xc9c6bd][k % 3], deep = a > 36 ? 40.8 : 39.6;
      prism(at(a, 31.8, a + 3.6, deep), g + 3.7, g + 4, plain(DARK, c, { roof: Roof.METAL, airy: true }));
      rod(F(a, deep - 0.3), g, F(a, deep - 0.3), g + 3.7, 0.1, DARK);
    }
    for (let a = 4; a < 56; a += 7) box(...F(a, 32.1), U, 3.2, 0.3, g - 0.3, g + 3, plain(DOOR, DOOR, { bright: true }));
    for (let a = 3; a < 58; a += 4.4) box(...F(a, 32.1), U, 2, 0.2, g + 5, g + 6.2, plain(0x56646c, 0x56646c, { bright: true, ...(hash(a, 9604) < 0.25 ? { neon: 0xffd48a } : {}) }));
    for (let a = 4; a < 70; a += 5) box(...F(a, -0.1), U, 2.2, 0.2, g + 4.8, g + 6.2, plain(0x56646c, 0x56646c, { bright: true }));
    // ---- the eastern end: a ridged white canopy, a darker shed beyond it, a lean roof at the north corner
    for (let k = 0; k < 4; k++) prism(at(76 + k * 0.1, 2 + k * 6, 82, 7.8 + k * 6), g - 0.5, g + 3.6 + (k % 2) * 0.3, plain(0xcfcabd, k % 2 ? SHEET : 0xbfbab0, { roof: Roof.METAL }));
    prism(at(83, 1, 89, 16), g - 0.5, g + 3.2, plain(0x9a968e, 0x84827c, { roof: Roof.METAL }));
    prism(ccw([F(70, -4), F(77, -1), F(74.6, 3), F(70, 0)]), g + 3.4, g + 3.7, plain(DARK, 0xe8e6df, { airy: true }));
    // ---- the yard: the neighbouring white shed to the west, drums, cars, a palm
    prism(ccw([[4190.5, 7370], [4196, 7372], [4200, 7358], [4194.5, 7356]]), g - 0.5, g + 3.2, plain(WALL, 0xe4e4df, { roof: Roof.METAL }));
    for (let k = 0; k < 5; k++) turn(...F(64 + k * 1.3, 37), [[g, 0.55], [g + 1.2, 0.55]], k % 2 ? 0x2f6fae : 0x8d979c);
    for (const [a, t] of [[70, 36], [78, 33], [84, 26]]) car(...F(a, t), V, 9610 + a);
    palm(F(-9, 36), 7.5, 9620, 2.2);
  },
};
