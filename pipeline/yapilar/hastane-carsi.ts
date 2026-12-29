// Three small business blocks of two storeys on the southern side of Hastane Caddesi, opposite the Kepez hospital: the cream and pink
// block with the gym and the printers under its white roof of roof lights; the white one with the medical shops, two halves with a light
// well between them; İbrahim Çavuş İş Merkezi in brown brick piers, its döner shop and pharmacy. Paved forecourts to the street, a bus
// shelter, and behind them the fenced empty lot the neighbours park on.
// Measured on OpenStreetMap, satellite pictures of 2026, Street View of March and September 2024.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { glaze } from "./kuzey-glaze.ts";

/** Along the street (to the east-north-east) and back from it (south-south-east). */
const A: P = [0.877, 0.481], D: P = [0.481, -0.877];
const O: P = [-844.7, 5466.1];
const at = (u: number, d: number): P => [O[0] + A[0] * u + D[0] * d, O[1] + A[1] * u + D[1] * d];
const R = (u0: number, u1: number, d0: number, d1: number): P[] => ccw([at(u0, d0), at(u1, d0), at(u1, d1), at(u0, d1)]);

const WEST: P[] = ccw([[-850.4, 5464.4], [-830.1, 5425.7], [-843.3, 5418.8], [-854.5, 5440.2], [-850.5, 5442.3], [-852.6, 5446.3], [-857.4, 5443.7], [-864.3, 5457.1]]);
const CAVUS: P[] = ccw([[-816.6, 5479.8], [-810.4, 5463.7], [-804.3, 5466.1], [-805.7, 5469.7], [-798.8, 5472.4], [-797.3, 5468.5], [-790.2, 5471.3], [-796.6, 5487.6]]);
const ZONE = ccw([[-867, 5468], [-868.5, 5456], [-847.5, 5417], [-838, 5411], [-812, 5405], [-794, 5416], [-794, 5429], [-806, 5440], [-806, 5461.5], [-787, 5470], [-795, 5492], [-816, 5491.5]]);
const HOUSES = [WEST, CAVUS, R(0, 22.2, 0, 36.6)];

