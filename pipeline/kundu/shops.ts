// The inland side of Lara Caddesi across from Concorde, Limak and Sherwood: an overgrown plot with a rubble tip, Factory Outlet Center and its
// neighbours, the two Lara Park towers round their pool, Hisar Mall with its battlements, white Antalium with four golden domes, Alice Mall and Hotel.
// Read off satellite images of 2026; looks from photographs (Antalium, Hisar, Alice 2024-25, the outlet's own).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, thick, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xfaf9f6, CREAM = 0xeee6d2, GOLD = 0xe2b64a;
/** The empty plot between the courts and the outlet, its bare corner, the rubble tipped on it. */
const PLOT: P[] = ccw([[14876, 5168], [14940, 5228], [15005, 5157], [14916, 5097]]);
const TIP: P[] = curve([[14950, 5212], [14962, 5205], [14966, 5190], [14978, 5182], [14986, 5166], [14972, 5156], [14958, 5160], [14950, 5176], [14942, 5196]], 4);
const BARE: P[][] = [curve([[14878, 5168], [14892, 5182], [14904, 5170], [14896, 5158]], 4), curve([[14954, 5206], [14970, 5210], [14986, 5184], [14972, 5180], [14958, 5188]], 4)];
/** The Lara Park estate: two towers, a round pool. */
const ESTATE: P[] = ccw([[14973, 5266], [15002, 5233], [15017, 5229], [15079, 5306], [15030, 5328], [14996, 5305]]);
const POOL: P = [15034.5, 5281.5];
/** The lanes: along the creek, down beside the courts, round the estate, behind the malls. */
const LANES: [P[], number][] = [
  [[[14866, 5176], [14887, 5182], [14907, 5201], [14955, 5249], [14982, 5285], [15005, 5318], [15027, 5349]], 8], [[[14869, 5170], [14912, 5098], [14924, 5080]], 6],
  [[[14912, 5098], [14892, 5083], [14900, 5068]], 5], [[[15014, 5160], [14965, 5218], [14985, 5240]], 4], [[[15009, 5240], [14985, 5270], [15027, 5325], [15067, 5296], [15050, 5272]], 5],
  [[[15078, 5314], [15096, 5297], [15130, 5259]], 8], [[[15096, 5297], [15157, 5363], [15236, 5441]], 7], [[[15236, 5441], [15278, 5402], [15286, 5394]], 6], [[[15236, 5441], [15266, 5472], [15292, 5508]], 6],
];

