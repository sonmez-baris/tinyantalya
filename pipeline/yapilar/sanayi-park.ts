// Akdeniz Sanayi Sitesi's park north of the mosque, the open-air gallery of sculptures the craftsmen made of scrap metal
// (Atık Malzeme Heykel Müzesi, opened 2012): lawns behind a low wall with stone posts and green railings, red paths, a
// round sandy ground ringed with palms, the little curved gallery, a row of clipped figs along the avenue, and the pieces:
// the giant squid, the white giraffe and horses, the rusted man with his cloud of smoke, the iron eagle, the stone stack.
// Plan off satellite images of 2026; looks from street views of 2014 and 2024 and photographs of the sculptures.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { arc, curve, type Resort } from "../kundu/resort.ts";
import { C } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const RUST = 0x9a5a36, IRON = 0x3d4044, STEEL = 0x8d9296, WHITE = 0xf2efe8, STONE = 0xcdbb9a, GREEN = 0x2f5a44;
const zone = ccw([[-7341, 869.3], [-7328, 867], [-7306, 873], [-7280, 899], [-7276, 902], [-7272, 918], [-7322, 981], [-7326, 985], [-7385, 938]]);
const SAND = curve([[-7345.8, 930.5], [-7339, 938], [-7327.8, 939], [-7321, 933], [-7315, 922], [-7324, 911.5], [-7334.7, 911], [-7344.5, 916.5]]);
const GALLERY: P = [-7297.8, 916];
/** Where the pieces and the board stand: the trees keep off them. */
const SPOTS: P[] = [[-7306.5, 928], [-7312, 945], [-7302, 905], [-7309, 898.5], [-7315, 952], [-7289.5, 911], [-7320, 959], [-7296, 943], [-7288, 918], [-7308, 915], [-7321, 945], [-7300, 932], [-7281, 926]];

