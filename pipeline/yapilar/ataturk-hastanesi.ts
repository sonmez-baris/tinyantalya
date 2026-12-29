// Antalya Atatürk State Hospital between Güllük and Sokullu Caddesi, closed since the end of 2025 and waiting to be pulled down, but
// still standing (the demolition was put out to tender on 10 December 2026): the pink slab of thirteen storeys with its pale green
// piers, green steel fire stair and red name on top; the pink emergency wing with solar panels on its roof; the white C block with blue
// pilasters facing it across the ambulance drive; older cream blocks under tiles, sheds, and the garden. Its windows are dark at night.
// Plan off satellite pictures of 2026; walls from Street View of 2024 and news photographs of October 2026.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { left, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { type Face, face, seen } from "./orta-walls.ts";

/** The north half and the south half, each read off the satellite picture enlarged to 11.7 pixels to the metre. */
const north = plan(-1821.95, 870.68, 11.682), south = plan(-1845.06, 785.94, 11.682);
const PINK = 0xeaa39a, PIER = 0xc3cdb6, PALE = 0xdadccd, CREAM = 0xd5d6c4, WHITE = 0xeceae4, BLUE = 0xb2c3d2, PANE = 0x39464f, FRAME = 0xf2f0ea, TILE = 0xb9704f, METAL = 0xc9ccca;
/** Along the slab towards the north-east, and out of its long front. */
const U: P = [0.587, 0.81], V: P = [0.81, -0.587];
const TOWER: P[] = ccw([[-1782.4, 792.8], [-1769.4, 783.4], [-1738.1, 828.1], [-1750.4, 836.9]]);
const WING = south.plot(48, 603, 232, 370, 318, 215, 405, 265, 460, 215, 650, 445, 390, 842, 140, 700);
const CBLOCK = south.plot(856, 655, 1004, 766, 726, 1092, 608, 994);
const SHED = south.plot(833, 605, 915, 490, 1145, 665, 1040, 810), LEAN = south.plot(1052, 830, 1165, 672, 1228, 708, 1112, 888);
const LOWER = south.plot(560, 300, 602, 238, 592, 226, 690, 95, 740, 85, 760, 122, 842, 140, 846, 172, 960, 262, 800, 470, 690, 420);
const OLD = [north.plot(415, 320, 535, 170, 690, 275, 575, 425), north.plot(352, 520, 462, 382, 602, 476, 512, 650, 440, 640), north.plot(40, 760, 128, 660, 328, 540, 452, 640, 320, 862)];
const SQUARE = north.plot(790, 365, 980, 95, 1262, 295, 1076, 500);
const GREYSHED: P[] = ccw([[-1718.4, 831.4], [-1697.1, 860], [-1687.6, 853.4], [-1709.5, 824.9]]);
const BOXY = north.plot(192, 1145, 266, 1030, 362, 1086, 300, 1214);
const HOUSE = south.plot(1180, 310, 1300, 382, 1196, 530, 1075, 460), VILLA: P[] = ccw([[-1855.8, 761.5], [-1846.1, 754.5], [-1831.3, 769.5], [-1841, 776.5]]);
const RIBBED = [north.plot(940, 1030, 1175, 730, 1252, 786, 1018, 1088), north.plot(1018, 1088, 1252, 786, 1330, 842, 1100, 1150)];
const HUT: P[] = ccw([[-1869, 757], [-1861, 763], [-1856, 755], [-1864, 749]]);
const BUILDINGS = [TOWER, WING, CBLOCK, SHED, LEAN, LOWER, ...OLD, SQUARE, GREYSHED, BOXY, HOUSE, VILLA, HUT, ...RIBBED];

const zone = ccw([[-1872.5, 751.4], [-1768.1, 680.4], [-1678.7, 800.2], [-1664.8, 856.8], [-1668.2, 862.4], [-1689.8, 862.6], [-1777.2, 862.6], [-1790.6, 862.8]]);
/** The ambulance drive, from the gate on Güllük Caddesi to the foot of the slab. */
const DRIVE: P[] = [south.at(470, 1330), south.at(640, 860), south.at(690, 640), south.at(770, 480)];

