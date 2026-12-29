// "Bir Bakışta Türkiye", the open-air museum of miniatures of DokumaPark: winding paths of reddish stamped paving edged in pale stone (their colour after
// photographs; the satellite picture washes it to tan), lawns, ponds, the scale models of the country's best-known buildings behind low black chains, all
// under tall pines. The museum's fence and footpaths are OpenStreetMap's, the inner paths, ponds and the places of the largest models the satellite picture
// of 2026. The park says it shows 84 models; all the names of its printed catalogue are here (86, so a couple may no longer stand) and the Trojan horse.
// Which model stands where is not known beyond the largest ones: the others follow the catalogue along the paths.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { curve, type Resort, type Stage } from "../kundu/resort.ts";
import { C, Roof } from "../shapes.ts";
import { MODELS, type Pen } from "./miniature-models.ts";

/** A point read off the enlarged satellite crop of the garden. */
const c = (x: number, y: number): P => [-3765.3 + 0.05378 * x, 1432.3 - 0.05378 * y];
const line = (...q: number[]) => Array.from({ length: q.length / 2 }, (_, i) => c(q[2 * i], q[2 * i + 1]));
const ZONE: P[] = ccw([[-3794.3, 1453.7], [-3802.7, 1446.7], [-3817, 1434.9], [-3764.2, 1331.8], [-3731.7, 1329.6], [-3713.6, 1339], [-3701.6, 1353.5], [-3687.8, 1370], [-3651.8, 1418.8], [-3685.6, 1436.4], [-3724.5, 1455.5], [-3740.7, 1445], [-3752.2, 1431.2]]);

const PATHS: [P[], number][] = [
  [line(545, 320, 640, 300, 720, 248, 815, 215), 2.4],
  [line(300, 445, 345, 385, 390, 350, 450, 318), 2.4],
  [line(390, 575, 470, 548, 560, 520, 600, 470, 660, 392, 720, 378, 790, 430, 855, 505, 940, 538, 1000, 520, 1060, 440, 1095, 385), 2.6],
  [line(295, 630, 390, 745, 500, 830, 640, 915, 770, 992, 830, 1065, 845, 1140), 3],
  [line(255, 1012, 330, 1040, 375, 1140, 445, 1280, 540, 1335, 640, 1325), 2.6],
  [line(185, 1275, 280, 1350, 355, 1390, 420, 1345, 450, 1310), 2],
  [line(960, 860, 1030, 920, 1085, 955), 2],
  [line(110, 500, 150, 520, 200, 560), 2],
  [line(845, 1140, 900, 1190), 3.6],
  [line(640, 915, 600, 1000, 540, 1060, 430, 1070, 400, 1010, 330, 1005), 1.6],
  // OpenStreetMap's loops under the trees: the eastern ring, the south-eastern one, the western walks
  [[[-3712.2, 1409], [-3704.6, 1418.3], [-3698.3, 1419.3], [-3685.5, 1414.8], [-3679.5, 1406.6], [-3680.7, 1401.9], [-3690.9, 1394.2], [-3704.3, 1395.2], [-3711, 1404.4], [-3712.2, 1409]], 2.2],
  [[[-3715.6, 1367.4], [-3713.7, 1361.3], [-3705.2, 1355.8], [-3699.3, 1351.8], [-3705.2, 1355.8], [-3716.7, 1341.6], [-3724.2, 1336.4], [-3734.7, 1342.2], [-3727.2, 1354.7], [-3716.4, 1356.1]], 2.2],
  [[[-3751.9, 1409.8], [-3762.6, 1408], [-3776.9, 1411], [-3773.8, 1383.2], [-3763.6, 1378.5], [-3749.8, 1376.4], [-3740, 1362]], 2.2],
  [[[-3776.9, 1411], [-3782.5, 1417.1], [-3791.6, 1426.3], [-3797.5, 1440.1], [-3802.7, 1446.7]], 2.2],
  [[[-3791.6, 1426.3], [-3799.1, 1420], [-3786.7, 1395.6], [-3773.8, 1383.2]], 2.2],
];
const PONDS: P[][] = [
  curve(line(315, 770, 420, 835, 500, 885, 465, 915, 385, 885, 310, 815)),
  curve(line(470, 715, 590, 775, 735, 850, 735, 895, 640, 860, 520, 790, 450, 745)),
  curve(line(820, 935, 900, 965, 975, 1070, 930, 1105, 850, 1030)),
  curve(line(600, 600, 700, 590, 800, 690, 760, 720, 640, 660)),
];
const KIOSK = c(850, 1340), PAVILION = c(1150, 470);
const TOILETS: P[] = ccw([[-3766.4, 1421], [-3761, 1428.8], [-3771.5, 1435.7], [-3776.8, 1427.9]]);
/** The models the satellite picture shows large enough to place by name. */
const PINNED: Record<string, P> = { Anitkabir: c(895, 300), Ayasofya: c(700, 500), "Selimiye Camii": c(520, 1005), "Izmir Saat Kulesi": c(262, 548) };
/** How much smaller than drawn the models stand. */
const K = 0.9;