export const sanayiPark: Resort = {
  name: "Akdeniz Sanayi Parki", zone,
  decks: [{ p: zone, out: 4 }],
  lamps: [[[-7352, 910], [-7344, 918]], [[-7308, 889], [-7292, 900]], [[-7326, 942], [-7326, 966]], [[-7316, 932], [-7296, 940]], [[-7320, 916], [-7300, 906]], [[-7352, 894], [-7326, 877]], [[-7345, 930], [-7322, 940]], [[-7322, 910], [-7336, 908]]],
  // the figs along the avenue are dense and round; pines and broad trees elsewhere; nothing on the sand or over the pieces
  tree: (x, y, r, k) => (inside(SAND, x, y) || Math.hypot(x - GALLERY[0], y - GALLERY[1]) < 8 || SPOTS.some(([a, b]) => Math.hypot(x - a, y - b + 2) < 5.5) ? null : r < 1 ? "bush" : (x + 7272) * 0.8 + (y - 918) * 0.6 > -12 ? "leaf" : k < 0.25 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.LAWN);
    paint(SAND, C.SAND); ring(SAND, 1.4, C.BRICKS);
    for (const l of [[[-7311, 887], [-7300, 894], [-7289, 902]], [[-7356, 907], [-7345, 916]], [[-7327.8, 939], [-7327.5, 952], [-7331, 966]], [[-7319, 934], [-7306, 938], [-7296, 935], [-7290, 926], [-7282, 922]], [[-7354, 897], [-7346, 887], [-7339, 877], [-7324, 874], [-7311, 887]], [[-7320, 917], [-7306, 912], [-7298, 906], [-7289, 902]]] as P[][]) way(l, 2.6, C.BRICKS);
    paint(arc(GALLERY, 6.5, 0, 350, 24), C.PAVE); paint(arc([-7287, 901], 4.5, 0, 350, 18), C.PAVE);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, palm, bush, turn, add, person } = s;
    /** A plinth and the height of its top. */
    const plinth = (q: P, w: number, l = w, h = 0.5) => { const z = heightAt(...q); box(...q, [1, 0], w, l, z - 0.3, z + h, { wc: 0xd9d6ce, rc: 0xe9e7e0 }); return z + h; };
    /** A stretch of a piece: a thick rod between two points given from its foot (east, north, up), drawn a quarter over life to read among the trees. */
    const limb = (q: P, z: number, a: [number, number, number], b: [number, number, number], r0: number, r1: number, c: number) => add({ k: "limb", from: [q[0] + a[0] * 1.25, q[1] + a[1] * 1.25, z + a[2] * 1.25], to: [q[0] + b[0] * 1.25, q[1] + b[1] * 1.25, z + b[2] * 1.25], r0: r0 * 1.25, r1: r1 * 1.25, c, dark: true });
    // ---- the giant squid: a tall rusted mantle with two round eyes of steel, its arms crawling over the grass
    {
      const q: P = [-7306.5, 928], z = heightAt(...q);
      turn(...q, [[z + 1.6, 0.5], [z + 2.2, 1.1], [z + 3.4, 0.95], [z + 4.6, 0.7], [z + 5, 0.1]], RUST);
      turn(...q, [[z + 3.1, 1.02], [z + 3.4, 1.02]], STEEL);
      for (const e of [-0.45, 0.45]) turn(q[0] + e, q[1] - 0.95, [[z + 2.5, 0.2], [z + 2.75, 0.34], [z + 3, 0.2]], 0xdfe3e4);
      for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.2832 + 0.4, c = Math.cos(a), n = Math.sin(a); limb(q, z, [c * 0.5, n * 0.5, 1.8], [c * 2.2, n * 2.2, 1.9], 0.28, 0.22, RUST); limb(q, z, [c * 2.2, n * 2.2, 1.9], [c * 3.6 - n * 0.5, n * 3.6 + c * 0.5, 0.15], 0.22, 0.14, RUST); limb(q, z, [c * 3.6 - n * 0.5, n * 3.6 + c * 0.5, 0.15], [c * 4.4 - n * 1.3, n * 4.4 + c * 1.3, 0.5], 0.14, 0.07, RUST); }
    }
    // ---- the white giraffe
    {
      const q: P = [-7312, 945], z = heightAt(...q);
      for (const [x, y] of [[-0.9, -0.3], [-0.9, 0.3], [0.9, -0.3], [0.9, 0.3]]) limb(q, z, [x * 1.1, y, 0], [x, y, 2.4], 0.14, 0.2, WHITE);
      limb(q, z, [-1, 0, 2.6], [1, 0, 2.9], 0.55, 0.6, WHITE); limb(q, z, [1, 0, 3], [2.2, 0, 6], 0.32, 0.18, WHITE); limb(q, z, [2.2, 0, 6], [2.9, 0, 5.8], 0.24, 0.16, WHITE); limb(q, z, [-1, 0, 2.7], [-1.5, 0, 1.6], 0.08, 0.05, IRON);
    }
    // ---- horses of welded iron, one white, two dark
    for (const [x, y, c, way] of [[-7302, 905, WHITE, 1], [-7309, 898.5, IRON, -1], [-7315, 952, 0x5a4636, 1]]) {
      const q: P = [x, y], z = plinth(q, 2.6, 1.2, 0.3);
      for (const [a, b] of [[-0.8, -0.3], [-0.8, 0.3], [0.8, -0.3], [0.8, 0.3]]) limb(q, z, [a * way + (a > 0 ? 0.2 : 0) * way, b, 0], [a * way, b, 1.3], 0.1, 0.16, c);
      limb(q, z, [-0.85 * way, 0, 1.5], [0.85 * way, 0, 1.55], 0.48, 0.5, c); limb(q, z, [0.9 * way, 0, 1.7], [1.45 * way, 0, 2.6], 0.3, 0.18, c); limb(q, z, [1.45 * way, 0, 2.6], [2 * way, 0, 2.25], 0.22, 0.13, c); limb(q, z, [-0.9 * way, 0, 1.7], [-1.45 * way, 0, 0.8], 0.16, 0.05, c);
    }
    // ---- the rusted man of cut letters, smoke rising from his head
    {
      const q: P = [-7289.5, 911], z = plinth(q, 2, 2, 0.4);
      for (const e of [-0.28, 0.28]) limb(q, z, [e * 1.2, 0, 0], [e * 0.6, 0, 1.7], 0.14, 0.2, RUST);
      limb(q, z, [0, 0, 1.7], [0, 0, 3.2], 0.36, 0.42, RUST); for (const e of [-1, 1]) limb(q, z, [e * 0.4, 0, 3], [e * 0.8, 0, 1.8], 0.14, 0.08, RUST);
      turn(...q, [[z + 3.3, 0.14], [z + 3.55, 0.34], [z + 3.95, 0.24], [z + 4.05, 0.05]], RUST);
      for (const [a, h, r] of [[0.2, 4.5, 0.2], [0.55, 4.9, 0.32], [1, 5.1, 0.42], [1.5, 4.95, 0.3]]) turn(q[0] + a, q[1], [[z + h - r, r * 0.4], [z + h, r], [z + h + r, r * 0.4]], RUST);
    }
    // ---- the eagle with its wings spread, the long-necked bird, the stone stack by the gallery
    {
      const q: P = [-7320, 959], z = plinth(q, 1.4, 1.4, 1.4);
      limb(q, z, [0, 0, 0], [0, 0, 0.6], 0.1, 0.2, IRON); limb(q, z, [0, 0, 0.6], [0, 0, 1.5], 0.45, 0.3, IRON); turn(...q, [[z + 1.5, 0.22], [z + 1.75, 0.3], [z + 2, 0.12]], IRON);
      for (const e of [-1, 1]) for (const [h, l] of [[1.35, 2.6], [1.1, 2.2], [0.85, 1.7]]) limb(q, z, [e * 0.3, 0, h - 0.1], [e * l, 0, h + 0.7], 0.2, 0.09, IRON);
      const b: P = [-7296, 943], y = plinth(b, 1.6, 1.2, 0.3);
      for (const e of [-0.2, 0.2]) limb(b, y, [e, 0, 0], [e, 0, 1.1], 0.05, 0.05, IRON); limb(b, y, [-0.8, 0, 1.3], [0.5, 0, 1.5], 0.3, 0.42, STEEL); limb(b, y, [0.5, 0, 1.6], [1, 0, 2.7], 0.14, 0.09, STEEL); limb(b, y, [1, 0, 2.7], [1.7, 0, 2.55], 0.14, 0.03, STEEL);
      const m: P = [-7288, 918], h = heightAt(...m);
      turn(...m, [[h, 0.7], [h + 0.8, 1], [h + 1.3, 0.6], [h + 1.7, 1.2], [h + 2.4, 1.1], [h + 2.8, 0.4]], STONE);
    }
    // ---- the great rusted hook on the sand, gear wheels stood on the grass
    { const z = heightAt(-7333, 926), c: P = [-7333, 926]; let from: [number, number, number] = [c[0] + 3, c[1] - 2.5, z + 0.4]; for (const [dx, dy, h] of [[-0.5, -0.5, 0.6], [-2.6, 1, 1], [-2, 2.6, 1.8], [0, 2.4, 2.4], [0.6, 1.2, 2]]) { const to: [number, number, number] = [c[0] + dx, c[1] + dy, z + h]; add({ k: "limb", from, to, r0: 0.34, r1: 0.3, c: RUST, dark: true }); from = to; } }
    for (const [x, y, r] of [[-7308, 915, 1.3], [-7321, 945, 1], [-7300, 932, 0.9]]) { const z = heightAt(x, y); for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832, b = a + 0.5236; limb([x, y], z, [Math.cos(a) * r, 0, r + 0.2 + Math.sin(a) * r], [Math.cos(b) * r, 0, r + 0.2 + Math.sin(b) * r], 0.14, 0.14, IRON); if (k % 3 === 0) limb([x, y], z, [0, 0, r + 0.2], [Math.cos(a) * r * 1.3, 0, r + 0.2 + Math.sin(a) * r * 1.3], 0.09, 0.09, IRON); } }
    // ---- the little curved gallery: a horseshoe of pale walls under its roof, open to the south
    {
      const z = heightAt(...GALLERY), outer = arc(GALLERY, 4.6, -40, 220, 16), inner = arc(GALLERY, 3.2, -40, 220, 16);
      for (let i = 0; i < 16; i++) prism(ccw([outer[i], outer[i + 1], inner[i + 1], inner[i]]), z - 0.5, z + 3.4, { wc: 0xe9dcc0, rc: 0xf2ece0 });
      prism(ccw(arc(GALLERY, 2.2, -40, 220, 10)), z - 0.5, z + 0.3, { wc: STONE, rc: STONE });
    }
    // ---- the board at the avenue's side and the hut at the gate
    {
      const q: P = [-7281, 926], z = heightAt(...q), cell = 1 / 6, w = breadth("HEYKEL MUZESI") * cell + 0.8;
      for (const e of [-w / 2 + 0.3, w / 2 - 0.3]) rod([q[0] + e, q[1]], z, [q[0] + e, q[1]], z + 2.4, 0.1, STEEL);
      for (const [text, h] of [["ATIK MALZEME", 3.4], ["HEYKEL MUZESI", 2.1]] as [string, number][]) box(...q, [1, 0], w, 0.2, z + h, z + h + 1.3, { wc: 0xfbfaf6, rc: 0xfbfaf6, airy: true, bright: true, sign: { text, colours: [0x2b3138], cell, rise: 0.19, left: (w - breadth(text) * cell) / 2, up: 0.2 } });
      const h = heightAt(-7286, 898); box(-7286, 898, [0.8, 0.6], 3, 2.4, h - 0.3, h + 2.6, { wc: 0xd9cdb8, rc: 0x8a5a44 });
    }
    // ---- the low wall with its stone posts and green railing, open at the gate by the mosque
    walk([...zone, zone[0]], 3, 0, (x, y, dx, dy) => {
      if (Math.hypot(x + 7287, y - 901) < 5) return;
      const z = heightAt(x, y);
      box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3.05, 0.4, z - 0.4, z + 0.6, { wc: 0xd5d0c4, rc: 0xe4e0d6 });
      box(x, y, [dx, dy], 0.55, 0.55, z, z + 1.7, { wc: STONE, rc: 0xe4e0d6 });
      for (let t = 0.6; t < 3; t += 0.6) rod([x + dx * t, y + dy * t], z + 0.6, [x + dx * t, y + dy * t], z + 1.4, 0.04, GREEN);
      rod([x, y], z + 1.4, [x + dx * 3, y + dy * 3], z + 1.4, 0.05, GREEN);
    });
    // ---- palms round the sand, clipped shrubs, benches, people among the pieces
    walk([...SAND, SAND[0]], 6.4, 1, (x, y, dx, dy, at) => palm([x + dy * 3, y - dx * 3], 8 + hash(Math.round(at), 991) * 3, Math.round(at), 2.3));
    for (let k = 0; k < 26; k++) { const x = -7350 + hash(k, 992) * 68, y = 878 + hash(k, 993) * 90; if (inside(zone, x, y) && !inside(SAND, x, y) && s.classAt(x, y) === C.LAWN && s.clear(x, y, 1.5)) bush(x, y, 0.7 + hash(k, 994) * 0.7, 995 + k); }
    for (const [x, y, u] of [[-7304, 894, [0.8, 0.6]], [-7324.5, 945, [0, 1]], [-7301, 936.5, [1, 0]], [-7343, 912, [0.7, 0.7]]] as [number, number, P][]) { const z = heightAt(x, y); box(x, y, u, 2, 0.6, z, z + 0.5, { wc: 0xc9c2b4, rc: 0xb98a5c }); box(x - u[1] * 0.3, y + u[0] * 0.3, u, 2, 0.14, z + 0.5, z + 1, { wc: 0xb98a5c, rc: 0xb98a5c, airy: true }); }
    for (const [x, y] of [[-7304, 924], [-7298, 908], [-7310, 940], [-7286, 903], [-7328, 945], [-7336, 920]]) person(x, y, Math.round(x * 3 + y));
  },
};