export const shops: Resort = {
  name: "Antalium, Hisar Mall, Alice", zone: ZONES.shops,
  pools: [{ p: arc(POOL, 7.2, 0, 345, 24) }],
  lots: [
    { l: [[14890, 5080], [14908, 5093]], full: 0.8 }, { l: [[14992, 5244], [15011, 5222]], full: 0.6 }, { l: [[14999, 5292], [15012, 5307]], full: 0.6 }, { l: [[15048, 5316], [15072, 5297]], full: 0.6 },
    { l: [[15058, 5211], [15072, 5226]], full: 0.6 }, { l: [[15108, 5284], [15124, 5268]], full: 0.6 },
    { l: [[15122, 5298], [15149, 5325]], full: 0.8 }, { l: [[15162, 5378], [15196, 5413]], full: 0.8 }, { l: [[15172, 5372], [15208, 5409]], full: 0.6 }, { l: [[15210, 5421], [15226, 5437]], full: 0.8 },
  ],
  edges: [
    { l: [[14874, 5168], [14916, 5096], [15004, 5156]], kind: "fence", h: 1.6, c: 0x8a8f8a }, { l: [[14973, 5266], [15002, 5233], [15017, 5229], [15078, 5305]], kind: "wall", h: 1.8, c: 0xe2ddd1 },
    { l: [[15030, 5328], [14996, 5305], [14973, 5266]], kind: "fence", h: 1.8 }, { l: [[14897, 5193], [14950, 5250], [15000, 5322]], kind: "hedge", h: 1.1 },
    { l: [[15262, 5462], [15290, 5433], [15298, 5427]], kind: "hedge", h: 1.2 }, { l: [[15262, 5467], [15284, 5492], [15297, 5500], [15325, 5470]], kind: "fence", h: 1.6 },
  ],
  palmRows: [[[15205, 5345], [15248, 5389]], [[15158, 5296], [15186, 5322]], [[15276, 5420], [15316, 5462]]],
  palms: [[15020, 5272], [15026, 5266], [15040, 5268], [15048, 5276], [15019, 5290], [15046, 5291], [15024, 5262], [15088, 5238], [15096, 5249], [15040, 5181], [15022, 5167]],
  tree: (x, y, r, k) => (inside(TIP, x, y) || BARE.some(p => inside(p, x, y)) ? null : inside(PLOT, x, y) ? (k < 0.8 ? "leaf" : "pine") : k < 0.45 && r < 3.2 ? "palm" : k < 0.65 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(ZONES.shops, C.KORDON);
    // the overgrown plot, its bare ground and the tip
    paint(PLOT, C.MAQUIS); for (const p of BARE) paint(p, C.EARTH); paint(TIP, C.LOOSE); way([[14960, 5214], [14986, 5184], [15004, 5160]], 5, C.LOOSE);
    for (const [l, w] of LANES) way(l, w, C.TARMAC);
    // yards and car parks behind the shops, the verge and walk along the creek
    for (const p of [[[14884, 5076], [14894, 5070], [14915, 5090], [14908, 5100]], [[14985, 5243], [15006, 5220], [15014, 5228], [14992, 5252]], [[15150, 5370], [15170, 5350], [15232, 5415], [15214, 5436], [15190, 5420]], [[15112, 5292], [15120, 5285], [15157, 5325], [15148, 5334]]] as P[][]) paint(ccw(p), C.PARKING);
    paint(ccw([[14950, 5241], [14963, 5238], [14990, 5270], [15004, 5296], [14985, 5320], [14978, 5296]]), C.LAWN);
    paint(ccw([[14955, 5283], [14966, 5280], [14974, 5298], [14964, 5302]]), C.TERRACE);
    // Lara Park: lawns, the paved ring round the pool, its paths
    paint(ESTATE, C.KORDON);
    for (const p of [[[15008, 5290], [15020, 5300], [15028, 5292], [15016, 5280]], [[15015, 5254], [15030, 5270], [15040, 5262], [15022, 5243]], [[15037, 5262], [15047, 5272], [15058, 5268], [15048, 5254]], [[14984, 5266], [14992, 5258], [15002, 5270], [14994, 5278]], [[15044, 5288], [15056, 5276], [15064, 5286], [15052, 5298]], [[15008, 5238], [15016, 5232], [15030, 5248], [15022, 5254]]] as P[][]) paint(ccw(p), C.LAWN);
    paint(arc(POOL, 11, 0, 345, 28), C.PLAZA); ring(arc(POOL, 11.6, 0, 345, 28), 0.6, C.BRICKS);
    // the forecourts towards the road: brick walks, beds of grass
    for (const p of [[[14995, 5171], [15004, 5163], [15036, 5184], [15030, 5192]], [[15038, 5186], [15046, 5182], [15078, 5214], [15070, 5220]], [[15086, 5228], [15094, 5226], [15130, 5262], [15122, 5270]], [[15134, 5274], [15142, 5272], [15196, 5322], [15190, 5328]], [[15196, 5330], [15204, 5330], [15262, 5390], [15256, 5400]], [[15276, 5412], [15286, 5413], [15326, 5460], [15318, 5466]]] as P[][]) paint(ccw(p), C.TERRACE);
    for (const p of [[[15208, 5352], [15228, 5372], [15233, 5367], [15213, 5347]], [[15236, 5379], [15248, 5391], [15252, 5386], [15240, 5374]], [[15292, 5434], [15308, 5452], [15313, 5448], [15297, 5430]]] as P[][]) paint(ccw(p), C.LAWN);
    // Antalium's café court before its long front
    paint(ccw([[15207, 5356], [15215, 5349], [15245, 5379], [15238, 5386]]), C.PLAZA);
    // the garden of the house behind Alice
    paint(ccw([[15265, 5465], [15289, 5441], [15322, 5474], [15298, 5498]]), C.LAWN); way([[15292, 5446], [15296, 5462], [15308, 5472]], 3, C.KORDON); way([[15278, 5468], [15290, 5480], [15300, 5478]], 2, C.KORDON);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, board, table, parasol, car, coach, tree, clear, on, plain, plant, heightAt, outline, crowd, playground } = s;
    const flat = (p: P[]) => p.reduce((a, q) => a + heightAt(...q), 0) / p.length;
    const parapet = (p: P[], z: number, c: number, h = 0.5, w = 0.5) => { for (const q of thick([...p, p[0]], w, false)) prism(q, z, z + h, plain(c)); };
    /** Flat awnings in bays along a shop front from `a` to `b`, `d` metres out, their colours taken in turn. */
    const awnings = (a: P, b: P, d: number, h: number, colours: number[], bay = 5) => { const u = unit(a, b), n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / bay), w = Math.hypot(b[0] - a[0], b[1] - a[1]) / n; for (let k = 0; k < n; k++) { const q: P = [a[0] + u[0] * w * (k + 0.5) + u[1] * (d / 2), a[1] + u[1] * w * (k + 0.5) - u[0] * (d / 2)]; canopy(rect(q, u, w - 0.3, d), h, colours[k % colours.length], {}, 0x6d7278); } };

    // ---- the tip: concrete rubble, stacks of old roof tiles, a shed or two
    for (let k = 0; k < 520; k++) { const q: P = [14944 + hash(k, 8001) * 42, 5156 + hash(k, 8002) * 56]; if (!inside(TIP, ...q) || !on(q)) continue; const g = heightAt(...q), w = 0.6 + hash(k, 8003) * 1.6; box(...q, [Math.cos(k), Math.sin(k)], w, w * 0.6, g - 0.1, g + 0.2 + hash(k, 8004) * 0.9, plain(0xa9a49a, pick([0xe9e6de, 0xd9d4ca, 0xc3bcae, 0xf4f1ea, 0xb98a6a], hash(k, 8005)))); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q: P = [14935 + i * 3 - j * 1.4, 5206 + i * 1.4 + j * 3], g = heightAt(...q); if (hash(i, j, 8006) < 0.85) box(...q, [0.9, 0.43], 2, 1.8, g, g + 0.7 + hash(i, j, 8007), plain(0x8a4a34, 0xb4684a)); }
    for (const [x, y] of [[14944, 5203], [14890, 5174], [14983, 5213]]) block(rect([x, y], [0.75, 0.66], 6, 4), 2.6, 0xd9d2c4, 0x8d8880, { roof: Roof.METAL });
    // the one-floor office by the courts
    block(outline(529436394), 3.6, 0xe9e4da, 0xd9d4ca, { wall: Wall.GLASS });

    // ---- the long grey shed of shops, its lower end to the road; the small house behind it
    { const p = outline(529436400), z = block(p, 4.8, 0xe9e4da, 0xbfc3c4, { roof: Roof.METAL }); for (let k = 0; k < 5; k++) box(14990 + k * 7, 5212 - k * 8, [0.66, -0.75], 3, 1, z + 4.8, z + 5.3, plain(0xf4f4f0)); }
    block(rect([15018.5, 5180], [0.66, -0.75], 14, 15), 3.6, 0xf1ece0, 0xc9b9a8, { wall: Wall.GLASS }); awnings([15017, 5170], [15031, 5187], 3, 3, [0xc8383a, 0xf4f1ea]);
    block(outline(529436399), 3.6, 0xe9e4da, 0x9aa0a4, { roof: Roof.METAL });
    // ---- Factory Outlet Center: two floors, a black fascia with gold letters over the shop windows
    { const p = outline(529436397), z = block(p, 8, CREAM, 0xb9ae9e, { wall: Wall.GLASS }); parapet(p, z + 8, 0xe9e2d2, 0.7, 0.6); plant([[15016, 5222], [15036, 5200], [15060, 5220], [15042, 5242]], z + 8, 6, 8010); for (const [x, y, l, w] of [[15026, 5230, 9, 7], [15033, 5236, 5, 5]]) block(rect([x, y], [0.79, 0.61], l, w), 8 + 2.4, 0xd9d4ca, 0xc9c4ba);
      awnings([15037, 5187], [15071, 5215], 4.5, 3.6, [0xf4f1ea, 0xece2cc, 0xf4f1ea, 0x8d8078]); awnings([15065, 5228], [15046, 5250], 3, 3.4, [0xf4f1ea, 0xece2cc], 4);
      board(15052, 5194, z + 8.8, "FACTORY OUTLET CENTER", 1.7, GOLD, 0x16161a); }
    // ---- its neighbour: a dark plant room on the roof, a lower dark wing behind, café awnings to the road
    { const p = outline(529436398), z = block(p, 8.6, 0xf1ede4, 0xc4bbaa, { wall: Wall.RIBBON }); parapet(p, z + 8.6, 0xe9e4da, 0.6, 0.6);
      prism(rect([15065.5, 5268], [0.55, 0.835], 22, 13), z + 8.6, z + 10.4, plain(0x6d7278, 0x71767c)); plant([[15055, 5262], [15072, 5260], [15076, 5276], [15062, 5280]], z + 10.4, 4, 8011);
      prism(rect([15089, 5281.5], [0.835, -0.55], 31, 9), z + 8.6, z + 9.2, plain(0x8a6a60, 0x7a6a68));
      awnings([15084, 5229], [15110, 5263], 5, 3.4, [0xece2cc, 0x8a6a52, 0xf4f1ea]); for (const q of [[15101, 5243], [15107, 5251], [15096, 5236]] as P[]) { parasol(q, 0xf4f1ea); table([q[0] + 1.5, q[1] - 1.5], WHITE, q[0]); } }
    coach(15064, 5204, [0.66, 0.75], 6.4, 0xf4f4f0); car(15040, 5182, [0.8, 0.6], 8012, 0xf0b81f);

    // ---- Lara Park: two white towers of eleven floors with slate bands, penthouses on top
    for (const [i, id] of [529436396, 529436395].entries()) {
      const p = outline(id), z = flat(p), H = 11 * 3.1;
      prism(p, z - 1.5, z + H, { wall: Wall.BALCONY, wc: WHITE, rc: 0xe6e2d8, floor: 3.1 }); parapet(p, z + H, WHITE, 0.9, 0.5);
      for (const [a, b] of i ? [[[15028, 5318], [15020, 5307]], [[15040, 5314], [15045, 5306]]] as P[][] : [[[15004, 5264], [14998, 5269]], [[15015, 5281], [15021, 5272]]] as P[][]) { const u = unit(a, b); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, 3, 1, z, z + H + 1.6, plain(0x5f6772)); }
      const c: P = i ? [15031, 5308] : [15009, 5274]; block(rect(c, [0.75, -0.66], 9, 8), H + 3.2, WHITE, 0xd9d4ca); prism(rect([c[0] - 5, c[1] + 4], [0.75, -0.66], 4, 5), z + H + 0.9, z + H + 1.2, { roof: Roof.SOLAR, wc: 0x5b6670, rc: 0x34404c, airy: true }); canopy(rect([c[0] + 4, c[1] - 5], [0.75, -0.66], 6, 4), H + 3, 0x8a6a52);
    }
    for (const q of [[15027, 5271], [15024, 5287], [15044, 5284], [15041, 5272]] as P[]) parasol(q, WHITE);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.28, q: P = [POOL[0] + Math.cos(a) * 9, POOL[1] + Math.sin(a) * 9]; if (k % 3) s.lounger(q, [-Math.cos(a), -Math.sin(a)]); }
    playground([14964, 5292], 5, 8013);
    // the red-roofed house by the creek
    block(outline(1032691804), 6.4, 0xe9ded0, 0xb04a3c, { wall: Wall.FLATS, roof: Roof.HIP, slope: 0.45 });

    // ---- Hisar Mall: cream walls with battlements, a tower with a lattice over the door, a white hip roof, the Migros awnings
    {
      const p = outline(529436401), z = flat(p), H = 11.6;
      prism(p, z - 1.5, z + 3.8, { wall: Wall.GLASS, wc: CREAM, rc: CREAM });
      prism(p, z + 3.8, z + H, { wall: Wall.FLATS, wc: CREAM, rc: 0xd9d4c6, floor: 3.9 });
      parapet(p, z + H, CREAM, 0.9, 0.7); walk([...p, p[0]], 5, 2, (x, y, dx, dy) => box(x, y, [dx, dy], 1.4, 0.9, z + H + 0.9, z + H + 1.8, plain(CREAM)));
      prism(ccw([[15117, 5299], [15140, 5279], [15185, 5328], [15161, 5349]]), z + H + 0.9, z + H + 1.5, { roof: Roof.HIP, slope: 0.3, wc: 0xf2f0ea, rc: 0xf2f0ea });
      const u: P = [0.71, 0.704], out: P = [u[1], -u[0]], t: P = [15164.5, 5304.5];
      block(rect(t, u, 9, 6), H + 5.6, CREAM, 0xd9d4c6); for (const e of [-3.6, -1.2, 1.2, 3.6]) box(t[0] + u[0] * e, t[1] + u[1] * e, u, 1.3, 6.2, z + H + 5.6, z + H + 6.7, plain(CREAM));
      for (let k = 0; k < 5; k++) box(t[0] + out[0] * 3.1, t[1] + out[1] * 3.1, u, 5.6, 0.2, z + 9 + k * 1.5, z + 9.8 + k * 1.5, plain(0x574a42));
      for (const [a, b] of [[[15139, 5283], [15161, 5304]], [[15168, 5311], [15188, 5329]]] as P[][]) awnings(a, b, 3.4, 3.4, [0x3a3f46]);
      board(15177, 5307.5, z + 4.2, "MM MIGROS", 2, 0xf07a1e, 0x20242c);
      { const q: P = [15147, 5283.5], g = heightAt(...q); rod(q, g, q, g + 12, 0.3, 0x20242c); board(q[0], q[1] - 0.8, g + 12, "HISAR MALL", 1.5, WHITE, 0x2a3350); board(q[0], q[1] - 0.8, g + 9.8, "MIGROS", 1.6, 0xf07a1e, 0x2a3350); }
    }

    // ---- Antalium Premium Mall: a white colonnade three floors high, a grey vault, a tower at each corner under a golden dome
    {
      const p = outline(163683248), z = flat(p), H = 13, u: P = [0.695, 0.719];
      prism(offset(p, -1), z - 1.5, z + H - 2, { wall: Wall.GLASS, wc: 0x9fb0ba, rc: WHITE });
      walk([...p, p[0]], 4.4, 2, (x, y, dx, dy) => box(x - dy * 0.3, y + dx * 0.3, [dx, dy], 0.9, 0.9, z - 0.5, z + H - 2, plain(WHITE)));
      prism(p, z + H - 2, z + H, { wall: Wall.PLAIN, wc: WHITE, rc: 0xece8de }); prism(offset(p, 0.7), z + H - 0.5, z + H, plain(WHITE, 0xece8de)); prism(offset(p, 0.4), z, z + 0.7, plain(0xe2ddd1));
      parapet(p, z + H, WHITE, 0.8, 0.4);
      prism(ccw([[15187, 5379], [15203, 5362], [15239, 5400], [15223, 5415]]), z + H, z + H + 0.6, { roof: Roof.VAULT, slope: 0.3, wc: 0xc6c9ca, rc: 0xc6c9ca });
      for (let k = 0; k < 9; k++) box(15190 + k * 3.9, 5386 + k * 4, [u[1], -u[0]], 3, 1.2, z + H + 0.6, z + H + 1.6, plain(0xf4f1ea));
      for (const q of [[15184.5, 5369], [15198.5, 5356], [15231, 5419], [15245, 5405.5]] as P[]) {
        prism(rect(q, u, 13, 13), z - 1.5, z + H + 4, { wall: Wall.PALACE, wc: WHITE, rc: 0xece8de }); prism(rect(q, u, 15, 15), z + H + 4, z + H + 4.9, plain(WHITE, 0xf4f2ec)); prism(rect(q, u, 9.6, 9.6), z + H + 4.9, z + H + 5.8, plain(WHITE));
        turn(...q, [[z + H + 5.8, 4.8], [z + H + 7.2, 4.6], [z + H + 8.6, 3.7], [z + H + 9.7, 2.2], [z + H + 10.4, 0.7], [z + H + 12, 0.12]], GOLD);
      }
      // the rounded white roofs of the end bays
      for (const [x, y, from] of [[15188, 5358, 150], [15241, 5416, -30]]) prism(ccw(arc([x, y], 12, from, from + 150, 12)), z + H, z + H + 1.2, { roof: Roof.FLAT, wc: WHITE, rc: 0xf6f4ee });
      board(15223, 5375, z + H + 0.8, "ANTALIUM PREMIUM MALL", 1.3, 0x2a2a30, WHITE);
      board(15199, 5345.5, z + H + 1.2, "SHOPPING MALL", 1.7, 0xb02c28, WHITE);
      // the café under purple parasols, its white kiosk
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const q: P = [15213 + i * 3.7 + j * 3.2, 5356 + i * 3.8 - j * 3]; if (hash(i, j, 8020) < 0.85) { parasol(q, j % 2 ? 0x6a54a0 : 0x7a66b4); table([q[0] + 1.2, q[1] - 1.2], WHITE, i); } }
      block(rect([15228, 5375], u, 9, 4), 3, WHITE, 0xf4f2ec, { wall: Wall.GLASS }); crowd(ccw([[15209, 5350], [15222, 5344], [15254, 5378], [15244, 5386]]), 18, 8021);
      { const q: P = [15213, 5343], g = heightAt(...q); rod(q, g, q, g + 7, 0.25, WHITE); board(...q, g + 7, "ANTALIUM", 1.3, 0x20242c, WHITE); }
    }

    // ---- Alice Mall and Hotel: slate floors of balconies over glazed shops, a ribbed brown end with a green cross, striped glass pavilions
    {
      const p: P[] = ccw([[15244, 5441], [15268, 5420.5], [15288, 5440], [15264, 5461]]), z = flat(p), H = 14.4;
      prism(p, z - 1.5, z + 4, { wall: Wall.GLASS, wc: 0x6d7682, rc: 0x8a8f96 });
      prism(p, z + 4, z + H, { wall: Wall.BALCONY, wc: 0x7d8594, rc: 0x8a8f96, floor: 3.4 });
      parapet(p, z + H, 0x6a707c, 0.8, 0.6);
      const u = unit([15268, 5420.5], [15288, 5440]), o: P = [u[1], -u[0]];
      for (let t = 0; t <= 27; t += 6.7) box(15268 + u[0] * t + o[0] * 0.3, 5420.5 + u[1] * t + o[1] * 0.3, u, 0.5, 0.6, z + 4, z + H + 0.8, plain(0xc9cdd2));
      for (let t = 17; t <= 27; t += 1) box(15268 + u[0] * t + o[0] * 0.5, 5420.5 + u[1] * t + o[1] * 0.5, u, 0.6, 0.4, z + 4, z + H + 0.6, plain(t % 2 ? 0x6e584c : 0x8a7264));
      for (const [l, h0, h1] of [[2.6, 12, 12.9], [0.9, 11.2, 13.7]]) box(15268 + u[0] * 22 + o[0] * 0.9, 5420.5 + u[1] * 22 + o[1] * 0.9, u, l, 0.4, z + h0, z + h1, plain(0x2fb45a));
      for (const [x, y, l, w] of [[15257, 5447, 3, 3], [15268, 5451, 4, 4]]) box(x, y, u, l, w, z + H, z + H + 1.4, plain(0xb9bec1, 0xd9dcdb));
      block(ccw([[15265, 5461.5], [15289, 5440.5], [15293, 5445], [15269, 5466]]), 10.4, 0xe9e7e2, 0x565c66, { wall: Wall.BALCONY });
      awnings([15266, 5417], [15292, 5443], 6, 3.4, [0xe9ecee, 0x5b6470], 2.6); awnings([15241, 5440], [15266, 5418.5], 5, 3.4, [0xe9ecee, 0x5b6470], 2.6);
      board(15283.5, 5425.5, z + 9.4, "ALICE HOTEL", 1.7, GOLD, 0x3a3f48); board(15283.5, 5425.5, z + 6.8, "ALICE MALL", 1.7, WHITE, 0x3a3f48);
      { const q: P = [15279, 5418], g = heightAt(...q); rod(q, g, q, g + 8, 0.25, 0x20242c); for (const [i, name] of ["MODA", "MAVI", "KOTON"].entries()) board(...q, g + 7.6 - i * 1.9, name, 1.3, WHITE, i === 1 ? 0x22408a : 0x20242c); }
    }
    // the house in the garden behind, its gazebo
    block(rect([15294.5, 5480], [0.71, 0.7], 14, 11), 4.6, 0xf1ece0, 0x4b5058, { roof: Roof.HIP, slope: 0.45, wall: Wall.FLATS }); block(rect([15308, 5481], [0.71, 0.7], 6, 7), 3, 0xf1ece0, 0xd9d4ca);
    turn(15289, 5468, [[heightAt(15289, 5468) + 2.6, 2.4], [heightAt(15289, 5468) + 4, 0.2]], 0x8a5a4a); rod([15289, 5468], heightAt(15289, 5468), [15289, 5468], heightAt(15289, 5468) + 2.6, 0.15, 0x6d5a48);
    for (const q of [[15272, 5470], [15283, 5458], [15304, 5466], [15314, 5474]] as P[]) if (clear(...q, 1.5)) tree(q, 2.2, "leaf", 8030 + q[0]);
    // vans and cars on the lanes behind, shoppers in front
    coach(15184, 5389, [0.69, 0.72], 6.4, 0xf4f4f0); car(15253, 5426, [0.74, -0.68], 8031);
    crowd(ccw([[15140, 5277], [15146, 5274], [15192, 5318], [15187, 5324]]), 14, 8032); crowd(ccw([[15040, 5183], [15045, 5180], [15076, 5212], [15072, 5217]]), 10, 8033);
  },
};