/** How far a point is from a line. */
const off = ([x, y]: P, l: P[]) => Math.min(...l.slice(1).map(([bx, by], i) => { const [ax, ay] = l[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - dx * t, y - ay - dy * t); }));

/** Every model on its own spot: first beside the paths, on either hand, then out in the lawns; never on a path, a pond or each other. */
const PLACED = (() => {
  const out: { at: P; r: number; draw: (typeof MODELS)[number][2] }[] = MODELS.filter(([name]) => PINNED[name]).map(([name, r, draw]) => ({ at: PINNED[name], r: r * K, draw }));
  const beside: { p: P; n: P; half: number }[] = [];
  for (const [l, w] of PATHS) walk(l, 1.2, 0.6, (x, y, dx, dy) => { for (const e of [1, -1]) beside.push({ p: [x, y], n: [-dy * e, dx * e], half: w / 2 }); });
  const lawn: P[] = [];
  for (let y = 1336; y < 1452; y += 1.6) for (let x = -3810; x < -3660; x += 1.6) lawn.push([x, y]);
  const near = lawn.map(q => [q, Math.min(...PATHS.map(([l]) => off(q, l)))] as const).sort((a, b) => a[1] - b[1]).map(([q]) => q);
  const free = (q: P, r: number) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => inside(ZONE, q[0] + a, q[1] + b))
    && PATHS.every(([l, w]) => off(q, l) > w / 2 + r * 0.82) && PONDS.every(p => !inside(p, ...q) && off(q, [...p, p[0]]) > r * 0.8)
    && off(q, [...TOILETS, TOILETS[0]]) > r + 1 && Math.hypot(q[0] - KIOSK[0], q[1] - KIOSK[1]) > r + 4 && Math.hypot(q[0] - PAVILION[0], q[1] - PAVILION[1]) > r + 3
    && out.every(m => Math.hypot(q[0] - m.at[0], q[1] - m.at[1]) > (r + m.r) * 0.94);
  for (const [name, size, draw] of MODELS) {
    if (PINNED[name]) continue;
    const r = size * K, spot = beside.map(({ p, n, half }): P => [p[0] + n[0] * (half + r * 0.9 + 0.3), p[1] + n[1] * (half + r * 0.9 + 0.3)]).find(q => free(q, r)) ?? near.find(q => free(q, r));
    if (!spot) throw new Error(`no room in the garden for ${name}`);
    out.push({ at: spot, r, draw });
  }
  return out;
})();

/** The drawing calls of the stage, everything shrunk towards (cx, cy) on the ground; thin shafts keep enough girth to be seen. */
function shrunk(s: Stage, cx: number, cy: number): Pen {
  const g = s.heightAt(cx, cy), X = (x: number) => cx + (x - cx) * K, Y = (y: number) => cy + (y - cy) * K, Z = (z: number) => g + (z - g) * K, to = ([x, y]: P): P => [X(x), Y(y)];
  return {
    heightAt: () => g, plain: s.plain,
    // (the stage hangs hip roofs 0.55 m past their walls, which at this size would hide them: the walls go up first and a narrower roof sits on top)
    box: (x, y, u, l, w, b, t, o) => {
      if (o?.roof !== Roof.HIP) return s.box(X(x), Y(y), u, l * K, w * K, Z(b), Z(t), o);
      s.box(X(x), Y(y), u, l * K, w * K, Z(b), Z(t), s.plain(o.wc!, o.rc));
      s.box(X(x), Y(y), u, Math.max(0.1, l * K - 0.85), Math.max(0.1, w * K - 0.85), Z(t) - 0.02, Z(t), o);
    },
    turn: (x, y, prof, colour, tex) => s.turn(X(x), Y(y), prof.map(([h, r]): P => [Z(h), Math.max(r * K, Math.min(r, 0.24))]), colour, tex),
    rod: (a, za, b, zb, r, colour) => s.rod(to(a), Z(za), to(b), Z(zb), r, colour),
    prism: (pts, b, t, o) => s.prism(pts.map(to), Z(b), Z(t), o),
  };
}

