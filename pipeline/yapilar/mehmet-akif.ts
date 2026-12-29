// Mehmet Akif Ersoy İmam Hatip secondary school between Sokullu Caddesi, 96 and 115 Sokak: one long two-storey building, cream with
// mauve bays, under a hipped roof of red tiles with a dark red eave; its grey yard towards Sokullu Caddesi with painted courts, hoops,
// goals and a volleyball net; the cream wall with diamond panels and an iron railing, the gate among the pines on 96 Sokak.
// Plan off the satellite picture of 2026; walls from the school's photographs of 2025 and Street View of September 2024.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { arc, left, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

/** Read off the satellite picture enlarged to 17.7 pixels to the metre. */
const { at, plot, line } = plan(-1711.67, 789, 17.73);
const CREAM = 0xece5d6, MAUVE = 0xc7a1ac, PLINTH = 0xc9b99c, FRAME = 0xfaf9f6, PANE = 0x41566a, TILE = 0xc26a50, EAVE = 0x7a3a32, STONE = 0xd5cab4;
/** The long body and the bay it puts out to the south-east. */
const BODY = plot(310, 1040, 590, 1150, 890, 465, 690, 392), BAY = plot(718, 908, 768, 935, 885, 720, 815, 645);
/** The low canteen with its flat roof at the south-western end, the rooms along 96 Sokak, the doorkeeper's hut. */
const CANTEEN = plot(400, 1110, 610, 1190, 560, 1270, 350, 1185), ROOMS = plot(905, 205, 1055, 318, 1020, 368, 868, 255), HUT = plot(800, 150, 850, 185, 825, 222, 775, 188);
const zone = ccw([[-1710.1, 738.1], [-1676.2, 713.4], [-1637.6, 769.4], [-1671.2, 790.3]]);

