// The empty field between the Delphin hotels, inland: a young plantation on dry ground, lorry tracks and dug earth, and by Lara Caddesi a red-paved
// yard with long pale sheds round three sides of it. Read off satellite images of 2026.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { C, Roof } from "../shapes.ts";
import { curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

/** The red yard, and its three sheds as their two long ends. */
const YARD: P[] = ccw([[14684, 4868], [14706, 4880], [14740, 4834], [14733, 4827], [14720, 4820]]);
const SHEDS: [P, P, number][] = [[[14683.8, 4864.5], [14716.5, 4820.5], 6], [[14687.5, 4868.6], [14705.6, 4879], 7], [[14706.8, 4874.6], [14723.5, 4850.5], 6.4]];
/** Where the saplings stand in rows. */
const YOUNG: P[] = ccw([[14617, 4828], [14678, 4830], [14700, 4815], [14712, 4796], [14718, 4772], [14704, 4750], [14686, 4752], [14668, 4762], [14656, 4748], [14660, 4730], [14672, 4720], [14668, 4700], [14652, 4712], [14632, 4742], [14617, 4778]]);
/** Scraped ground, and the heap of red earth dug out on it. */
const BARE: P[] = curve([[14712, 4706], [14736, 4712], [14752, 4730], [14770, 4722], [14772, 4738], [14752, 4750], [14748, 4772], [14734, 4792], [14728, 4772], [14718, 4757], [14702, 4746], [14696, 4730], [14700, 4710]], 4);
const DUG: P[] = curve([[14700, 4712], [14718, 4712], [14731, 4722], [14730, 4736], [14719, 4734], [14708, 4727], [14696, 4722]], 4);
const GROVE: P[] = curve([[14760, 4724], [14779, 4722], [14787, 4752], [14776, 4772], [14765, 4790], [14756, 4772], [14755, 4748]], 4);

export const lot: Resort = {
  name: "lot", zone: ZONES.lot,
  edges: [
    { l: [[14683, 4679], [14731, 4710]], kind: "wall", h: 2, c: 0x8d8a84 }, { l: [[14614, 4838], [14612, 4782], [14682, 4679]], kind: "fence", h: 1.6, c: 0x7a7a72 },
    { l: [[14682, 4866], [14704, 4883]], kind: "wall", h: 1.8, c: 0x9a4a40 }, { l: [[14616, 4846], [14650, 4853], [14680, 4868]], kind: "fence", h: 1.4 },
  ],
  tree: (x, y, r, k) => (inside(YOUNG, x, y) || inside(BARE, x, y) ? null : k < 0.55 ? "leaf" : "pine"),

  ground({ paint, way }) {
    paint(ZONES.lot, C.MAQUIS);
    paint(YOUNG, C.GROVE); paint(GROVE, C.WOODS); paint(BARE, C.EARTH); paint(DUG, C.SOIL);
    // the tracks: down from the yard, round the dug ground, the winding one across the field, the road along the hotel's wall
    way([[14722, 4822], [14730, 4808], [14733, 4792], [14731, 4772], [14739, 4752]], 3.6, C.LOOSE);
    way([[14802, 4728], [14787, 4713], [14776, 4713], [14757, 4737], [14747, 4748], [14735, 4751], [14718, 4744], [14709, 4738], [14698, 4740], [14684, 4754], [14676, 4758], [14668, 4754], [14662, 4745], [14661, 4735], [14667, 4725], [14673, 4713], [14667, 4702]], 3, C.LOOSE);
    way([[14668, 4684], [14684, 4686], [14692, 4698], [14708, 4706], [14724, 4706], [14733, 4713], [14742, 4724]], 5, C.LOOSE);
    way([[14616, 4829], [14615, 4785], [14620, 4773], [14660, 4715], [14668, 4700]], 3, C.LOOSE);
    for (let k = 0; k < 6; k++) way([[14699 + k * 0.6, 4716 + k * 2.6], [14718 + k * 0.4, 4722 + k * 2.6]], 0.5, C.SOIL);
    paint(YARD, C.TERRACE);
    way([[14706, 4884], [14709, 4880], [14742, 4834], [14790, 4772]], 5, C.TARMAC);
    way([[14683, 4873], [14695, 4886]], 4, C.CONCRETE);
  },

  shapes(s) {
    const { prism, box, rod, block, canopy, boulder, tree, coach, car, clear, on, plain, heightAt } = s;
    // ---- the sheds round the yard: low pale roofs, their backs walled
    for (const [a, b, w] of SHEDS) {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = heightAt(...m);
      prism(rect(m, u, l, w), g + 3, g + 3.45, { roof: Roof.METAL, wc: 0xd9d4ca, rc: 0xede9df });
      for (let t = 0; t <= l; t += l / Math.round(l / 5)) for (const e of [-w / 2 + 0.3, w / 2 - 0.3]) { const q: P = [a[0] + u[0] * t - u[1] * e, a[1] + u[1] * t + u[0] * e]; rod(q, heightAt(...q) - 0.2, q, g + 3, 0.11, 0x8d8880); }
    }
    car(14728, 4838, [0.59, -0.8], 7601); coach(14697, 4858, [0.59, -0.8], 6.4, 0xf4f4f0);
    // ---- the hut with its store by the wall, a white tent on the bare ground
    block(rect([14699, 4695.5], [0.84, 0.54], 14, 10), 3.2, 0xd9d2c4, 0x9c9a92); block(rect([14697, 4688.5], [0.84, 0.54], 6, 5), 2.6, 0xcfc8b8, 0x7a8a78);
    canopy(rect([14746, 4761.5], [0.9, 0.43], 6, 5), 2.4, 0xf8f6f0, { roof: Roof.TENT, slope: 0.45 });
    // ---- the plantation: saplings in rows, some lost
    const u: P = [0.85, 0.53];
    for (let i = -18; i <= 30; i++) for (let j = -26; j <= 26; j++) {
      const a = i * 5 + (hash(i, j, 7610) - 0.5) * 1.6, b = j * 4.6 + (hash(i, j, 7611) - 0.5) * 1.4, q: P = [14665 + u[0] * a - u[1] * b, 4770 + u[1] * a + u[0] * b];
      if (inside(YOUNG, ...q) && hash(i, j, 7612) < 0.82 && on(q) && clear(...q, 1)) tree(q, 0.7 + hash(i, j, 7613) * 0.9, hash(i, j, 7614) < 0.5 ? "pine" : hash(i, j, 7615) < 0.5 ? "leaf" : "bush", 7620 + i * 60 + j);
    }
    // ---- heaps of the dug earth, stones, rubbish
    for (let k = 0; k < 7; k++) { const q: P = [14720 + hash(k, 7630) * 10, 4718 + hash(k, 7631) * 14], g = heightAt(...q), r = 2 + hash(k, 7632) * 2.4; if (on(q)) s.turn(...q, [[g - 0.2, r], [g + r * 0.3, r * 0.55], [g + r * 0.48, 0.2]], k % 2 ? 0x8a5c48 : 0x9c6e54); }
    for (let k = 0; k < 24; k++) boulder(14620 + hash(k, 7633) * 8 + k * 2, 4778 - k * 4 + hash(k, 7634) * 4, 0.4 + hash(k, 7635) * 0.7, 7640 + k, [0xd9d4ca, 0xbcb4a4]);
    for (let k = 0; k < 40; k++) { const q: P = [14700 + hash(k, 7650) * 60, 4700 + hash(k, 7651) * 90], g = heightAt(...q); if (inside(BARE, ...q) && on(q)) box(...q, [Math.cos(k), Math.sin(k)], 0.5 + hash(k, 7652), 0.5, g, g + 0.25 + hash(k, 7653) * 0.3, plain(hash(k, 7654) < 0.4 ? 0xe9e6de : 0xb0a48c)); }
  },
};
