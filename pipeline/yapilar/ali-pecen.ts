// Ali Peçen Plaza on Kızılırmak Caddesi: a slim slab of eight glazed office floors, every floor line a dark projecting slab, with grey
// stone cores on its eastern back, on a two-storey podium of shops over the whole plot; on the podium's roof a lawn and two timber
// summerhouses towards the avenue, raised green beds behind; the Migros under orange walls at its northern end. Plan off the satellite
// picture of 2026; looks from drone photographs of the finished building and Street View of September 2024.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

/** Read off the satellite picture enlarged to 14.7 pixels to the metre. */
const { at, plot } = plan(-14.9, 2138.67, 14.686);
const GLASS = 0x8db4ca, SLAB = 0x5d5955, STONE = 0xa29d95, WHITE = 0xecebe6, BEIGE = 0xc9b9a0, DECK = 0xd9d2c3, TIMBER = 0x9a6a42, ORANGE = 0xd66a2c;
/** The podium, as OpenStreetMap has it, and the slab. */
const PODIUM: P[] = ccw([[14.7, 2049], [65.5, 2077.1], [34.9, 2132.3], [-4.3, 2110.3]]);
const TOWER = plot(300, 370, 535, 248, 945, 985, 725, 1115);
const CORES: [P[], number][] = [[plot(470, 345, 590, 290, 700, 470, 570, 535), 2.6], [plot(645, 560, 775, 500, 890, 700, 760, 772), -0.6], [plot(736, 828, 872, 762, 950, 905, 816, 975), 2]];
const BEDS_UP = [plot(652, 200, 720, 165, 778, 240, 700, 275), plot(728, 338, 818, 298, 952, 545, 865, 590), plot(900, 638, 988, 598, 1078, 762, 992, 808), plot(1012, 862, 1098, 815, 1150, 898, 1052, 945)];
const LAWN = plot(392, 700, 440, 680, 582, 930, 520, 965);
const zone = ccw([[3, 2029], [10, 2027.5], [77, 2069], [78, 2073], [43, 2142], [39, 2143.5], [-19, 2109.5], [-2, 2052]]);