export const hastaneCarsi: Resort = {
  name: "Hastane Caddesi is bloklari", zone: ZONE,
  decks: [{ p: R(-26, 52, -18, 66), out: 4 }],
  tree(x, y, _r, k) { return HOUSES.some(p => inside(p, x, y)) ? null : k < 0.4 ? "bush" : null; },

  ground({ paint }) {
    paint(ZONE, C.PAVERS);
    paint(ccw([[-867, 5468], [-866, 5464], [-787, 5478], [-795, 5492], [-816, 5491.5]]), C.TERRACE);
    paint(ccw([[-838, 5411], [-812, 5405], [-794, 5416], [-794, 5429], [-806, 5440], [-806, 5452], [-826, 5434]]), C.SAND);
    paint(ccw([[-825, 5418], [-812, 5411], [-806, 5421], [-819, 5428]]), C.SOIL);
    paint(R(22.4, 26.2, 1, 36), C.CONCRETE); paint(R(-4, -0.2, 4, 30), C.CONCRETE);
  },

  shapes(s) {
    const { box, prism, rod, turn, rail, car, solar, heightAt, person, bush } = s, g = heightAt(...at(11, 20));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const unit = (p: P, q: P): [P, number] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [[(q[0] - p[0]) / l, (q[1] - p[1]) / l], l]; };
    /** A board with letters on the side from p to q, `t` metres along it, its foot at z. */
    const board = (p: P, q: P, t: number, z: number, text: string, ink: number, ground: number, size = 0.75) => { const [u] = unit(p, q), cell = size / PPM / u[0], rise = size / PPM / CP, w = wide(text) * cell + 0.6; box(p[0] + u[0] * t + u[1] * 0.3, p[1] + u[1] * t - u[0] * 0.3, u, w, 0.14, g + z, g + z + 6.2 * rise, flat(ground, ground, { bright: true, sign: { text, colours: [ink], cell, rise, left: 0.3, up: 0.6 * rise } })); };
    /** A coloured poster against the side from p to q. */
    const poster = (p: P, q: P, t: number, w: number, z0: number, z1: number, c: number) => { const [u] = unit(p, q); box(p[0] + u[0] * t + u[1] * 0.2, p[1] + u[1] * t - u[0] * 0.2, u, w, 0.12, g + z0, g + z1, flat(c, c, { bright: true })); };
    /** A two-storey shop block: shop windows below, a band, a storey of windows above, a parapet round a flat roof. */
    const block = (p: P[], h: number, wc: number, band: number, roof: number) => {
      prism(p, g - 1, g + h, flat(wc, roof));
      glaze(s, g, p, 0.25, 1, 0, 2.6, [0x2b3947, 0x3b4f61, 0x55707f], 2.1);
      glaze(s, g, p, 4.7, 1, 0, 1.7, [0x34495c, 0x49637a, 0x5e7a8c], 2.6);
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], [u, l] = unit(a, b); if (u[0] <= 0.05) continue; box((a[0] + b[0]) / 2 + u[1] * 0.18, (a[1] + b[1]) / 2 - u[0] * 0.18, u, l, 0.36, g + 3.2, g + 3.9, flat(band)); }
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], [u, l] = unit(a, b); box((a[0] + b[0]) / 2 - u[1] * 0.2, (a[1] + b[1]) / 2 + u[0] * 0.2, u, l, 0.4, g + h, g + h + 0.6, flat(wc, 0xf2f0ea)); }
    };

    // ---- the western block: cream with pink bands, a white roof dotted with roof lights
    block(WEST, 7.4, 0xf0e3d0, 0xd99c92, 0xe7e3d9);
    for (let d = 3; d < 42; d += 3.6) for (const u of [-13.2, -8.2]) { const q = at(u, d + 3); if (inside(offset(WEST, -1), ...q)) box(q[0], q[1], D, 1.2, 0.55, g + 7.4, g + 7.8, flat(0x84898d, 0x56616a)); }
    { const a: P = [-864.3, 5457.1], b: P = [-854.5, 5440.2], e: P = [-854.5, 5440.2], f: P = [-843.3, 5418.8];
      board(a, b, 6, 3.95, "ERD REKLAM", 0xf6f8fa, 0xbc2f2f); board(a, b, 15, 4.2, "OPTIK", 0xf6f8fa, 0x2c5fa8);
      board(e, f, 6, 3.95, "MATBAA", 0x2f3338, 0xf2f1ec); board(e, f, 16.5, 4.3, "EMLAK", 0xf2c14e, 0x2f3338);
      poster(e, f, 11.5, 2.6, 4.4, 6.6, 0x6fa3c8); poster(a, b, 11, 2.2, 4.4, 6.5, 0xd9b9a0); }

    // ---- the white block with the medical shops: two halves, a low link in the light well, the stair head on the southern roof
    block(R(0, 22.2, 0, 15.6), 8, 0xf4f3ee, 0xd8d6cf, 0xbdb9ae);
    block(R(0, 22.2, 19, 36.6), 8.2, 0xf4f3ee, 0xd8d6cf, 0xbab6aa);
    prism(R(0.6, 21.6, 15.6, 19), g - 1, g + 3.9, flat(0xe2e0d8, 0x6f7478));
    prism(R(9, 15, 27, 34), g + 8.2, g + 10.8, flat(0xf1efe8, 0xb7b3a8));
    for (const [u, d] of [[6, 22.5], [8.2, 22.5], [16.5, 24], [17.5, 26.5]]) box(...at(u, d), A, 1.2, 0.7, g + 8.2, g + 8.8, flat(0x8d8478, 0x6e665c));
    solar(R(8, 13, 22, 27), g + 8.2, A, 2.2);
    box(...at(3, 6), A, 2.6, 2, g + 8, g + 9, flat(0xd9d8d2, 0xc4c2ba));
    { const [a, b] = [at(0, 36.6), at(22.2, 36.6)]; for (let k = 0; k < 4; k++) poster(a, b, 3 + k * 5.2, 1.1, 5.2, 5.8, 0xe9ebec); board(a, b, 11, 3.95, "MEDIKAL", 0xf6f8fa, 0xb5332e); }

    // ---- İbrahim Çavuş İş Merkezi: brown brick piers and a brown parapet with its name, cream between; a cluttered roof
    block(CAVUS, 8, 0xeadbc2, 0x8c4a3a, 0xc9c4b8);
    for (let i = 0; i < CAVUS.length; i++) { const a = CAVUS[i], b = CAVUS[(i + 1) % CAVUS.length], [u, l] = unit(a, b);
      box((a[0] + b[0]) / 2 + u[1] * 0.14, (a[1] + b[1]) / 2 - u[0] * 0.14, u, l + 0.2, 0.3, g + 7, g + 8.75, flat(0x8a4636, 0xa35b48));
      if (u[0] <= 0.05) continue;
      for (let k = 0, n = Math.max(1, Math.round(l / 5)); k <= n; k++) { const t = 0.3 + (k / n) * (l - 0.6); box(a[0] + u[0] * t + u[1] * 0.3, a[1] + u[1] * t - u[0] * 0.3, u, 0.55, 0.3, g - 1, g + 8, flat(0x96503e)); } }
    { const [a, b] = [CAVUS[CAVUS.findIndex(p => p[0] === -816.6)], [-810.4, 5463.7] as P]; board(a, b, 5, 4.1, "ECZANE", 0xc8372d, 0xf4f4f0); board(a, b, 12, 3.6, "KINOS DONER", 0xf2c14e, 0x2f2a24); }
    { const [q, z] = [offset(CAVUS, -1.4), g + 8], xs = CAVUS.map(p => p[0]), ys = CAVUS.map(p => p[1]);
      for (let y = Math.min(...ys) + 1.5; y < Math.max(...ys); y += 2.6) for (let x = Math.min(...xs) + 1.5; x < Math.max(...xs); x += 2.8) {
        const h = hash(Math.round(x), Math.round(y), 731), px = x + hash(Math.round(y), Math.round(x), 732) * 0.9; if (h < 0.28 || !inside(q, px, y)) continue;
        if (h > 0.8) { box(px, y, A, 1.9, 1.2, z + 0.25, z + 0.6, flat(0x8d979c, 0x2b3a55)); box(px - D[0], y - D[1], A, 1.5, 0.6, z, z + 1.1, flat(0xe4e2da)); }
        else box(px, y, A, 0.7 + h, 0.6 + h * 0.6, z, z + 0.45 + h * 0.6, flat(0xd8d6ce, h > 0.55 ? 0x8f8a80 : 0xebe9e2));
      }
    }

    // ---- the forecourts: steps, planters, the döner man and his flag, café tables, the bus shelter
    for (const [u0, u1] of [[0.4, 21.8], [30, 47]]) box(...at((u0 + u1) / 2, -1.6), A, u1 - u0, 2.6, g - 1, g + 0.25, flat(0xcfc9bc, 0xddd7ca));
    for (const u of [2, 9, 16, 33, 43]) { box(...at(u, -4), A, 2.4, 0.9, g - 0.4, g + 0.45, flat(0xa9a296, 0x8c8478)); bush(...at(u, -4), 0.55, 7300 + u); }
    { const q = at(44, -7), z = heightAt(...q); turn(...q, [[z, 0.35], [z + 2.1, 0.3]], 0x8fc26a); turn(...q, [[z + 2.1, 0.45], [z + 2.9, 0.05]], 0xd9503a); }
    { const q = at(39, -6), z = heightAt(...q); rod(q, z, q, z + 4, 0.07, 0x6b7074); box(...q, A, 0.75, 0.12, z + 1.2, z + 3.9, flat(0xf0c030)); }
    for (const [u, d] of [[33, -2], [36, -2.4], [12, -2.2]]) { const q = at(u, d), z = g + 0.25; turn(...q, [[z + 0.7, 0.55], [z + 0.8, 0.55]], 0xf0efe9); person(q[0] + 0.9, q[1], 7310 + u); }
    { const q = at(28, -9), z = heightAt(...q); for (const e of [-2, 2]) rod(at(28 + e, -9.6), z - 0.2, at(28 + e, -9.6), z + 2.6, 0.08, 0x3d4247); box(...q, A, 4.8, 1.8, z + 2.6, z + 2.8, flat(0x3d4247, 0x53595f, { airy: true })); box(...at(28, -9.6), A, 4.6, 0.12, z + 0.4, z + 2.2, flat(0x9bb4c2, 0x9bb4c2, { airy: true })); }
    for (let k = 0; k < 5; k++) person(...at(4 + k * 9.5, -5.5 - (k % 2) * 2), 7320 + k);

    // ---- cars: a van and two on the dirt lot behind, a few along the side passages; the fence of the lot with its board
    car(-829, 5424, D, 7330, 0xe8e8ea); car(-820.5, 5418, D, 7331, 0x9aa0a6); car(-808, 5431.5, A, 7332, 0x33363c);
    car(...at(24.3, 8), D, 7333, 0xf2f2f4); car(...at(-2.2, 24), D, 7334);
    const fence: P[] = [[-837, 5412], [-812, 5406.5], [-795, 5416.5], [-794.5, 5428.5]];
    for (let i = 0; i + 1 < fence.length; i++) { const [u, l] = unit(fence[i], fence[i + 1]); for (let t = 0; t <= l; t += 2.5) { const q: P = [fence[i][0] + u[0] * t, fence[i][1] + u[1] * t], z = heightAt(...q); rod(q, z - 0.2, q, z + 1.6, 0.06, 0x6e4a36); } }
    rail(fence, 0x7a5540, 0.05);
    board(fence[0], fence[1], 12, 0.5, "FORTES", 0xc8372d, 0xf4f4f0);
  },
};
