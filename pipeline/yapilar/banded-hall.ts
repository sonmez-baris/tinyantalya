// The large old hall north of Yunus Emre Sokak, behind the Mall of Antalya: seven low gables of fibre-cement sheet side by side, the
// western slope of each weathered darker, so that the roof is banded; pale walls with lorry doors, a bare concrete yard with hedges
// along both long sides. Drawn from Google's satellite picture of 2026; no street passes near enough to show its walls.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const RENDER = 0xd3ccbd, WORN = 0xbab3a6, CLEAN = 0xbdb6a7, DOOR = 0x6d7a84;
/** The hall's axes: s metres along it from its western corner, t metres north-north-east. */
const U: P = [0.906, -0.4235], N: P = [0.4267, 0.9044], F = (s: number, t: number): P => [4203.3 + U[0] * s + N[0] * t, 7402.5 + U[1] * s + N[1] * t];
const LONG = 106, WIDE = 50.8, BAYS = 7;
const zone = ccw([[4188, 7404], [4200.5, 7396.6], [4296.5, 7351.4], [4306, 7352.4], [4326, 7404], [4230, 7450], [4220, 7456], [4190, 7462]]);

export const bandedHall: Resort = {
  name: "Yunus Emre Sokak hali", zone,
  edges: [{ l: [F(-2, -4.6), F(68, -4.6)], kind: "hedge", h: 2.6, w: 2.2 }, { l: [F(14, 55), F(98, 54.6)], kind: "hedge", h: 2.2, w: 1.8 }],
  lamps: [[F(-8, 4), F(-8, 46)], [F(8, -3), F(104, -3)]],
  tree: () => null,

  ground({ paint }) {
    paint(zone, C.CONCRETE);
    paint(ccw([F(-12, 0), F(0, 0), F(0, WIDE), F(-12, WIDE)]), C.YARD);
  },

  shapes(s) {
    const { box, prism, heightAt, palm, car } = s, g = heightAt(...F(LONG / 2, WIDE / 2)), bay = LONG / BAYS;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    // each bay is a shallow gable: two sloping sheets that meet at its ridge
    for (let k = 0; k < BAYS; k++) for (const east of [0, 1]) {
      const s0 = (k + east / 2) * bay, rise = (1.7 / (bay / 2)) * (east ? -1 : 1), foot = F((k + east) * bay, 0);
      prism(ccw([F(s0, 0), F(s0 + bay / 2, 0), F(s0 + bay / 2, WIDE), F(s0, WIDE)]), g - 1, g + 8.7, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: RENDER, rc: east ? CLEAN : WORN, plane: [rise * U[0], rise * U[1], g + 7 - rise * (U[0] * foot[0] + U[1] * foot[1])] });
    }
    // a few pale sheets let in for light, one vent hood
    for (let k = 0; k < 40; k++) { const a = (Math.floor(hash(k, 9401) * BAYS * 2) + 0.5) * (bay / 2), t = 4 + hash(k, 9402) * (WIDE - 8), z = 7 + 1.7 * (1 - Math.abs((a % bay) - bay / 2) / (bay / 2)); box(...F(a, t), U, 2.6, 1.1, g + z, g + z + 0.25, plain(0xd9d5ca)); }
    box(...F(86, 38), N, 6, 1.6, g + 8, g + 9.6, plain(0x8d8a84, 0xb9b5ac));
    // ---- the long wall to the south: piers, lorry doors, a row of small windows high up
    const face = (a: number, l: number, z0: number, z1: number, wc: number, proud = 0.2, o: Partial<Prism> = {}) => box(...F(a + l / 2, -proud / 2), U, l, proud, g + z0, g + z1, plain(wc, wc, { bright: true, ...o }));
    for (let k = 0; k <= BAYS * 2; k++) face(Math.min(LONG - 0.6, k * (bay / 2)), 0.6, -0.5, 6.8, 0xbab3a4, 0.45);
    for (let k = 0; k < BAYS * 2; k++) face(k * (bay / 2) + 2, bay / 2 - 4, 4.6, 5.8, 0x56646c, 0.25, hash(k, 9403) < 0.2 ? { neon: 0xffd48a } : {});
    for (const k of [1, 4, 8, 11]) face(k * (bay / 2) + 1.6, 4.4, -0.5, 4, DOOR, 0.35);
    face(0, LONG, 6.8, 7.1, 0x8d877b, 0.5);
    // ---- in the yard: pallets and a lorry or two, a palm by the western gate
    for (let k = 0; k < 7; k++) box(...F(-7 + hash(k, 9404) * 3, 8 + k * 2.4), U, 1.6, 1.2, g, g + 0.6 + hash(k, 9405), plain(0x9a7a56, 0xb8976a));
    s.coach(...F(-6, 34), N, 9, 0xf4f4f2); car(...F(36, 54), U, 9406); palm(F(-9, 2), 8, 9407, 2.4);
  },
};