export const aliPecen: Resort = {
  name: "Ali Pecen Plaza", zone,
  lots: [{ l: [[-3.4, 2064], [-13.6, 2097]], full: 0.8 }, { l: [[24, 2043.5], [56, 2062.5]], full: 0.55 }],
  edges: [{ l: [[72, 2075], [42.5, 2132]], kind: "wall", h: 1.1, c: WHITE }, { l: [[72, 2075], [42.5, 2132]], kind: "fence", h: 2, c: 0x5b6167 }],
  lamps: [[[-6, 2050], [-20, 2106]]],
  tree: (x, y, r, k) => (inside(offset(PODIUM, 1), x, y) || Math.hypot(x - 34, y - 2050) < 10 || (x > 55 && y > 2072) ? null : r < 1.6 ? "bush" : k < 0.2 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PAVERS);
    // the ramp to the cellars along 1054 Sokak, pale stone before the entrance to the south
    paint(ccw([[68, 2077], [74, 2080.5], [46, 2134], [40, 2130.5]]), C.TARMAC); paint(ccw([[14, 2047], [65, 2076], [70, 2068], [19, 2038]]), C.PLAZA);
    way([[2, 2052], [-13, 2107]], 2.2, C.SIDEWALK); way([[24, 2042], [46, 2054.5]], 1.4, C.LAWN);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, bush, turn, car } = s, g = (heightAt(14.7, 2050) + heightAt(0, 2108) + heightAt(60, 2078) + heightAt(34, 2128)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const P0 = g + 8.2;

    // ---- the podium: shop windows between piers below a canopy, a second storey over it, a grey fascia round the terrace
    prism(PODIUM, g - 1.2, P0, plain(BEIGE, DECK, { bright: true }));
    for (const e of seen(PODIUM, 6)) {
      const n = Math.round(e.l / 4.4), bw = e.l / n, west = e.d[1] < -0.5;
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) * bw, orange = west && k < 4;
        box(...e.q(t, 0.12), e.d, bw - 0.7, 0.12, g + 0.1, g + 3.6, plain(0x2e3b45, 0x2e3b45, { neon: hash(k, 3601) < 0.7 ? 0xffd9a0 : undefined }));
        box(...e.q(k * bw + 0.3, 0.3), e.d, 0.6, 0.6, g - 1, P0 - 0.7, plain(orange ? ORANGE : STONE));
        if (orange) box(...e.q(t, 0.2), e.d, bw - 0.5, 0.14, g + 4.4, g + 7.3, plain(ORANGE));
        else box(...e.q(t, 0.16), e.d, bw - 1.2, 0.12, g + 4.8, g + 7, plain(hash(k, 3602) < 0.5 ? 0x46606f : 0x8a6a4c));
      }
      box(...e.q(e.l / 2, 0.9), e.d, e.l + 1.2, 1.8, g + 3.8, g + 4.25, plain(0x6d6a66, 0x9b968e));
      box(...e.q(e.l / 2, 0.35), e.d, e.l + 0.6, 0.7, P0 - 0.7, P0 + 0.4, plain(0xa9a7a2, 0xd9d7d0));
    }
    // the entrance on the south: a wall of pale stone with the name, a tall dark door
    { const e = face(PODIUM.find(p => p[0] === 14.7)!, PODIUM.find(p => p[0] === 65.5)!);
      box(...e.q(e.l * 0.33, 2.4), e.d, 17, 0.5, g - 0.4, g + 3.4, plain(0xd8cdb8, 0xe6ddca, { bright: true, sign: { text: "ALI PECEN PLAZA", colours: [0xb8242c], cell: 0.26, rise: 0.4, left: 0.9, up: 0.8 } }));
      box(...e.q(e.l * 0.62, 0.75), e.d, 4.4, 0.2, g, g + 6.6, plain(0x232c33, 0x232c33, { neon: 0xffd9a0 })); box(...e.q(e.l * 0.62, 1.4), e.d, 7, 2.6, g + 6.8, g + 7.3, plain(SLAB, 0x6d6a66)); }

    // ---- the terrace: dry planting along the avenue, the lawn, two summerhouses of timber; raised beds on the eastern side
    prism(LAWN, P0, P0 + 0.14, plain(0x6fa542));
    { const e = face(PODIUM.find(p => p[0] === -4.3)!, PODIUM.find(p => p[0] === 14.7)!); for (let t = 3; t < e.l - 2; t += 1.9) bush(...e.q(t, -1.6), 0.55 + hash(Math.round(t), 3603) * 0.3, Math.round(t * 17), P0); box(...e.q(e.l / 2, -0.4), e.d, e.l, 0.3, P0, P0 + 1.3, plain(0xbfd4dc, 0xd9e6ea, { airy: true })); }
    for (const q of [at(262, 500), at(530, 1075)]) {
      for (let k = 0; k < 6; k++) { const a = k * 1.047, f: P = [q[0] + Math.cos(a) * 2.2, q[1] + Math.sin(a) * 2.2]; rod(f, P0, f, P0 + 2.4, 0.13, TIMBER); rod(f, P0 + 2.4, q, P0 + 4.8, 0.13, TIMBER); rod(f, P0 + 2.4, [q[0] + Math.cos(a + 1.047) * 2.2, q[1] + Math.sin(a + 1.047) * 2.2], P0 + 2.4, 0.1, TIMBER); }
      turn(...q, [[P0, 0.8], [P0 + 0.7, 0.8]], 0xc9b08a);
    }
    for (const p of BEDS_UP) { prism(p, P0, P0 + 0.7, plain(WHITE, WHITE)); prism(offset(p, -0.45), P0 + 0.7, P0 + 0.82, plain(0x46603c, 0x55763f)); }

    // ---- the slab: blue mirror glass, a dark slab proud of the wall at every floor
    const FLOOR = 3.55, T = P0 + 8 * FLOOR;
    prism(TOWER, P0, T, plain(GLASS, 0xbdb9b0, { bright: true }));
    for (const [i, e] of seen(TOWER, 6).entries()) {
      const n = Math.round(e.l / 1.75), bw = e.l / n, west = e.d[1] < -0.5;   // the western face takes no sun: paler panes, to read as the mirror it is
      for (let f = 0; f < 8; f++) for (let k = 0; k < n; k++) { const h = hash(i, k * 31 + f, 3606), z = P0 + f * FLOOR; if (west || h < 0.45 || h > 0.9) box(...e.q((k + 0.5) * bw, 0.06), e.d, bw - 0.1, 0.08, z + 0.45, z + FLOOR, plain(west ? (h > 0.85 ? 0xffffff : h < 0.3 ? 0xa9cfe6 : 0xcde9f8) : h > 0.9 ? 0xe2f1f8 : h < 0.2 ? 0x6b92ab : 0xaacbdc, GLASS, { neon: hash(f, k, 3607) < 0.18 ? 0xffe0a8 : undefined, bright: true })); }
      for (let k = 0; k <= n; k++) box(...e.q(Math.min(e.l - 0.08, k * bw), 0.14), e.d, 0.16, 0.12, P0, T, plain(0x5d7889, 0x5d7889, { airy: true }));
    }
    for (let f = 0; f <= 8; f++) { const z = P0 + f * FLOOR; prism(offset(TOWER, 0.35), z - 0.12, z + 0.38, plain(SLAB, f === 8 ? 0xbdb9b0 : 0x77736d, { airy: true })); }
    prism(offset(TOWER, -0.9), T + 0.38, T + 0.45, plain(0xc9c5bc));
    // ---- the cores on the back: grey stone, a white bay of rooms between them
    for (const [i, [p, up]] of CORES.entries()) {
      const wc = i === 1 ? WHITE : STONE; prism(p, P0, T + up, plain(wc, i === 1 ? 0xd9d6ce : 0x9c978f, { bright: true }));
      for (const e of seen(p, 3)) for (let f = 0; f < 8; f++) box(...e.q(e.l * (i === 1 ? 0.5 : 0.7), 0.1), e.d, i === 1 ? e.l - 2 : 1, 0.1, P0 + f * FLOOR + 1, P0 + f * FLOOR + 2.7, plain(0x3b4b58, 0x3b4b58, { neon: hash(i, f, 3608) < 0.25 ? 0xffd48a : undefined }));
    }
    for (let k = 0; k < 16; k++) { const q = at(400 + hash(k, 3609) * 500, 360 + hash(k, 3610) * 680); if (inside(offset(TOWER, -1.2), ...q)) box(...q, [0.5, -0.87], 1.6, 1.1, T + 0.4, T + 1.3, plain(0xb9bec1, k % 2 ? 0xdfe2e2 : 0x9da6aa)); }

    // ---- the Migros sign on its pole, the booth at the ramp, olive trees in their tubs before the door
    { const q: P = [-13, 2107], z = heightAt(...q); turn(...q, [[z, 0.25], [z + 7, 0.2]], 0xd9dcdb); s.board(...q, z + 7, "MIGROS", 2, 0xffffff, ORANGE); }
    { const q = at(870, 110), z = heightAt(...q); box(...q, [0.5, -0.87], 3.4, 2.4, z - 0.4, z + 2.8, { wall: Wall.GLASS, wc: 0x9fb0b8, rc: WHITE, floor: 3 }); box(...q, [0.5, -0.87], 4.2, 3.2, z + 2.8, z + 3.1, plain(WHITE)); }
    for (const [x, y] of [[18, 2046.5], [22.5, 2049], [50, 2064], [56, 2067.5]]) { const z = heightAt(x, y); turn(x, y, [[z, 0.9], [z + 0.6, 1.1]], 0xb9b4aa); s.tree([x, y], 1.5, "leaf", x * 3, 2.8); }
    for (let k = 0; k < 4; k++) car(56 - k * 6.4, 2107 + k * 11.4, [0.496, -0.868], 3620 + k);
  },
};
