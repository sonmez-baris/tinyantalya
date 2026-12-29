// The yard of the car wash south-west of the Deepo: a paved park with planted strips between its rows, a gabled white shed and a long
// low one along the south, wash bays with their ramps and hoses by the eastern wall, little kiosks on the way in. The long building
// that OpenStreetMap has on the wall is not there. Drawn from satellite pictures of 2026; no street passes near enough to show walls.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const WHITE = 0xecebe6, WALL = 0xd5d2c9, STEEL = 0x44484e, BLUE = 0x2f6fae;
/** The direction the parking rows run. */
const ROW: P = [0.917, -0.398];
const zone = ccw([[3935, 7145.3], [3998.1, 7112], [4009.26, 7134.7], [4015.6, 7132.4], [4014.6, 7115.6], [3995.6, 7087], [3990.4, 7068], [3976, 7064], [3943, 7080], [3935, 7100]]);

export const otoYikama: Resort = {
  name: "Deepo VIP Oto Yikama", zone,
  // bays on either side of the two planted strips that lie south of the mall's own park
  lots: [
    { l: [[3952, 7127], [3986, 7112.4]], full: 0.12 }, { l: [[3954.4, 7132.6], [3988.4, 7118]], full: 0.1 },
    { l: [[3948, 7109], [3976, 7096.8]], full: 0.14 },
  ],
  edges: [{ l: [[4012.4, 7115], [3995, 7088.4], [3991, 7072]], kind: "wall", h: 1.5, c: 0xb9b2a4 }, { l: [[3976.5, 7065], [3944, 7081]], kind: "fence", h: 1.5 }],
  lamps: [[[3938, 7140], [3992, 7112]]],
  tree: () => null,

  ground({ paint, way }) {
    paint(zone, C.PARKING);
    for (const [a, b] of [[[3953.5, 7129.8], [3989, 7115.2]], [[3946, 7114.6], [3977, 7100.8]]] as [P, P][]) way([a, b], 1.2, C.LAWN);
    // the wet floor of the wash bays
    paint(ccw([[3980, 7093], [3991, 7089], [3999, 7106], [3987, 7111]]), C.CONCRETE);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, car, bush, parasol } = s, g = heightAt(3975, 7095);
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    // ---- the gabled shed: two white sheets up to a ridge along it, open doors to the park
    { const a: P = [3977.9, 7077.6], b: P = [3985.5, 7072.3], c: P = [3992, 7086.8], d: P = [3983.4, 7091], mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], r0 = mid(a, b), r1 = mid(d, c);
      for (const [pts, eave, run] of [[[a, r0, r1, d], a, unit(a, b)], [[r0, b, c, r1], b, unit(b, a)]] as [P[], P, P][]) { const k = 1.7 / (Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); prism(ccw(pts), g - 1, g + 6.2, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WALL, rc: WHITE, plane: [run[0] * k, run[1] * k, g + 4.5 - k * (run[0] * eave[0] + run[1] * eave[1])] }); }
      const e = unit(a, b), m = mid(a, b); box(m[0] + e[1] * 0.2, m[1] - e[0] * 0.2, e, 6, 0.3, g - 0.3, g + 3.4, plain(0x3a4048)); }
    // ---- the long low shed to the west of it, its roller doors
    prism(ccw([[3945, 7097.4], [3974.6, 7083.6], [3971.6, 7077], [3943.4, 7090.4]]), g - 1, g + 3.6, { wall: Wall.PLAIN, wc: WALL, rc: 0xdfe0dc, roof: Roof.METAL, bright: true });
    { const a: P = [3943.4, 7090.4], e = unit(a, [3971.6, 7077]); for (let d = 2.5; d < 30; d += 5.6) box(a[0] + e[0] * d + e[1] * 0.15, a[1] + e[1] * d - e[0] * 0.15, e, 3.6, 0.3, g - 0.3, g + 2.7, plain(d < 10 ? BLUE : 0x6d7680, 0x8d979c, { bright: true })); }

    // ---- the wash: two ramps with a car on each, posts for the hoses, drums of soap
    for (const [k, [x, y]] of ([[3990, 7095.4], [3994.4, 7103.6]] as P[]).entries()) {
      for (const e of [-0.85, 0.85]) box(x - ROW[1] * e, y + ROW[0] * e, ROW, 5.4, 0.6, g + 0.2, g + 0.55, plain(STEEL, 0x8a5a48));
      car(x, y, ROW, 9500 + k, k ? 0x2f3338 : 0xf4f4f2);
    }
    for (const [x, y] of [[3986.8, 7099.6], [3993.4, 7109.4]]) { rod([x, y], g, [x, y], g + 3.4, 0.14, STEEL); rod([x, y], g + 3.4, [x + 2, y - 1], g + 3.2, 0.09, STEEL); rod([x + 2, y - 1], g + 3.2, [x + 2, y - 1], g + 1.4, 0.06, BLUE); }
    for (const [x, y] of [[3984, 7095.6], [3984.8, 7097.4], [3986, 7099]]) s.turn(x, y, [[g, 0.45], [g + 1.1, 0.45]], x > 3984.5 ? 0xc8372d : BLUE);

    // a lamp over the bays, the tall mast in the park with a car beside it
    s.lamp([3991.5, 7099], 4.4, false);
    rod([3968, 7101.5], g, [3968, 7101.5], g + 14, 0.16, 0xb9c1c5); box(3968, 7101.5, [1, 0], 1.6, 0.6, g + 13.8, g + 14.5, plain(0x8d979c, 0xf4f4f0, { neon: 0xfff2d0 })); car(3969.6, 7100.4, ROW, 9502, 0xf4f4f2);
    // ---- kiosks and shade on the way in, the big tree at the corner of the wall, shrubs on the strips
    for (const [x, y, l, w] of [[4005, 7121, 5, 3], [4008, 7126.6, 3.6, 3], [4011.6, 7130, 3, 4]]) box(x, y, [0.44, 0.9], l, w, g - 0.3, g + 2.7, plain(WALL, WHITE));
    parasol([4006, 7117.4], 0xe9e2d4, 1.8); parasol([4003.8, 7114], 0x3a6cab, 1.6);
    s.tree([3999, 7114.6], 4.4, "leaf", 9510); s.tree([3993.6, 7081], 2.6, "leaf", 9511);
    for (let k = 0; k < 7; k++) { bush(3956 + k * 5, 7128.8 - k * 2.17, 0.8, 9520 + k); if (k < 5) bush(3950 + k * 5.6, 7112.8 - k * 2.5, 0.8, 9540 + k); }
  },
};
