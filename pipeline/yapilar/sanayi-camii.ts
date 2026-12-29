// The mosque of Akdeniz Sanayi Sitesi: cream walls with rows of arched windows over a floor of shops, a roof laid out as a
// fan in two rings of panels between pale ribs that climbs to a broad dome at the fan's point in the south-east, a tall
// minaret with two galleries at the northern corner and a thin one at the south-west, and on the north-western side an
// open porch of tall columns with its stairs and a round glazed bay.
// Plan off satellite images of 2026; looks from street views of July 2014 and September 2024.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { arc, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Tex, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const CREAM = 0xf1e9d0, TRIM = 0xfaf6e8, GOLD = 0xf2d294, ROOF = 0x9a978c, RIB = 0xe6e0cf, PANE = 0x3f5968, LEAD = 0xbdb6a6, RED = 0xb53a2c;
/** A point read off the satellite picture, twenty-three pixels to the metre. */
const at = (u: number, v: number): P => [-7305 + u / 23, 890 - v / 23], plot = (...q: number[]) => ccw(Array.from({ length: q.length / 2 }, (_, i) => at(q[2 * i], q[2 * i + 1])));
/** The panels of the fan: five in the outer ring, four in the higher inner one round the dome. */
const OUTER = [plot(250, 675, 470, 320, 720, 575, 590, 800, 320, 715), plot(540, 375, 760, 275, 870, 515, 720, 575, 470, 320), plot(795, 335, 1015, 290, 1050, 475, 870, 515), plot(320, 715, 590, 800, 575, 970, 380, 960, 305, 950), plot(380, 960, 575, 970, 605, 1140, 430, 1180)];
const INNER = [plot(590, 800, 720, 575, 860, 715, 770, 870), plot(720, 575, 870, 515, 940, 680, 860, 715), plot(870, 515, 1050, 475, 1140, 880, 960, 880, 940, 680), plot(590, 800, 770, 870, 960, 880, 1140, 880, 900, 1085, 605, 1140, 575, 970)];
const DOME = at(950, 885), PORCH = plot(70, 565, 290, 215, 465, 320, 250, 675);
/** The mosque's plot with the grove to the south-west and the corner of the park beyond the side street. */
const zone = ccw([[-7332, 861], [-7308, 826], [-7291, 819], [-7276, 826], [-7262, 833], [-7246, 846], [-7244, 861], [-7263, 885], [-7278, 899], [-7279, 915], [-7300, 920], [-7334, 876]]);