export const ataturk: Resort = {
  name: "Antalya Ataturk Devlet Hastanesi", zone,
  lots: [{ l: [[-1796, 834], [-1783, 852]], full: 0.25 }, { l: [[-1781, 846], [-1767, 857]], full: 0.3 }],
  edges: [
    // the salmon plinth and its grey-green railing on Güllük Caddesi, broken at the gate; the builders' green screen on Sokullu Caddesi
    { l: [[-1871, 751], [-1812, 710.4]], kind: "wall", h: 0.8, c: 0xc47766 }, { l: [[-1871, 751], [-1812, 710.4]], kind: "fence", h: 2.2, c: 0x6f8a7c },
    { l: [[-1798, 701], [-1769, 681.6]], kind: "wall", h: 0.8, c: 0xc47766 }, { l: [[-1798, 701], [-1769, 681.6]], kind: "fence", h: 2.2, c: 0x6f8a7c },
    { l: [[-1767.4, 682], [-1679.6, 799.6], [-1665.8, 856]], kind: "wall", h: 1.9, c: 0x3f6e56, w: 0.2 },
    { l: [[-1788, 862], [-1704, 862]], kind: "fence", h: 1.8, c: 0x5b6167 },
  ],
  palms: [[-1738, 800], [-1727, 812], [-1716, 797], [-1709, 818], [-1731, 790], [-1700, 830], [-1806, 712], [-1747, 712]],
  tree: (x, y, r, k) => (BUILDINGS.some(p => inside(p, x, y)) || DRIVE.some(([a, b]) => Math.hypot(x - a, y - b) < 9) ? null : r < 1.4 ? "bush" : k < 0.24 ? "pine" : k < 0.3 ? "cypress" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.EARTH);
    // the garden towards Sokullu Caddesi, its paths; asphalt between the blocks
    paint(ccw([[-1760, 712], [-1686, 808], [-1668, 856], [-1690, 852], [-1712, 824], [-1736, 830], [-1752, 806], [-1738, 784], [-1730, 750]]), C.GARDEN);
    way([[-1752, 752], [-1724, 784], [-1716, 810], [-1700, 822]], 2.2, C.KORDON); way([[-1734, 776], [-1712, 776], [-1696, 800]], 1.8, C.KORDON);
    paint(ccw([[-1800, 700], [-1771, 686], [-1765, 706], [-1781, 722], [-1788, 712]]), C.PAVERS);
    way(DRIVE, 13, C.TARMAC); paint(south.plot(380, 850, 700, 450, 880, 520, 620, 960), C.TARMAC);
    paint(ccw([[-1808, 790], [-1790, 815], [-1762, 850], [-1752, 861], [-1789, 861], [-1800, 848], [-1826, 808]]), C.TARMAC); paint(north.plot(640, 300, 800, 100, 900, 40, 760, 330, 560, 560), C.TARMAC);
    paint(ccw([[-1871, 752], [-1840, 732], [-1808, 764], [-1826, 790]]), C.GARDEN);
    // the yellow arrows of the ambulances, the red bay before the doors
    for (const [t, u] of [[0.14, -2.6], [0.3, 2.4], [0.46, -2.6]]) { const a = DRIVE[0], b = DRIVE[1], d = unit(a, b), n = left(d), q: P = [a[0] + (b[0] - a[0]) * t + n[0] * u, a[1] + (b[1] - a[1]) * t + n[1] * u]; way([q, [q[0] + d[0] * 3.6, q[1] + d[1] * 3.6]], 0.45, C.AMBER); way([[q[0] + d[0] * 2.4 + n[0] * 1, q[1] + d[1] * 2.4 + n[1] * 1], [q[0] + d[0] * 3.8, q[1] + d[1] * 3.8], [q[0] + d[0] * 2.4 - n[0] * 1, q[1] + d[1] * 2.4 - n[1] * 1]], 0.4, C.AMBER); }
    way([south.at(652, 640), south.at(560, 790)], 1.2, C.SIGNAL);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, canopy, car, hedge, solar, turn } = s, g = (heightAt(-1795, 730) + heightAt(-1770, 800) + heightAt(-1740, 835) + heightAt(-1720, 850)) / 4;
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** Rows of dark windows in white frames along every face seen: none light up, the hospital is empty. */
    const panes = (p: P[], floors: number, rise: number, bay: number, w: number, h: number, sill = 1) => { for (const e of seen(p, 3)) { const n = Math.floor((e.l - 0.8) / bay), off = (e.l - n * bay) / 2; for (let k = 0; k < n; k++) for (let f = 0; f < floors; f++) { const t = off + (k + 0.5) * bay, z = g + f * rise + sill; box(...e.q(t, 0.06), e.d, w + 0.34, 0.12, z - 0.17, z + h + 0.17, plain(FRAME)); box(...e.q(t, 0.14), e.d, w, 0.1, z, z + h, plain(hash(k, f, 2601) < 0.2 ? 0x5a6c78 : PANE)); } } };
    /** A strip along the outside of a wall. */
    const band = (e: Face, z0: number, z1: number, out: number, wc: number) => box(...e.q(e.l / 2, out / 2), e.d, e.l, out, z0, z1, plain(wc));

    // ---- the slab: pink walls, a grid of windows, pale green piers that run its whole height
    const T = g + 42;
    prism(TOWER, g - 1, T, plain(PINK, 0xc9c6ba, { bright: true }));
    { const e = face(TOWER.find(p => p[0] === -1769.4)!, TOWER.find(p => p[0] === -1738.1)!);
      for (let f = 0; f < 13; f++) for (let k = 0; k < 16; k++) { const t = 4.6 + k * 2.9 + Math.floor(k / 2) * 0.55, z = g + f * 3.15 + 1; box(...e.q(t, 0.06), e.d, 1.55, 0.12, z - 0.12, z + 1.72, plain(FRAME)); box(...e.q(t, 0.14), e.d, 1.25, 0.1, z, z + 1.6, plain(hash(k, f, 2602) < 0.2 ? 0x61737f : PANE)); if (hash(k, f, 2603) < 0.09) box(...e.q(t + 1.2, 0.3), e.d, 0.8, 0.5, z - 0.2, z + 0.4, plain(0xe0e3e1, 0xf4f5f3)); }
      for (const t of [1.5, e.l - 1.4]) box(...e.q(t, 0.3), e.d, 3, 0.6, g - 1, T + 1, plain(PIER, PALE));
      for (let k = 1; k < 8; k++) box(...e.q(4.6 + k * 6.35 - 1.75, 0.22), e.d, 0.55, 0.45, g - 1, T, plain(PIER)); }
    { const e = face(TOWER.find(p => p[0] === -1782.4)!, TOWER.find(p => p[0] === -1769.4)!);
      for (let f = 0; f < 13; f++) for (let k = 0; k < 4; k++) { const t = 3.9 + k * 1.95, z = g + f * 3.15 + 1.1; box(...e.q(t, 0.06), e.d, 1.45, 0.12, z - 0.14, z + 1.74, plain(FRAME)); box(...e.q(t, 0.14), e.d, 1.15, 0.1, z, z + 1.6, plain(hash(k, f, 2604) < 0.2 ? 0x61737f : PANE)); }
      box(...e.q(1.4, 0.4), e.d, 2.8, 0.8, g - 1, T + 2.6, plain(PALE, 0xeeefe6)); box(...e.q(11.3, 0.2), e.d, 0.8, 0.4, g - 1, T, plain(PIER));
      // the fire stair of green steel at the southern corner: posts, a landing and a flight to every floor
      const st = (t: number, out: number) => e.q(e.l - 3.6 + t, out);
      for (const t of [0.1, 3.5]) for (const o of [0.3, 3]) rod(st(t, o), g, st(t, o), T + 1, 0.14, 0x4f9a86);
      for (let f = 0; f <= 13; f++) { const z = g + f * 3.15; box(...st(1.8, 1.65), e.d, 3.6, 2.9, z - 0.16, z, plain(0x8cc0ae, 0xa9d2c2)); rod(st(0.1, 3), z + 1, st(3.5, 3), z + 1, 0.07, 0x4f9a86); if (f < 13) rod(st(f % 2 ? 3.4 : 0.2, 3), z, st(f % 2 ? 0.2 : 3.4, 3), z + 3.15, 0.2, 0x6fae9a); } }
    for (const [i, a] of TOWER.entries()) { const e = face(a, TOWER[(i + 1) % 4]); box(...e.q(e.l / 2, -0.2), e.d, e.l, 0.4, T, T + 1.1, plain(PALE, 0xf0f1e8)); }
    // the stair and lift heads, the machines, the frame of panels on the roof
    { const at = (t: number, v: number): P => [-1775.9 + U[0] * t + V[0] * v, 788.1 + U[1] * t + V[1] * v];
      box(...at(6, -1), U, 7, 9, T, T + 4.6, plain(PALE, 0xcfcab9)); box(...at(30, -2), U, 6, 7, T, T + 3.4, plain(PINK, TILE)); box(...at(48, 0), U, 5, 6, T, T + 2.6, plain(PALE, 0xcfcab9));
      for (let k = 0; k < 6; k++) for (let j = -1; j <= 1; j++) box(...at(13 + k * 2.5, j * 3.6), U, 2, 3, T + 0.3, T + 0.7, plain(0x8f979a, 0xb4bcbf));
      for (let k = 0; k < 7; k++) box(...at(36 + hash(k, 2605) * 9, (hash(k, 2606) - 0.5) * 10), U, 1.6, 1.2, T, T + 1.2, plain(0xb9bec1, 0xdfe2e2)); }
    // the name in red on top of the long front and of the end
    for (const [a, b, size] of [[TOWER.find(p => p[0] === -1769.4)!, TOWER.find(p => p[0] === -1738.1)!, 0.36], [TOWER.find(p => p[0] === -1782.4)!, TOWER.find(p => p[0] === -1769.4)!, 0.12]] as [P, P, number][]) {
      const e = face(a, b), text = size > 0.2 ? "ATATURK DEVLET HASTANESI" : "DEVLET HASTANESI", l = (wide(text) + 3) * size;
      box(...e.q(e.l / 2, 0.5), e.d, l, 0.2, T + 0.5, T + 0.8 + size * 6.6, plain(0xf4f1ea, 0xf4f1ea, { bright: true, sign: { text, colours: [0xc22a2a], cell: size, rise: size * 1.1, left: size * 1.5, up: 0.25 } }));
    }

    // ---- the emergency wing: salmon pink, a pale green cornice with a rail, panels in rows over the roof
    const W = g + 12.2;
    prism(WING, g - 1, W, plain(PINK, 0xbfbab0, { bright: true })); panes(WING, 3, 3.6, 3.7, 1.1, 1.65, 1.2);
    for (const e of seen(WING, 3)) { band(e, W - 1.1, W, 0.5, PIER); for (let t = 0; t <= e.l; t += 1.8) rod(e.q(t, 0.2), W, e.q(t, 0.2), W + 1.1, 0.08, 0x6d7a78); rod(e.q(0, 0.2), W + 1.1, e.q(e.l, 0.2), W + 1.1, 0.06, 0x6d7a78); }
    for (let v = -26; v < 30; v += 2.5) for (let t = -28; t < 28; t += 1.7) { const q: P = [-1821 + 0.96 * t - 0.27 * v, 741 + 0.27 * t + 0.96 * v]; if ([[1.2, 0.9], [-1.2, -0.9], [1.2, -0.9], [-1.2, 0.9]].every(([a, b]) => inside(WING, q[0] + a, q[1] + b))) box(...q, [0.96, 0.27], 1.55, 1.25, W + 0.3, W + 0.6, plain(0x6f767b, hash(Math.round(t * 9), Math.round(v), 2607) < 0.25 ? 0x8d969c : 0xaab2b6)); }
    box(...south.at(225, 450), [0.6, 0.8], 5.5, 8, W, W + 2.6, plain(PINK, 0xc9c2b2));
    { const e = face(south.at(390, 842), south.at(650, 445)), name = "ATATURK DEVLET HASTANESI";   // the front on the drive
      box(...e.q(e.l * 0.54, 0.4), e.d, (wide(name) + 2) * 0.24, 0.16, g + 6.7, g + 8.3, plain(PINK, PINK, { bright: true, sign: { text: name, colours: [0xffffff], cell: 0.24, rise: 0.25, left: 0.24, up: 0.18 } }));
      box(...e.q(e.l * 0.54 - 16, 0.45), e.d, 1.7, 0.16, g + 6.7, g + 8.3, plain(0xf4f4f0)); box(...e.q(e.l * 0.54 - 16, 0.55), e.d, 0.8, 0.1, g + 7.1, g + 7.9, plain(0xc22a2a));
      box(...e.q(e.l * 0.2, 0.45), e.d, 5.4, 0.16, g + 3.5, g + 4.9, plain(0xf6f4ee, 0xf6f4ee, { bright: true, sign: { text: "ACIL SERVIS", colours: [0xc22a2a], cell: 0.115, rise: 0.18, left: 0.25, up: 0.25 } }));
      box(...e.q(e.l / 2, 0.2), e.d, e.l - 1, 0.2, g, g + 3.2, plain(0x2f3b42));
      for (let t = 1; t < e.l; t += 2.4) box(...e.q(t, 0.34), e.d, 0.16, 0.1, g, g + 3.2, plain(FRAME));
      // the arched canopy of ribbed sheet over the doors
      prism(ccw([e.q(e.l * 0.3, 0), e.q(e.l * 0.3, 5.4), e.q(e.l * 0.86, 5.4), e.q(e.l * 0.86, 0)]), g + 3.3, g + 3.55, { roof: Roof.VAULT, slope: 0.3, wc: 0x8d979c, rc: METAL, airy: true });
      for (let t = e.l * 0.32; t < e.l * 0.86; t += 4) rod(e.q(t, 5.2), g, e.q(t, 5.2), g + 3.4, 0.14, 0x8d979c); }

    // ---- the C block across the drive: white, pale blue pilasters, long windows, a roof of tiles
    { const h = g + 12.8; prism(CBLOCK, g - 1, h, plain(WHITE)); prism(CBLOCK, h, h + 0.4, { roof: Roof.HIP, slope: 0.34, wc: 0x6d625c, rc: TILE });
      for (const e of seen(CBLOCK, 3)) { const n = Math.max(1, Math.round(e.l / 4.2)), bw = e.l / n; for (let k = 0; k <= n; k++) box(...e.q(Math.min(e.l - 0.2, Math.max(0.2, k * bw)), 0.2), e.d, 0.45, 0.4, g - 1, h, plain(BLUE)); for (let k = 0; k < n; k++) for (let f = 0; f < 4; f++) { const z = g + f * 3.15 + 1.1; box(...e.q((k + 0.5) * bw, 0.08), e.d, bw - 1, 0.12, z - 0.14, z + 1.7, plain(FRAME)); box(...e.q((k + 0.5) * bw, 0.16), e.d, bw - 1.35, 0.1, z, z + 1.55, plain(PANE)); box(...e.q((k + 0.5) * bw, 0.22), e.d, 0.12, 0.1, z, z + 1.55, plain(FRAME)); } } }
    // ---- the low ward at its end with its sheet roofs, and the sign of the block
    prism(SHED, g - 1, g + 4.2, { wall: Wall.PLAIN, roof: Roof.METAL, wc: WHITE, rc: 0xd2d4d0 }); panes(SHED, 1, 3, 2.6, 1.2, 1.5); prism(LEAN, g - 1, g + 3.4, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xd9d4c6, rc: 0xbfc2c0 }); panes(LEAN, 1, 3, 2.6, 1.2, 1.3);
    { const e = seen(LEAN, 3)[0]; if (e) box(...e.q(e.l / 2, 0.4), e.d, 4.4, 0.16, g + 2.6, g + 3.6, plain(0xf4f4f0, 0xf4f4f0, { bright: true, sign: { text: "C BLOK", colours: [0x8a1f2c], cell: 0.16, rise: 0.15, left: 0.4, up: 0.15 } })); }
    // ---- the block at the foot of the slab, flat-roofed, with notched corners
    prism(LOWER, g - 1, g + 7.6, plain(PALE, 0xc7bfae, { roof: Roof.FLAT })); panes(LOWER, 2, 3.4, 3, 1.4, 1.7);
    box(...south.at(760, 190), [0.6, 0.8], 2.4, 3.4, g + 7.6, g + 9.4, plain(PALE, 0xb9b2a2)); prism(BOXY, g - 1, g + 8.6, plain(PIER, 0xcdc7b6)); panes(BOXY, 2, 3.4, 2.8, 1.2, 1.7);
    for (const t of [0.34, 0.66]) { const a = BOXY[0], b = BOXY[2]; box(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, [0.6, 0.8], 9, 0.5, g + 8.6, g + 9, plain(0x8d7a6a)); }

    // ---- the older blocks in cream and pale green under hipped roofs of tiles
    for (const [i, p] of OLD.entries()) { const h = g + [12.4, 13.2, 11.6][i]; prism(p, g - 1, h, plain([CREAM, PALE, CREAM][i])); prism(p, h, h + 0.35, { roof: Roof.HIP, slope: 0.36, wc: 0x8a8278, rc: TILE }); panes(p, 3, 3.6, 3, 1.3, 1.9, 1.2); for (const e of seen(p, 3)) band(e, g + 4.3, g + 4.6, 0.3, PIER); }
    box(...north.at(270, 720), [0.77, 0.64], 17, 3, g + 14.4, g + 15.4, plain(0xb9bec1, 0xe6e8e6)); for (const [x, y] of [[456, 505], [470, 525]]) box(...north.at(x, y), [0.77, 0.64], 1, 1, g + 14.8, g + 16.6, plain(0xb59a86, 0x8a6a5a));
    prism(north.plot(652, 248, 702, 176, 762, 192, 704, 300), g - 1, g + 4.5, plain(0x8f9290, 0x7d7f7e));
    { const h = g + 10.4; prism(SQUARE, g - 1, h, plain(CREAM)); prism(SQUARE, h, h + 0.35, { roof: Roof.HIP, slope: 0.34, wc: 0x8a8278, rc: TILE }); panes(SQUARE, 3, 3.2, 3, 1.5, 1.7);
      for (const [x, y] of [[1040, 245], [1020, 335]]) box(...north.at(x, y), [0.77, 0.64], 1.2, 1.2, h + 2.4, h + 3.8, plain(0x8a6a5a, 0x6d5a50)); }
    // ---- sheds: the long ribbed gable towards the garden, the grey one by the north fence
    { const he = g + 5.6, rise = 0.28, a = north.at(940, 1030), r0 = north.at(1018, 1088), r1 = north.at(1252, 786), c = north.at(1100, 1150);
      for (const [p, e0, e1] of [[RIBBED[0], a, north.at(1175, 730)], [RIBBED[1], north.at(1330, 842), c]] as [P[], P, P][]) {
        const d = unit(e0, e1), m: P = [(r0[0] + r1[0]) / 2, (r0[1] + r1[1]) / 2], k = left(d), sg = (m[0] - e0[0]) * k[0] + (m[1] - e0[1]) * k[1] > 0 ? 1 : -1, n: P = [k[0] * sg, k[1] * sg];
        prism(p, g - 1, he + 3, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: PALE, rc: 0xd0d0c8, plane: [n[0] * rise, n[1] * rise, he - rise * (e0[0] * n[0] + e0[1] * n[1])] });
      } panes(north.plot(940, 1030, 1175, 730, 1330, 842, 1100, 1150), 1, 3, 3.2, 1.6, 1.8, 1.4); }
    prism(GREYSHED, g - 1, g + 5, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xdcdad0, rc: 0xbcc0be }); panes(GREYSHED, 1, 3, 2.8, 1.4, 1.6);
    for (const [p, h, wc] of [[HOUSE, 3.6, 0xc9a58c], [VILLA, 4, 0xd9c3a0], [HUT, 3.2, 0x9a9c98]] as [P[], number, number][]) { prism(p, g - 1, g + h, plain(wc)); prism(p, g + h, g + h + 0.3, { roof: Roof.HIP, slope: 0.4, wc: 0x6d5a50, rc: p === HOUSE ? 0x8f5248 : p === HUT ? 0x8b8f8c : TILE }); panes(p, 1, 3, 2.8, 1, 1.3); }

    // ---- the drive: the white tent roof at its end, the ribbed awning beside the wing, the gate on Güllük Caddesi, shut off with cones and tape
    { const p = south.plot(540, 640, 616, 524, 734, 604, 648, 720); prism(p, g + 4.4, g + 4.6, { roof: Roof.HIP, slope: 0.34, wc: 0xdfe3e2, rc: 0xe9eeee, airy: true }); for (const q of p) rod(q, g, q, g + 4.5, 0.16, 0xb9bec1); }
    canopy(south.plot(450, 772, 532, 646, 586, 676, 502, 802), 3.6, 0x9aa0a4, { roof: Roof.METAL }, 0x8d979c);
    { const a: P = [-1812, 710.4], b: P = [-1798, 701], d = unit(a, b);
      for (const q of [a, b]) { box(...q, d, 1.3, 1.3, g - 0.6, g + 3.4, { wall: Wall.STONE, wc: 0xb0624c, rc: 0xc98a70 }); box(...q, d, 1.6, 1.6, g + 3.4, g + 3.7, plain(0xd9d3c6)); }
      const q: P = [-1797.4, 703]; rod(q, g, q, g + 5, 0.12, 0x8d979c); box(...q, [1, 0], 3, 0.2, g + 3.6, g + 5.2, plain(0xf6f4ee, 0xf6f4ee, { bright: true, sign: { text: "ACIL", colours: [0xc22a2a], cell: 0.18, rise: 0.22, left: 0.3, up: 0.25 } }));
      for (let k = 0; k <= 6; k++) { const c: P = [a[0] + (b[0] - a[0]) * (k / 6) + 0.6, a[1] + (b[1] - a[1]) * (k / 6) + 0.9], z = heightAt(...c); turn(...c, [[z, 0.32], [z + 0.2, 0.2], [z + 0.9, 0.06]], 0xe0662c); if (k < 6) rod(c, z + 0.7, [c[0] + (b[0] - a[0]) / 6, c[1] + (b[1] - a[1]) / 6], z + 0.7, 0.05, 0xd23b2e); } }
    // the kiosk at the northern way in, a few cars left behind, hedges along the garden
    { const q: P = [-1800, 858], z = heightAt(...q); box(...q, [1, 0], 5.6, 3.6, z - 0.4, z + 3, { wall: Wall.GLASS, wc: 0x9fb0b8, rc: 0xc8342b, floor: 3 }); box(...q, [1, 0], 6.4, 4.4, z + 3, z + 3.7, plain(0xc8342b, 0xd9483c)); }
    for (const [x, y] of [[1055, 770], [1105, 700]]) car(...south.at(x - 560, y + 180), [0.6, 0.8], 2608 + x);
    hedge([[-1759, 716], [-1712, 778]], 0.8, 1.2, 2609); hedge([[-1808, 714], [-1824, 725], [-1846, 740]], 0.9, 1.4, 2610);
    solar(south.plot(175, 455, 285, 390, 330, 455, 225, 540), W + 2.6, [0.6, 0.8]);
  },
};