export const mehmetAkif: Resort = {
  name: "Mehmet Akif Ersoy Imam Hatip Ortaokulu", zone,
  edges: [
    // the cream wall and its railing on Sokullu Caddesi and 115 Sokak, broken by the gates
    { l: [[-1671.6, 789.4], [-1709.2, 738.2], [-1700, 731.4]], kind: "wall", h: 1.3, c: STONE, w: 0.4 }, { l: [[-1671.6, 789.4], [-1709.2, 738.2], [-1700, 731.4]], kind: "fence", h: 2.6, c: 0x8b9094 },
    { l: [[-1697, 729.2], [-1676.6, 714.4], [-1662, 735.6]], kind: "wall", h: 1.3, c: STONE, w: 0.4 }, { l: [[-1697, 729.2], [-1676.6, 714.4], [-1662, 735.6]], kind: "fence", h: 2.6, c: 0x8b9094 },
    { l: [[-1670.6, 789.6], [-1657, 781.2]], kind: "wall", h: 1, c: STONE, w: 0.4 }, { l: [[-1670.6, 789.6], [-1657, 781.2]], kind: "fence", h: 2.2, c: 0xe9ebea },
    { l: [[-1653.4, 779], [-1638.4, 769.6], [-1662, 735.6]], kind: "wall", h: 1.6, c: 0xe3ddd0, w: 0.3 },
  ],
  tree: (x, y, r, k) => ([BODY, BAY, CANTEEN, ROOMS, HUT].some(p => inside(offset(p, 0.8), x, y)) || inside(plot(130, 900, 620, 190, 730, 240, 700, 390, 330, 1000, 200, 930), x, y) ? null : r < 1.5 ? "bush" : y - 0.62 * x > 1800 ? "pine" : k < 0.2 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.PAVERS);
    paint(plot(70, 850, 620, 90, 850, 240, 720, 420, 540, 620, 320, 1010, 220, 960), C.TARMAC);
    // the courts marked out on the yard: a basketball court along the north with a yellow key, a blue one by the southern end
    const court = (a: P, b: P, w: number, key: number) => {
      const d = unit(a, b), n = left(d), l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (t: number, o: number): P => [a[0] + d[0] * t + n[0] * o, a[1] + d[1] * t + n[1] * o];
      paint(ccw([q(0, -w * 0.18), q(l * 0.22, -w * 0.18), q(l * 0.22, w * 0.18), q(0, w * 0.18)]), key);
      for (const o of [-w / 2, w / 2]) way([q(0, o), q(l, o)], 0.2, C.LINE); for (const t of [0, l / 2, l]) way([q(t, -w / 2), q(t, w / 2)], 0.2, C.LINE); ring(arc(q(l / 2, 0), 1.6, 0, 345, 16), 0.2, C.LINE);
    };
    court(at(730, 215), at(500, 540), 7.6, C.AMBER); court(at(200, 880), at(420, 560), 6.4, C.ACRYLIC);
    way(line(420, 575, 560, 390), 0.16, C.LINE);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, turn, crowd, car } = s, g = (heightAt(-1690, 727) + heightAt(-1680, 750) + heightAt(-1668, 768) + heightAt(-1684, 755)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** Rows of white framed windows along the walls that are seen. */
    const windows = (p: P[], floors: number, bay: number) => { for (const e of seen(p)) { const n = Math.max(1, Math.floor((e.l - 0.8) / bay)), off = (e.l - n * bay) / 2; for (let k = 0; k < n; k++) for (let f = 0; f < floors; f++) { const t = off + (k + 0.5) * bay, z = g + 1.5 + f * 3.3; box(...e.q(t, 0.08), e.d, 1.85, 0.1, z - 0.15, z + 1.85, plain(FRAME)); box(...e.q(t, 0.16), e.d, 1.55, 0.1, z, z + 1.7, plain(PANE, PANE, { neon: hash(k, f, 8701) < 0.12 ? 0xffd48a : undefined })); box(...e.q(t, 0.24), e.d, 0.12, 0.1, z, z + 1.7, plain(FRAME)); box(...e.q(t, 0.24), e.d, 1.55, 0.1, z + 1.15, z + 1.27, plain(FRAME)); } } };

    const H = g + 7.8;
    for (const [i, p] of [BODY, BAY].entries()) {
      const wc = i ? MAUVE : CREAM, h = H - i * 0.2;
      prism(p, g - 1, h, plain(wc, wc, { bright: true })); prism(offset(p, 0.7), h - 0.15, h + 0.25, plain(EAVE, EAVE)); prism(offset(p, 0.55), h + 0.25, h + 0.4, { roof: Roof.HIP, slope: 0.42, wc: EAVE, rc: TILE });
      for (const e of seen(p)) box(...e.q(e.l / 2, 0.08), e.d, e.l, 0.16, g - 0.6, g + 1, plain(PLINTH));
      windows(p, 2, 3);
    }
    // the south-western end: a mauve strip beside the gable's windows, air conditioners
    { const e = face(at(310, 1040), at(590, 1150)); box(...e.q(e.l * 0.14, 0.3), e.d, e.l * 0.24, 0.5, g - 0.6, H - 0.2, plain(MAUVE, MAUVE, { bright: true })); for (const [t, z] of [[0.14, 2.6], [0.14, 5.8], [0.55, 3.6]]) box(...e.q(e.l * t, 0.75), e.d, 1, 0.4, g + z, g + z + 0.65, plain(0xdfe2e2, 0xf4f6f6)); }
    prism(CANTEEN, g - 1, g + 3.3, plain(CREAM, 0xa9a69e)); prism(offset(CANTEEN, 0.35), g + 3.3, g + 3.65, plain(EAVE, 0x8d4a40)); windows(CANTEEN, 1, 2.3);
    prism(ROOMS, g - 1, g + 3.6, plain(0xe6dcc4, 0xbab6ac, { roof: Roof.FLAT })); for (const e of seen(ROOMS)) for (let t = 1.4; t < e.l - 0.8; t += 2.6) box(...e.q(t, 0.1), e.d, 1.1, 0.12, g + 2.2, g + 2.9, plain(PANE));
    prism(HUT, g - 1, g + 2.6, plain(0xe6dcc4)); prism(offset(HUT, 0.3), g + 2.6, g + 2.9, { roof: Roof.METAL, wc: FRAME, rc: 0xd9dcdb });
    // the porch and steps on the yard, the name on blue over the door, the flag
    { const e = face(at(890, 465), at(690, 392)), q = e.q(e.l / 2, 1.2); box(...q, e.d, 4.4, 2.4, g + 3, g + 3.4, plain(FRAME, 0xd9d6cc)); }
    { const q = at(640, 330), z = heightAt(...q); turn(...q, [[z, 0.12], [z + 9, 0.08]], 0xd9dcdb); s.add({ k: "flag", x: q[0], y: q[1], t: z + 8.8, g: 1.6 }); }

    // ---- the yard: hoops on posts, two small goals, the volleyball net, pupils; cars by the gate
    for (const [x, y] of [[722, 228], [508, 525], [208, 868], [408, 576]]) { const q = at(x, y), z = heightAt(...q); rod(q, z, q, z + 3.1, 0.11, 0x3a4350); box(...q, [0.83, -0.56], 1.5, 0.14, z + 2.8, z + 3.9, plain(0xf6f6f4)); }
    for (const [x, y] of [[610, 250], [300, 800]]) { const q = at(x, y), z = heightAt(...q), u: P = [0.83, -0.56]; for (const k of [-1.5, 1.5]) { const p: P = [q[0] + u[0] * k, q[1] + u[1] * k]; rod(p, z, p, z + 2, 0.09, 0xc8342b); rod(p, z + 0.7, p, z + 1.3, 0.1, 0xf6f6f4); } rod([q[0] - u[0] * 1.5, q[1] - u[1] * 1.5], z + 2, [q[0] + u[0] * 1.5, q[1] + u[1] * 1.5], z + 2, 0.09, 0xc8342b); }
    { const a = at(430, 470), b = at(520, 545), za = heightAt(...a); rod(a, za, a, za + 2.6, 0.08, 0xd9dcdb); rod(b, za, b, za + 2.6, 0.08, 0xd9dcdb); for (const h of [1.8, 2.2, 2.45]) rod(a, za + h, b, za + h, 0.04, 0xf6f6f4); }
    crowd(plot(150, 860, 520, 340, 640, 300, 660, 420, 320, 920), 26, 8702);
    for (const [x, y] of [[760, 290], [800, 320]]) car(...at(x, y), [0.56, 0.83], 8703 + x);
    // trees along the wall on Sokullu Caddesi and in the corner by 115 Sokak; the school's board at the gate
    for (const [x, y, r] of [[-1704.5, 741, 2.4], [-1701, 747.5, 2.8], [-1697.5, 752, 2.2], [-1693, 727.5, 2.6], [-1697.5, 731, 2.2], [-1689, 724, 2.4]]) s.tree([x, y], r, r > 2.5 ? "pine" : "leaf", Math.round(x * 7 + y));
    s.board(-1652.5, 778, g + 1.8, "M A ERSOY", 2, 0xffffff, 0x2a8fc0);
    // the diamonds let into the street wall
    walk([[-1709.2, 738.2], [-1671.6, 789.4]], 2.4, 1.2, (x, y, dx, dy) => { const z = heightAt(x, y); for (const [w, h] of [[0.25, 0.3], [0.7, 0.55], [0.25, 0.8]]) box(x - dy * 0.25, y + dx * 0.25, [dx, dy], w, 0.1, z + h - 0.12, z + h + 0.12, plain(0xb3a58a)); });
  },
};