export const sanayiCamii: Resort = {
  name: "Akdeniz Sanayi Sitesi Camii", zone,
  decks: [{ p: zone, out: 3 }],
  lots: [{ l: [[-7256, 879], [-7244.5, 862]], full: 0.9 }],
  edges: [{ l: [[-7327, 860], [-7307, 830], [-7292, 824]], kind: "wall", h: 0.8, c: 0xd9d3c4 }],
  lamps: [[[-7296, 884], [-7282, 892]], [[-7320, 876], [-7294, 910]]],
  tree: (x, y, r) => ([...OUTER, ...INNER, PORCH].some(p => inside(p, x, y)) || Math.hypot(x - DOME[0], y - DOME[1]) < 10 ? null : r < 1.2 ? "bush" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.PAVE);
    way([[-7263, 884], [-7245, 860]], 7, C.ASPHALT);
    // the side street, the park across it with its paths, the gravelled grove behind its low wall
    way([[-7336, 862], [-7325, 864], [-7305, 870], [-7279, 895], [-7268, 912]], 5.5, C.ASPHALT);
    paint(ccw([[-7330, 868], [-7306, 874], [-7281, 899], [-7281, 914], [-7299, 918], [-7332, 877]]), C.LAWN); way([[-7322, 872], [-7306, 890], [-7292, 915]], 2.4, C.PAVE); way([[-7295, 887], [-7310, 894]], 2, C.PAVE);
    paint(ccw([[-7328, 860], [-7307, 829], [-7292, 823], [-7280, 828], [-7292, 837], [-7301, 849], [-7310, 866]]), C.GRAVEL);
    paint(ccw([[-7301, 847], [-7291, 835], [-7276, 827], [-7263, 834], [-7256, 842], [-7265, 840], [-7286, 836], [-7293, 846]]), C.LAWN);
    paint(ccw([[-7308, 862], [-7297, 884], [-7291, 888], [-7294, 872], [-7298, 858], [-7304, 852]]), C.GARDEN);
    ring(ccw([[-7301, 848], [-7294, 862], [-7303, 866], [-7308, 862]]), 0.4, C.CONCRETE);
  },

  shapes(s) {
    const { prism, box, rod, heightAt, bush, crowd, parasol, car, add } = s, g = heightAt(...at(650, 700)), EAVE = 13.2, HIGH = 14.8;
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A round thing of the mosque's, floodlit after dark. */
    const turn = (x: number, y: number, prof: P[], c: number, tex: number = Tex.PLAIN) => add({ k: "lathe", x, y, prof, tex, c, seed: Math.round(x + y), lit: true });
    /** Windows on a wall that faces the reader: two rows of tall panes and over them a row with round heads; the shops' red band at the foot. */
    const front = (a: P, b: P, top: number) => {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (t: number, d: number): P => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d]; if (u[0] < 0.05 || l < 2.5) return;
      const n = Math.max(1, Math.round(l / 2.6));
      for (let k = 0; k < n; k++) {
        const t = ((k + 0.5) * l) / n;
        for (const z of [5.3, 8.2]) { const lit = hash(k, z * 10, Math.round(a[0])); box(...q(t, 0.12), u, 1.2, 0.16, g + z, g + z + 1.9, flat(PANE, TRIM, { airy: true, neon: lit > 0.72 ? 0xffd48a : undefined })); box(...q(t, 0.2), u, 1.5, 0.2, g + z - 0.25, g + z, flat(TRIM, TRIM, { airy: true })); }
        if (top > 12) { const lit = hash(k, 7, Math.round(a[1])) > 0.6 ? 0xffd48a : undefined; box(...q(t, 0.12), u, 1.1, 0.16, g + 10.9, g + 11.9, flat(PANE, TRIM, { airy: true, neon: lit })); box(...q(t, 0.12), u, 0.7, 0.16, g + 11.9, g + 12.35, flat(PANE, PANE, { airy: true, neon: lit })); }
        box(...q(t, 0.12), u, l / n - 0.5, 0.16, g + 0.3, g + 3.2, flat(0x2f4450, TRIM, { airy: true, neon: hash(k, 9) > 0.4 ? 0xd9b070 : undefined }));
      }
      box(...q(l / 2, 0.55), u, l, 1.1, g + 3.5, g + 4.3, flat(RED, 0xc4584a, { airy: true }));
      box(...q(l / 2, 0.2), u, l, 0.3, g + top - 0.5, g + top, flat(TRIM, TRIM, { airy: true }));
    };
    /** A panel of the roof with its ribs, on walls down to the ground. */
    const panel = (p: P[], h: number) => {
      prism(p, g - 2, g + h, flat(CREAM, ROOF));
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.3, 0.6, g + h, g + h + 0.45, flat(RIB, RIB)); front(a, b, h); }
    };
    for (const p of OUTER) panel(p, EAVE);
    for (const p of INNER) panel(p, HIGH);

    // ---- the dome on its drum of small windows, its ribs and finial
    turn(...DOME, [[g + HIGH - 0.4, 8.5], [g + HIGH + 1.8, 8.5], [g + HIGH + 2, 8.2]], CREAM);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.2832; if (Math.sin(a) < 0.3) box(DOME[0] + Math.cos(a) * 8.5, DOME[1] + Math.sin(a) * 8.5, [-Math.sin(a), Math.cos(a)], 1, 0.16, g + HIGH + 0.3, g + HIGH + 1.4, flat(PANE, PANE, { airy: true })); }
    { const b = g + HIGH + 2, r = 7.9, prof: P[] = [[b, r * 1.05], [b + r * 0.3, r * 1.05]]; for (let k = 0; k <= 9; k++) { const a = (k / 9) * 1.5; prof.push([b + r * 0.32 + Math.sin(a) * r * 0.9, Math.cos(a) * r]); } turn(...DOME, [...prof, [b + r * 1.24, 0.12], [b + r * 1.24 + 1.4, 0.1]], LEAD, Tex.LEAD); }
    // ---- the tall minaret with its two galleries, the thin one
    { const q: P = [-7270.4, 877.6]; box(...q, [0.9, 0.43], 4, 4, g - 2, g + HIGH + 1, flat(CREAM, TRIM));
      turn(...q, [[g + HIGH + 1, 1.7], [g + 17.5, 1.35], [g + 26, 1.3]], GOLD, Tex.PLAIN); turn(...q, [[g + 26, 1.35], [g + 27, 2.3], [g + 27.3, 2.3]], TRIM); turn(...q, [[g + 27.3, 2.2], [g + 28.3, 2.2]], 0xd8d0bc);
      turn(...q, [[g + 28.3, 1.2], [g + 35, 1.15]], GOLD, Tex.PLAIN); turn(...q, [[g + 35, 1.2], [g + 36, 2], [g + 36.3, 2]], TRIM); turn(...q, [[g + 36.3, 1.9], [g + 37.2, 1.9]], 0xd8d0bc);
      turn(...q, [[g + 37.2, 1.05], [g + 40.5, 1]], GOLD, Tex.PLAIN); turn(...q, [[g + 40.5, 1.3], [g + 41, 1.25], [g + 47, 0.12]], 0xd9c48a, Tex.LEAD); rod(q, g + 47, q, g + 48.6, 0.08, 0xe0a93c); }
    { const q = at(330, 1000); turn(...q, [[g - 1, 1.2], [g + 17, 1.1], [g + 17.5, 0.75], [g + 23, 0.75], [g + 23.4, 1.25], [g + 24.2, 1.2], [g + 24.4, 0.6], [g + 26.5, 0.6]], CREAM, Tex.STONE); turn(...q, [[g + 26.5, 0.8], [g + 31, 0.1]], LEAD, Tex.LEAD); rod(q, g + 31, q, g + 32, 0.06, 0xe0a93c); }

    // at night the galleries are ringed with lamps, and so is the drum of the dome
    for (const [q, z, r] of [[[-7270.4, 877.6], 27.5, 2.2], [[-7270.4, 877.6], 36.5, 1.9], [at(330, 1000), 23.6, 1.2], [DOME, HIGH + 1.9, 8.55]] as [P, number, number][]) for (let k = 0, n = Math.round(r * 4) + 4; k < n; k++) { const a = (k / n) * 6.2832; if (Math.sin(a) < 0.5) box(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, [1, 0], 0.25, 0.25, g + z, g + z + 0.25, flat(0xf6efd8, 0xf6efd8, { airy: true, neon: 0xffd890 })); }

    // ---- the porch: a flat roof on tall columns, the gallery floor half way up, stairs, the round glazed bay beside them
    prism(PORCH, g + 9.6, g + 10.4, flat(CREAM, 0x6f777b, { roof: Roof.FLAT, airy: true }));
    prism(PORCH, g + 4.2, g + 4.7, flat(CREAM, 0xd9d3c0, { airy: true }));
    for (const [u, v] of [[85, 560], [178, 412], [288, 232], [455, 325], [160, 620], [245, 660], [352, 495]]) box(...at(u, v), [0.55, 0.83], 0.7, 0.7, g - 1, g + 9.6, flat(TRIM, TRIM));
    for (let k = 0; k < 9; k++) box(...at(62 - k * 6, 610 + k * 22), [0.84, -0.54], 3.6, 0.6, g - 0.5, g + 4.4 - k * 0.48, flat(0xd9cdae, 0xc9bda0));
    { const q = at(262, 668), r = 3.2; for (const [z0, z1, c] of [[4.7, 5.4, CREAM], [8.6, 9.6, CREAM]] as [number, number, number][]) prism(ccw(arc(q, r + 0.2, 180, 360, 10)), g + z0, g + z1, flat(c, CREAM)); prism(ccw(arc(q, r, 180, 360, 10)), g + 5.4, g + 8.6, { wall: Wall.GLASS, wc: 0x8fa9b4, rc: CREAM, floor: 3.2, roof: Roof.FLAT }); }
    front(at(245, 675), at(320, 715), EAVE);
    // ---- the market's board, its goods under parasols by the porch, cars before the shops
    { const a = at(430, 1180), b = at(590, 1150), u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]) + 6, cell = 1.2 / 6; box(a[0] + (u[0] * l) / 2 - u[0] * 0.5 + u[1] * 1.2, a[1] + (u[1] * l) / 2 - u[1] * 0.5 - u[0] * 1.2, u, l - 2, 0.25, g + 4.3, g + 5.5, flat(0xfbfaf6, 0xfbfaf6, { airy: true, sign: { text: "TAHTAKALE", colours: [RED], cell, rise: 0.2, left: (l - 2 - breadth("TAHTAKALE") * cell) / 2, up: 0.1 } })); }
    for (const [x, y, c] of [[-7297, 873, 0xc23a34], [-7294, 877.5, 0x2f6fae], [-7291, 881.5, 0xc23a34], [-7301.5, 869, 0xf4f1ea]] as [number, number, number][]) parasol([x, y], c, 1.7);
    for (const [x, y] of [[-7303, 858], [-7299, 852]]) car(x, y, [0.54, 0.84], Math.round(x));
    crowd(ccw([[-7300, 868], [-7289, 884], [-7283, 888], [-7286, 878], [-7296, 866]]), 9, 81);
    for (const [x, y, r] of [[-7300, 842, 2.6], [-7295, 838, 3], [-7289, 833.5, 2.6], [-7283, 830.5, 2.8], [-7276, 829, 2.4], [-7268, 832, 3], [-7261, 836.5, 2.6], [-7253, 843, 2.8], [-7249, 850, 2.2], [-7306, 857, 2.4]]) s.tree([x, y], r, hash(x, 82) < 0.35 ? "pine" : "leaf", Math.round(x));
    // planes and pines of the grove and the park
    for (let k = 0, put = 0; k < 600 && put < 46; k++) { const x = -7332 + hash(k, 83) * 52, y = 820 + hash(k, 84) * 98; if (inside(zone, x, y) && !inside(PORCH, x, y) && (s.classAt(x, y) === C.GRAVEL || s.classAt(x, y) === C.LAWN) && s.clear(x, y, 2.2)) { put++; s.tree([x, y], 2.2 + hash(k, 85) * 1.4, hash(k, 86) < 0.2 ? "pine" : "leaf", 8300 + k); } }
    for (let k = 0; k < 8; k++) bush(-7255.5 + k * 1.3, 866 - k * 1.9, 0.6, 90 + k);
  },
};
