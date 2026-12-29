// Park Antalya sports centre on İbni Sina Caddesi: air halls of striped cloth on steel arches, their colours faded to cream and peach:
// three barrel vaults side by side, a flat white tent hall to the north-east, a single vault to the south; a small fenced football
// pitch, clay tennis courts, the café under a dark red roof, gardens with summerhouses, rows of conifers, solar panels along the west.
// Plan off the satellite picture of 2026; looks from Street View of January and September 2024 and photographs.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, vault, walk } from "../grid.ts";
import { left, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { face, seen } from "./orta-walls.ts";

/** Read off the satellite picture, 7.2 pixels to the metre. */
const { at, plot, line } = plan(972.5, 2255.57, 7.177);
const CLOTH = 0xddcfb8, PEACH = 0xd6a47c, PALE = 0xf1ede4, TENT = 0xecebe7, STEEL = 0x8d979c, CLAY_ROOF = 0x8e3f42, WHITE = 0xf2f1ec;
const VAULTS = [plot(330, 535, 540, 425, 700, 740, 490, 848), plot(540, 425, 730, 325, 885, 635, 700, 740), plot(730, 325, 878, 252, 1032, 560, 885, 635), plot(300, 1022, 615, 862, 710, 1055, 400, 1218)];
const WHITEHALL = plot(882, 248, 1232, 72, 1352, 370, 1130, 450, 1122, 425, 1000, 505);
const CAFE = plot(632, 790, 708, 752, 785, 905, 708, 940), SHED = plot(890, 882, 1005, 808, 1046, 856, 942, 962);
const ROOMS = [plot(700, 750, 862, 668, 896, 716, 735, 800), plot(495, 850, 660, 768, 680, 802, 515, 884)];
const HUTS = [plot(815, 938, 892, 905, 928, 960, 848, 995), plot(620, 852, 655, 836, 690, 908, 655, 925)];
const CANOPY = plot(740, 795, 800, 768, 832, 858, 772, 885), PITCH = plot(110, 650, 320, 540, 495, 870, 285, 975), CLAY = plot(1020, 505, 1255, 392, 1340, 625, 1135, 730);
const zone = ccw([[961, 2162], [1018, 2193.5], [1110, 2241.5], [1142.5, 2258], [1176, 2213], [1160, 2148], [1110, 2117], [1075, 2096], [1017, 2063.5], [1009, 2070], [973, 2142]]);
const BUILT = [...VAULTS, WHITEHALL, CAFE, SHED, ...ROOMS, ...HUTS, CANOPY];

export const parkAntalya: Resort = {
  name: "Park Antalya Yasam ve Spor Merkezi", zone,
  courts: [
    { kind: "football", at: at(302, 757), u: [0.47, -0.88], l: 49, w: 31, fence: 4.5 },
    { kind: "tennis", at: at(1122, 604), u: [0.45, -0.89], l: 30, w: 14, round: C.CLAY, inner: C.CLAY }, { kind: "tennis", at: at(1232, 552), u: [0.45, -0.89], l: 30, w: 14, round: C.CLAY, inner: C.CLAY },
  ],
  edges: [
    { l: [[962, 2160], [1018, 2192.5], [1110, 2240.5], [1142, 2257], [1175, 2212.5], [1159.5, 2148.5], [1110, 2118], [1086, 2103.5]], kind: "fence", h: 1.8, c: 0x4f6e58 },
    { l: [[1074, 2097], [1018, 2065], [1010, 2071], [974, 2141], [962, 2160]], kind: "fence", h: 1.8, c: 0x4f6e58 },
    { l: line(40, 620, 300, 490), kind: "fence", h: 4, c: 0x6f7a78 }, { l: line(95, 640, 270, 990), kind: "wall", h: 0.8, c: 0xb8a692 },
    { l: line(880, 1025, 1000, 965, 1180, 860, 1290, 780), kind: "hedge", h: 2, w: 1.4 },
  ],
  lots: [{ l: line(610, 1135, 770, 1048), full: 0.7 }],
  lamps: [line(720, 900, 800, 1040), line(880, 700, 1010, 870)],
  tree: (x, y, r, k) => (BUILT.some(p => inside(offset(p, 1), x, y)) || inside(PITCH, x, y) || inside(CLAY, x, y) ? null : r < 1.5 ? "bush" : k < 0.45 ? "pine" : k < 0.55 ? "cypress" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.PAVERS);
    // lawns: the garden between the halls and the street, along İbni Sina; bare earth along the west
    paint(plot(840, 690, 1020, 610, 1140, 725, 1180, 800, 900, 905, 860, 860), C.LAWN); paint(plot(40, 590, 890, 135, 900, 175, 600, 335, 330, 500, 100, 650, 60, 640), C.LAWN);
    paint(plot(1240, 50, 1300, 80, 1440, 340, 1430, 500, 1400, 420, 1340, 280), C.LAWN); paint(plot(20, 700, 110, 660, 300, 1010, 300, 1240, 190, 1100), C.EARTH);
    // the red brick way from the gate to the café and the halls
    way(line(960, 1010, 860, 960, 790, 900, 735, 830), 4, C.BRICKS); way(line(790, 900, 880, 850, 990, 790), 1.8, C.BRICKS); paint(plot(700, 940, 800, 900, 850, 1000, 760, 1050), C.BRICKS);
    paint(plot(1255, 390, 1300, 370, 1380, 430, 1350, 500), C.BRICKS);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, turn, person, bush } = s, g = (heightAt(1040, 2150) + heightAt(1090, 2190) + heightAt(1125, 2225) + heightAt(1045, 2100)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });

    /** A hall of cloth over steel arches: its curve, faint seams across it, striped ends, a low dark skirt. */
    const hall = (p: P[], eave: number, rise: number, cloth: number, stripe: number, seam: number) => {
      const T = g + eave, crest = vault(p, T, rise);
      prism(p, g - 1, T, { wall: Wall.PLAIN, roof: Roof.VAULT, wc: cloth === TENT ? TENT : PALE, rc: cloth, slope: rise, bright: true });
      // the axis of the vault: its longest side
      let u: P = [1, 0], far = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > far) { far = l; u = unit(a, b); } });
      const n = left(u), m: P = [p.reduce((t, q) => t + q[0], 0) / p.length, p.reduce((t, q) => t + q[1], 0) / p.length], half = Math.max(...p.map(q => Math.abs((q[0] - m[0]) * n[0] + (q[1] - m[1]) * n[1])));
      for (let t = -far / 2 + 4; t < far / 2 - 2; t += 6.5) { let from: [number, number, number] | null = null; for (let k = -10; k <= 10; k++) { const o = (k / 10) * half * 0.97, q: P = [m[0] + u[0] * t + n[0] * o, m[1] + u[1] * t + n[1] * o]; if (!inside(p, ...q)) { from = null; continue; } const to: [number, number, number] = [q[0], q[1], crest(...q) - 0.12]; if (from) s.add({ k: "limb", from, to, r0: 0.55, r1: 0.55, c: seam, airy: true, dark: true }); from = to; } }
      // the ends that are seen, sewn from strips of two colours
      for (const e of seen(p, 12)) { if (Math.abs(e.d[0] * u[0] + e.d[1] * u[1]) > 0.5) { box(...e.q(e.l / 2, 0.1), e.d, e.l, 0.2, g, g + 2.6, plain(0x5b6670)); continue; }
        const w = 2.6, k = Math.floor(e.l / w), off = (e.l - k * w) / 2; for (let i = 0; i < k; i += 2) { const t = off + (i + 0.5) * w, top = Math.min(crest(...e.q(t - w / 2, 0)), crest(...e.q(t + w / 2, 0))); box(...e.q(t, 0.12), e.d, w, 0.2, g + 2.6, top, plain(stripe, stripe, { bright: true })); }
        box(...e.q(e.l / 2, 0.14), e.d, e.l, 0.22, g, g + 2.6, plain(0x6d7880)); for (let t = 1.5; t < e.l; t += 3) box(...e.q(t, 0.3), e.d, 0.14, 0.12, g, g + 2.6, plain(0xd9dcdb)); }
      return { u, n, m, crest };
    };
    for (const [i, p] of VAULTS.entries()) {
      const h = hall(p, 3.4, 0.45, i === 2 ? 0xe3d7c2 : CLOTH, PEACH, 0xd9b595), top = h.crest(...h.m);
      if (i !== 2) box(...h.m, h.u, 36, 1.3, top - 0.3, top + 0.35, plain(PALE));   // the ridge vent
      if (i === 1) for (let t = -10; t <= 12; t += 3.2) box(h.m[0] + h.u[0] * t + h.n[0] * 3.4, h.m[1] + h.u[1] * t + h.n[1] * 3.4, h.n, 4.6, 2.2, top - 0.9, top - 0.05, plain(PALE));
    }
    hall(WHITEHALL, 4.6, 0.24, TENT, 0xd9d8d3, 0xd5d6d4);
    // the academy of football over the eastern end of the first vault
    { const e = face(at(490, 848), at(700, 740)); box(...e.q(e.l * 0.34, 0.5), e.d, 18, 0.16, g + 3.4, g + 6, plain(0x23355e, 0x23355e, { bright: true, sign: { text: "PARK ANTALYA", colours: [0xffffff], cell: 0.34, rise: 0.4, left: 1, up: 0.3 } })); }

    // ---- the café under its dark red roof, the offices and the low rooms round it, the white pavilion, the shed of sheet
    prism(CAFE, g - 1, g + 4.2, plain(0x9a6a42, 0x7a5236)); prism(offset(CAFE, 0.6), g + 4.2, g + 4.5, { roof: Roof.HIP, slope: 0.34, wc: 0x6a4434, rc: CLAY_ROOF });
    for (const e of seen(CAFE)) for (let t = 1.2; t < e.l - 0.8; t += 2.4) box(...e.q(t, 0.1), e.d, 1.7, 0.12, g + 0.6, g + 3, plain(0x3b4650, 0x3b4650, { neon: 0xffd9a0 }));
    for (const [i, p] of ROOMS.entries()) { prism(p, g - 1, g + [4, 3.2][i], plain(WHITE, 0xdad8d0, { roof: Roof.FLAT })); for (const e of seen(p)) for (let t = 1.4; t < e.l - 0.8; t += 2.8) box(...e.q(t, 0.1), e.d, 1.6, 0.12, g + 1.1, g + 2.6, plain(0x44586a, 0x44586a, { neon: hash(Math.round(t), i, 5001) < 0.4 ? 0xffd48a : undefined })); }
    for (let t = 0; t < 9; t += 1.2) box(...at(742 + t * 9, 770 - t * 4.6), [0.47, -0.88], 6, 0.7, g + 4, g + 4.3, plain(0x7d8488, 0xaab2b6));
    for (const [i, p] of HUTS.entries()) { prism(p, g - 1, g + 3, plain(i ? PALE : 0x9a6a42, 0xd9d6cc)); prism(offset(p, 0.3), g + 3, g + 3.25, { roof: Roof.HIP, slope: 0.35, wc: 0x6a4434, rc: i ? 0xe4e2da : CLAY_ROOF }); }
    for (const q of CANOPY) rod(q, g, q, g + 3.2, 0.12, WHITE); prism(CANOPY, g + 3.2, g + 3.4, { roof: Roof.HIP, slope: 0.25, wc: WHITE, rc: 0xf6f5f0 });
    prism(SHED, g - 1, g + 4.2, { wall: Wall.PLAIN, roof: Roof.METAL, wc: WHITE, rc: 0xd9dcdb }); for (const e of seen(SHED)) box(...e.q(e.l / 2, 0.1), e.d, e.l - 2, 0.12, g + 1.2, g + 2.8, plain(0x59707e));
    prism(plot(1025, 610, 1050, 590, 1076, 628, 1050, 648), g + 2.8, g + 3, { roof: Roof.HIP, slope: 0.7, wc: WHITE, rc: WHITE });

    // ---- the garden's summerhouses and tables, the pitch's floodlights, the benches of the courts
    for (const [x, y] of [[900, 730], [950, 706], [1000, 682], [920, 770], [975, 745], [1035, 718]]) { const q = at(x, y), z = heightAt(...q); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + e, q[1] + f], z, [q[0] + e, q[1] + f], z + 2.2, 0.08, 0x7a5236); box(...q, [0.89, 0.45], 2.8, 2.8, z + 2.2, z + 2.4, { roof: Roof.HIP, slope: 0.6, wc: 0x8a5a3a, rc: 0xb59468 }); }
    for (const [x, y] of [[120, 655], [220, 603], [315, 550], [285, 970], [388, 918], [490, 866]]) { const q = at(x, y), z = heightAt(...q); turn(...q, [[z, 0.22], [z + 9, 0.14]], STEEL); box(...q, [0.88, 0.47], 1.4, 0.5, z + 9, z + 9.6, plain(0xf4f4f0, 0xf4f4f0, { neon: 0xf4f8ff })); }
    for (let k = 0; k < 10; k++) person(...at(180 + hash(k, 5002) * 230, 660 + hash(k, 5003) * 240), 5010 + k);
    // ---- the panels in rows along the western fence
    { const a = at(52, 705), b = at(225, 1050), d = unit(a, b), n = left(d), l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 1; t < l; t += 2.3) for (const o of [0, 4.4, 8.8]) { const q: P = [a[0] + d[0] * t + n[0] * o, a[1] + d[1] * t + n[1] * o]; if (inside(offset(zone, -1), ...q) && !inside(offset(PITCH, 2), ...q)) { box(...q, d, 2, 1.7, g + 0.5, g + 0.8, plain(0x8d979c, 0x2b3a55)); box(...q, d, 0.2, 0.2, g, g + 0.5, plain(STEEL)); } } }
    // ---- the row of conifers along İbni Sina, the gate with its arch on the eastern street
    walk(line(70, 600, 330, 465, 600, 320, 880, 170), 4, 1, (x, y, _dx, _dy, at) => s.tree([x, y], 1.6 + hash(Math.round(at), 5004) * 0.6, hash(Math.round(at), 5005) < 0.6 ? "pine" : "cypress", Math.round(at * 3), 5 + hash(Math.round(at), 5006) * 2));
    { const a = at(948, 1015), b = at(1000, 988), d = unit(a, b); for (const q of [a, b]) box(...q, d, 0.8, 0.8, g - 0.5, g + 4.4, plain(0xd9d3c6)); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d, Math.hypot(b[0] - a[0], b[1] - a[1]) + 1.6, 0.7, g + 4.4, g + 5.6, plain(0x2f6a50, 0x3f8a66)); s.board((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1, g + 5.6, "PARK ANTALYA", 1.2, 0x2f6a50, 0xf6f4ee); }
    for (let k = 0; k < 12; k++) bush(...at(860 + hash(k, 5007) * 250, 690 + hash(k, 5008) * 180), 0.8, 5020 + k);
  },
};