/** The black posts and chains before the larger models. */
function chains(s: Stage, q: P, r: number) {
  const n = Math.round(r * 2.2), z = s.heightAt(...q);
  const post = (k: number): P => [q[0] + Math.cos(Math.PI * (1 + k / n)) * r, q[1] + Math.sin(Math.PI * (1 + k / n)) * r * 0.85];
  for (let k = 0; k <= n; k++) {
    s.rod(post(k), z - 0.1, post(k), z + 0.8, 0.09, 0x2b2f33);
    if (k < n) s.rod(post(k), z + 0.62, post(k + 1), z + 0.62, 0.04, 0x3a3f44);
  }
}

/** The tall pines: round the edges and wherever a crown neither covers a path nor stands before a model. */
function pines(s: Stage) {
  for (let y = 1332; y < 1456; y += 5) for (let x = -3814; x < -3652; x += 5) {
    const i = Math.round(x * 3), j = Math.round(y * 3), q: P = [x + (hash(i, j, 2411) - 0.5) * 3.4, y + (hash(i, j, 2412) - 0.5) * 3.4], r = 1.7 + hash(i, j, 2413) * 1.4;
    if (!inside(ZONE, ...q) || PATHS.some(([l, w]) => off(q, l) < w / 2 + r * 0.6) || PONDS.some(p => inside(p, ...q) || off(q, [...p, p[0]]) < r * 0.7)) continue;
    if (off(q, [...TOILETS, TOILETS[0]]) < r + 1 || Math.hypot(q[0] - KIOSK[0], q[1] - KIOSK[1]) < r + 4 || Math.hypot(q[0] - PAVILION[0], q[1] - PAVILION[1]) < r + 2.5) continue;
    if (PLACED.some(({ at: [mx, my], r: mr }) => Math.hypot(q[0] - mx, q[1] - my) < mr + r * 0.7 || (Math.abs(q[0] - mx) < mr + r * 0.6 && my > q[1] && my - q[1] < mr + r + 3))) continue;
    s.tree(q, r, hash(i, j, 2414) < 0.82 ? "pine" : "leaf", 7500 + i + j * 7);
  }
}

export const miniatures: Resort = {
  name: "Kepez Açık Hava Müzesi",
  zone: ZONE,
  decks: [{ p: ZONE, out: 6 }],
  ground(g) {
    g.paint(ZONE, C.LAWN);
    for (const [l, w] of PATHS) g.way(l, w + 0.5, C.PLAZA);
    for (const [l, w] of PATHS) g.way(l, w - 0.3, C.TERRACE);
    g.paint(curve(line(645, 1300, 700, 1170, 815, 1110, 900, 1180, 940, 1270, 830, 1440, 660, 1420)), C.TERRACE);
    g.ring(line(230, 512, 292, 512, 322, 555, 295, 600, 235, 602, 200, 556), 2, C.TERRACE);
  },
  pools: PONDS.map(p => ({ p, c: C.WATER, rim: 0.45, bathers: false })),
  shapes(s) {
    for (const { at, r, draw } of PLACED) { draw(shrunk(s, ...at), ...at); if (r > 2) chains(s, at, r + 0.25); }
    // the ticket kiosk under its dark hip roof, a little pavilion, the toilets, benches, lamps, visitors on the paths
    const z = s.heightAt(...KIOSK);
    s.box(...KIOSK, [0.86, -0.5], 3.6, 3, z, z + 2.6, s.plain(0xcbb99a)); s.box(...KIOSK, [0.86, -0.5], 4.4, 3.8, z + 2.6, z + 2.8, { roof: Roof.HIP, slope: 0.45, wc: 0x3d3a3c, rc: 0x5a5356 });
    const y = s.heightAt(...PAVILION);
    for (const e of [-1.1, 1.1]) for (const f of [-1.1, 1.1]) s.rod([PAVILION[0] + e, PAVILION[1] + f], y, [PAVILION[0] + e, PAVILION[1] + f], y + 2.4, 0.12, 0x7a4a34);
    s.box(...PAVILION, [1, 0], 2.9, 2.9, y + 2.4, y + 2.6, { roof: Roof.HIP, slope: 0.45, wc: 0x7a4a34, rc: 0x8a5a40 });
    const t = s.heightAt(-3769, 1428);
    s.prism(TOILETS, t - 0.6, t + 3.2, { wc: 0xe4ddcc, rc: 0x8f8a80 });
    for (const [i, [l]] of PATHS.entries()) walk(l, 9, 3 + (i % 3), (x, y2, dx, dy, at) => { if (hash(i, Math.round(at), 2401) < 0.45) s.person(x - dy * 0.6, y2 + dx * 0.6, 9000 + i * 40 + Math.round(at)); });
    for (const [l] of PATHS) walk(l, 12, 5, (x, y2, dx, dy) => s.lamp([x + dy * 1.6, y2 - dx * 1.6], 3.6));
    pines(s);
  },
  tree: () => null,
};
