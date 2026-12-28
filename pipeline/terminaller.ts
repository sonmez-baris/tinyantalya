// The airport's buildings, as they stand in autumn 2026: Terminal 2 with its new pier under solar panels, the enlarged domestic
// terminal, Terminal 1 (shut since October 2025), the car park with a heliport on its roof, the control tower going up. Outlines
// are OpenStreetMap's where it has them, the rest was read off satellite images; heights and fronts are from photographs.
import { builder, type Kit } from "./build.ts";
import type { P } from "./geo.ts";
import { area, centroid, disc, hash, inside, lengthOf, offset, slice, walk } from "./grid.ts";
import { type Aero, type Green, inField, N, near, gates, square, U } from "./havalimani.ts";
import { car as carShapes, PAINT, pick } from "./props.ts";
import { C, type Known, type Prism, Roof, Wall } from "./shapes.ts";
import { wheels } from "./ucak.ts";

const T1 = 118694333, T2 = 118694334, DOMESTIC = 161891639, WING = 1319605105, GARAGE = 1380100958, TOWER = 431358826, CIP = 1374488940;
const STATION = 311088613, ENTRY = 311088614, CARGO = 1319605121, CARGO_ROOF = 1550416057, LONG_ROOF = 431358877, GATE = 125356397, MOSQUE = 1550416051, POLICE = 431354139;
/** Roofs over a road or a yard, open at the sides. */
const OPEN = [431354110, 431354115];
export const REPLACED_AIRPORT = [...OPEN, T1, T2, DOMESTIC, WING, GARAGE, TOWER, CIP, STATION, ENTRY, CARGO, CARGO_ROOF, LONG_ROOF, GATE, MOSQUE, 1374488955, 1312099856, 1312099855, 1384587173, 431354112, 431354113, 431354111, 431358841, 431354107, 215606027, 431358873, 431358856];
const OFFICE = { wall: Wall.RIBBON, wc: 0xf2efe8, rc: 0xe3dfd6, roof: Roof.FLAT };
const AIRPORT: Record<number, Known> = {
  1319605123: { floors: 2, wall: Wall.CURTAIN, wc: 0xf4f4f0, rc: 0xeceae4, roof: Roof.FLAT, floor: 4.6 },   // general aviation
  1319605122: { floors: 1, wall: Wall.PLAIN, wc: 0xe3e6e6, rc: 0xf0f1ef, roof: Roof.METAL, floor: 11 }, 1319605124: { floors: 1, wall: Wall.PLAIN, wc: 0xe3e6e6, rc: 0xe6ecee, roof: Roof.METAL, floor: 11 },
  1308591900: { floors: 2, wall: Wall.GLASS, wc: 0xb9a488, rc: 0xf4f1ea, roof: Roof.FLAT, floor: 4.4 }, 1308591901: { floors: 2, wall: Wall.PALACE, wc: 0xefe4cf, rc: 0xe9dfcb, roof: Roof.FLAT, floor: 5 },   // guests of the airport, and of the state
  431358892: { floors: 1, wall: Wall.PLAIN, wc: 0xc8372d, rc: 0xe3e6e6, roof: Roof.METAL, floor: 7 }, 215561182: { floors: 1, wall: Wall.PLAIN, wc: 0xc8372d, rc: 0xe3e6e6, roof: Roof.METAL, floor: 7 },   // the fire brigade
  431358891: { floors: 2, wall: Wall.GLASS, wc: 0x9fb6c4, rc: 0xeeebe3, roof: Roof.FLAT, floor: 4.4 }, 431358895: { floors: 2, ...OFFICE },
  [POLICE]: { floors: 3, wall: Wall.RIBBON, wc: 0xdfe5ea, rc: 0xc67050, roof: Roof.HIP, slope: 0.35 },
  ...Object.fromEntries([431358833, 431358834, 431358887].map((id): [number, Known] => [id, { floors: 3, ...OFFICE }])),
};
/** What is known of a building inside the fence: the big ones by name, workshops and offices by their size. */
export const knownAirport = (id: number, [x, y]: P, size: number, kind: string): Known | undefined => AIRPORT[id] ?? (!inField(x, y) || kind === "mosque" || kind === "greenhouse" ? undefined
  : size > 520 ? { floors: 1, wall: Wall.PLAIN, wc: pick([0xe3e6e6, 0xe9e4da, 0xd6dcdf], hash(id, 912)), rc: pick([0xe6ecee, 0xb9c6cc, 0xf0f1ef, 0xcfd6d8, 0xb5776a], hash(id, 913)), roof: Roof.METAL, floor: 6.5 } : { floors: size > 160 ? 2 : 1, ...OFFICE, rc: pick([0xe3dfd6, 0xd6d2ca, 0xf0ede6], hash(id, 914)) });

// Terminal 2, counter-clockwise
const PIER: P[] = [[6707, 6168], [6902, 5701], [6908, 5688], [6915, 5682], [6924, 5680], [6934, 5683], [6942, 5690], [6946, 5704], [6737, 6181]], HALL: P[] = [[6718, 5961], [6809, 5753], [6869, 5778], [6782, 5991]];
const CENTRE: P[] = [[6617, 5751], [6636, 5699], [6683, 5714], [6665, 5770]], ROUND: P = [6695, 5624];
const OLD_SIDE = 6718 * N[0] + 5961 * N[1];   // the old building is all on this side of the new hall
// the domestic terminal: the new wing, its narrow end along the apron, and where the old part starts
const LONG_WING: P[] = [[5962, 6946], [6038, 6770], [6080, 6674], [6109, 6688], [5990, 6958]], NEW_HALL: P[] = [[5986, 6956], [6048, 6808], [6098, 6829], [6032, 6976]];
const HELIPORT: P[] = [[6092, 7162], [6128, 7083], [6194, 7112], [6156, 7221], [6141, 7228], [6104, 7210], [6117, 7174]], WELLS: P[] = [[6150, 7060], [6158, 7023], [6219, 7049], [6207, 7079]];
const at = (p: P, u: P, a: number, v: P, b: number): P => [p[0] + u[0] * a + v[0] * b, p[1] + u[1] * a + v[1] * b];
const ccw = (p: P[]) => (area(p) < 0 ? p.toReversed() : p);
const heading = (a: P, b: P): [P, number] => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[(b[0] - a[0]) / l, (b[1] - a[1]) / l], l]; };

/** The terminals and what belongs to them. */
export function terminals(kit: Kit & Green & { ring(id: number): P[] | undefined; classAt(x: number, y: number): number; clear(x: number, y: number, r: number): boolean }, aero: Aero[], bridges: { id: number; l: P[] }[]) {
  const { add, box, heightAt, ring, classAt, tree, person } = kit, { prism, turn, crane, foundations } = builder(kit), w = wheels(kit, heightAt);
  const g = (p: P[]) => heightAt(...centroid(p));
  type Look = Partial<Prism>;
  /** Walls, and a roof that stands out over them by `eave`. */
  const hall = (outline: P[], b: number, h: number, look: Look, eave: number, roof: Look) => { const p = ccw(outline); prism(p, b, b + h, { roof: Roof.PLAIN, rc: 0xf0ede6, ...look }); if (eave) prism(offset(p, eave), b + h - 0.5, b + h + 0.5, { wall: Wall.PLAIN, wc: 0xf0f1ef, roof: Roof.PLAIN, rc: 0xf0ede4, ...roof }); };
  const panels = (p: P[], t: number) => prism(ccw(p), t, t + 0.35, { wall: Wall.PLAIN, wc: 0xc3c8c9, roof: Roof.SOLAR, rc: 0xf1efe8 });
  /** Bars of skylight standing up from a roof, n of them between a and b. */
  const ribs = (a: P, b: P, n: number, long: number, t: number, rc = 0xf4efe2) => { const [u, l] = heading(a, b), v: P = [-u[1], u[0]]; for (let k = 0; k < n; k++) { const [x, y] = at(a, u, ((k + 0.5) / n) * l, v, 0), wide = (l / n) * 0.42; box(x, y, v, long, wide, t, t + 1.5, { wc: 0x5f7078, rc }); box(x - u[0] * wide * 0.2, y - u[1] * wide * 0.2, v, long, wide * 0.5, t + 1.5, t + 2.1, { wc: 0xddd5c4, rc }); } };
  /** Vaults of white canvas side by side, open below, `deep` metres out from the line a to b on its left. */
  const canvas = (a: P, b: P, n: number, deep: number, h: number) => { const [u, l] = heading(a, b), v: P = [-u[1], u[0]], z = heightAt(...a); for (let k = 0; k < n; k++) { const s = (k * l) / n, m = l / n, p = ccw([at(a, u, s + 0.15, v, 0), at(a, u, s + m - 0.15, v, 0), at(a, u, s + m - 0.15, v, deep), at(a, u, s + 0.15, v, deep)]), c = at(a, u, s + m / 2, v, deep / 2);
    prism(p, z + h - 0.3, z + h, { wc: 0xdfe3e4, rc: 0xf6f5f0 }); box(...c, v, deep, m * 0.62, z + h, z + h + 1, { wc: 0xe6e6e0, rc: 0xfbfaf6 }); box(...c, v, deep * 0.9, m * 0.3, z + h + 1, z + h + 1.7, { wc: 0xeeeee8, rc: 0xffffff }); for (const e of [0.6, deep - 0.6]) { const q = at(a, u, s + 0.2, v, e); box(...q, u, 0.3, 0.3, z, z + h, { wc: 0xb9c1c5, rc: 0xb9c1c5 }); } } };
  /** A flat roof on posts over a road, with booths and barriers under it: a toll or a checkpoint. `across` runs over the lanes. */
  const booths = (x: number, y: number, across: P, long: number, wide: number, c: number, h = 6) => {
    if (!near([[x, y]], 25)) return;
    const z = heightAt(x, y), v: P = [-across[1], across[0]];
    box(x, y, across, long, wide, z + h - 0.9, z + h, { wc: c === 0xf4f4f0 ? 0xe85d1c : 0xdfe3e4, rc: c }); box(x, y, across, long - 1.2, wide - 1.2, z + h, z + h + 0.3, { wc: 0xdfe3e4, rc: c });
    for (const a of [-long / 2 + 1, 0, long / 2 - 1]) for (const b of [-wide / 2 + 1, wide / 2 - 1]) { const [px, py] = at([x, y], across, a, v, b); box(px, py, across, 0.5, 0.5, z, z + h - 0.9, { wc: 0xb9c1c5, rc: 0xb9c1c5 }); }
    for (let a = -long / 2 + 2.4, last = -9; a < long / 2 - 1; a += 0.5) { const [px, py] = at([x, y], across, a, v, 0), ok = [-1.2, 0, 1.2].every(e => { const q = classAt(...at([px, py], across, e, v, 0)); return q !== C.ASPHALT && q !== C.LINE; }); if (!ok || a - last < 5) continue; last = a; box(px, py, v, 3, 1.8, z, z + 1.1, { wc: 0xf0f1ef, rc: 0xf0f1ef }); box(px, py, v, 2.9, 1.7, z + 1.1, z + 2.2, { wc: 0x3c5a68, rc: 0x3c5a68 }); box(px, py, v, 3.3, 2.1, z + 2.2, z + 2.6, { wc: 0xe85d1c, rc: 0xf4f4f0 }); }
  };
  /** A row of posts under the edge of something open. */
  const posts = (l: P[], step: number, h: number, c: number, size = 0.6) => walk(l, step, 1, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], size, size, z, z + h, { wc: c, rc: c }); });
  /** Machines on a roof. */
  const plant = (p: P[], t: number, step: number, seed: number) => { const q = offset(ccw(p), -4), [cx, cy] = centroid(p); for (let a = -200; a < 200; a += step) for (let c = -200; c < 200; c += step) { const s = Math.round(a * 7 + c * 3) + seed, [x, y] = at([cx, cy], U, a + hash(s, 915) * step * 0.6, N, c + hash(s, 916) * step * 0.6); if (inside(q, x, y) && hash(s, 917) < 0.4) box(x, y, hash(s, 918) < 0.5 ? U : N, 2 + hash(s, 919) * 3, 1.8, t, t + 1 + hash(s, 920), { wc: 0xb9c1c5, rc: pick([0xdfe3e4, 0xc9ced1, 0xf0f1ef], hash(s, 921)) }); } };

  // ---- Terminal 2
  const t2 = ring(T2);
  if (t2 && near([...t2, [6395, 5600]], 45)) {
    const z = g(t2), old = slice(ccw(t2), N, -1e6, OLD_SIDE + 1), H = 11.5;
    prism(old, z, z + H, { wall: Wall.CURTAIN, wc: 0xd9d4c8, floor: 4.6, roof: Roof.PLAIN, rc: 0xcfc9bb });
    prism(offset(old, 0.5), z + H - 1.4, z + H, { wc: 0xe3ddd0, roof: Roof.PLAIN, rc: 0xcdc7ba });
    // the round pier: a second deck set back, eight skylights in two rows, the tent in the middle
    const [ax] = heading([6655, 5722], ROUND), side: P = [-ax[1], ax[0]], tier: P[] = [at([6652, 5729], ax, 0, side, 27), ...Array.from({ length: 19 }, (_, k): P => { const a = Math.PI / 2 - (k / 18) * Math.PI; return at(ROUND, ax, Math.cos(a) * 34, side, Math.sin(a) * 34); }), at([6652, 5729], ax, 0, side, -27)];
    hall(tier, z + H, 3.6, { wall: Wall.CURTAIN, wc: 0xe3ddd0, floor: 0 }, 1.6, { rc: 0xd9d4c6 });
    for (let k = 0; k < 4; k++) for (const e of [0, 1]) { const [x, y] = at([6658, 5698], ax, e * 14, side, -13.5 + k * 9); box(x, y, side, 6, 7, z + H + 4.1, z + H + 5.3, { wc: 0x7c8b92, rc: 0xe6e1d4 }); }
    turn(...ROUND, [[z + H + 4, 16.5], [z + H + 5.2, 15.4], [z + H + 7, 10.5], [z + H + 10, 5.6], [z + H + 13.5, 2.2], [z + H + 17, 0.5], [z + H + 21, 0.12]], 0xf3ead6);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283, d: P = [Math.cos(a), Math.sin(a)]; add({ k: "limb", from: [ROUND[0] + d[0] * 15.6, ROUND[1] + d[1] * 15.6, z + H + 5.3], to: [ROUND[0] + d[0] * 1.6, ROUND[1] + d[1] * 1.6, z + H + 14.6], r0: 0.16, r1: 0.12, c: 0xc9bda4, airy: true, dark: true }); }
    hall(CENTRE, z + H, 5, { wall: Wall.RIBBON, wc: 0xe9e4d8, floor: 4 }, 0.6, { rc: 0xd3cdbf }); { const c = centroid(CENTRE); box(...c, side, 26, 22, z + H + 5.4, z + H + 6.6, { wc: 0xc9c4b8, rc: 0xdcd6c9 }); }
    ribs([6521, 5669], [6629, 5715], 10, 34, z + H); ribs([6680, 5737], [6794, 5785], 12, 32, z + H);
    prism(ccw([[6703, 5721], [6706, 5714], [6865, 5778], [6862, 5785]]), z + 7, z + 8, { wc: 0xe3ddd0, roof: Roof.PLAIN, rc: 0xf0ede4 });
    // the wing in the west, under panels
    const wing = ring(WING);
    if (wing) { const p = ccw(wing), t = z + 11; hall(p, z, 11, { wall: Wall.CURTAIN, wc: 0xf0f1ef, floor: 4.4 }, 1, { rc: 0xf0ede4 }); panels([[6404, 5645], [6489, 5680], [6503, 5632], [6421, 5597]], t + 0.6); panels([[6466, 5703], [6472, 5688], [6534, 5713], [6528, 5729]], t + 0.6); panels([[6432, 5677], [6435, 5668], [6461, 5678], [6458, 5687]], t + 0.6); }
    // the flat roof over the way in, its asphalt patched, canvas along the front
    const flat = ring(STATION), entry = ring(ENTRY);
    if (flat) { const p = ccw(flat); hall(p, z, 9.5, { wall: Wall.CURTAIN, wc: 0xe3e6e6, floor: 4.5 }, 0.6, { rc: 0xe3dfd4 }); hall([[6598, 5752], [6668, 5772], [6792, 5822], [6757, 5876], [6577, 5806]], z, 9.5, { wall: Wall.CURTAIN, wc: 0xe3e6e6, floor: 4.5 }, 0, { rc: 0xe3dfd4 }); prism(ccw([[6648, 5790], [6659, 5769], [6754, 5806], [6742, 5830]]), z + 10, z + 10.15, { roof: Roof.PLAIN, rc: 0xaaa59b }); plant(p, z + 10, 24, 1); }
    if (entry) hall(entry, z, 8, { wall: Wall.CURTAIN, wc: 0xe3e6e6, floor: 4.5 }, 0.6, { rc: 0xe9e5da });
    canvas([6577, 5809], [6744, 5873], 16, 13, 8); canvas([6458, 5724], [6532, 5753], 7, 13, 7);
    { const long = ccw([[6392, 5716], [6399, 5699], [6580, 5770], [6574, 5788]]), z0 = g(long); prism(long, z0 + 6.4, z0 + 7.3, { wc: 0xe3e6e6, roof: Roof.METAL, rc: 0xf6f5f0 }); posts([[6400, 5703], [6576, 5772]], 9, 6.4, 0xb9c1c5); posts([[6395, 5714], [6572, 5784]], 9, 6.4, 0xb9c1c5); }
    // the new hall and pier: green glass over an open ground floor, white roofs standing out, panels from end to end
    const HH = 19, HP = 17.5;
    hall(HALL, z, HH, { wall: Wall.CURTAIN, wc: 0xf4f4f0, floor: 5 }, 2, { rc: 0xf2efe7 });
    for (const [a0, a1] of [[0.05, 0.47], [0.52, 0.95]]) panels([[0.06, a0], [0.94, a0], [0.94, a1], [0.06, a1]].map(([c, a]): P => { const s: P = [6718 + 91 * a, 5961 - 208 * a], e: P = [6782 + 87 * a, 5991 - 213 * a]; return [s[0] + (e[0] - s[0]) * c, s[1] + (e[1] - s[1]) * c]; }), z + HH + 0.5);
    prism(PIER, z + 5.4, z + HP, { wall: Wall.CURTAIN, wc: 0xf4f4f0, floor: 0, roof: Roof.PLAIN, rc: 0xf0ede6 }); prism(offset(PIER, -4), z, z + 5.4, { wall: Wall.CURTAIN, wc: 0xd9d4c8, floor: 5.4, roof: Roof.PLAIN, rc: 0x8d979c });
    posts(offset([...PIER, PIER[0]].slice(0, -1), -1), 12, 5.4, 0xc9c4ba, 1);
    prism(offset(PIER, 3), z + HP - 0.4, z + HP + 0.6, { wc: 0xe9ebea, roof: Roof.PLAIN, rc: 0xf4f1e9 });
    for (const [s0, s1] of [[14, 96], [100, 184], [190, 290], [294, 392], [398, 466]]) panels([at([6722, 6174], U, -s0, N, -11), at([6722, 6174], U, -s1, N, -11), at([6722, 6174], U, -s1, N, 11), at([6722, 6174], U, -s0, N, 11)], z + HP + 0.6);
    // the covered way across the lots, and the tolls
    { const a: P = [6444, 6027], b: P = [6506, 5888], [u, l] = heading(a, b), v: P = [-u[1], u[0]], c = at(a, u, l / 2, v, 0), z0 = heightAt(...c); box(...c, u, l, 5.6, z0 + 3.6, z0 + 4.1, { wc: 0xdfe3e4, rc: 0xf6f5f0 }); for (const e of [-2.3, 2.3]) posts([at(a, u, 0, v, e), at(b, u, 0, v, e)], 8, 3.6, 0xb9c1c5, 0.3); }
    booths(6511, 6081, [0.87, 0.49], 36, 11, 0xf4f4f0); booths(6539, 5917, [0.93, 0.36], 23, 10, 0xf4f4f0); booths(6699, 5984, [0.93, 0.36], 16, 10, 0xf4f4f0);
    for (let k = 0; k < 46; k++) { const [x, y] = at([6572, 5822], heading([6577, 5808], [6744, 5872])[0], hash(k, 922) * 178, [-0.36, 0.93], hash(k, 923) * 7); if (kit.clear(x, y, 0.5)) person(x, y, k + 700); }
  }

  // ---- the domestic terminal and Terminal 1, one behind the other along the apron
  const home = ring(DOMESTIC);
  if (home && near(home, 40)) {
    const p = ccw(home), z = g(p), split = 5950 * U[0] + 6966 * U[1], old = slice(p, U, split, 1e6), H = 11.5;
    prism(old, z, z + H, { wall: Wall.FINS, wc: 0xe9e4d8, floor: 4.4, roof: Roof.PLAIN, rc: 0xe6decb }); prism(offset(old, 0.6), z + H - 0.4, z + H + 0.2, { wc: 0xe3ddd0, roof: Roof.PLAIN, rc: 0xe6decb });
    ribs([5876, 7139], [5894, 7088], 6, 25, z + H + 0.2); ribs([5882, 7222], [5934, 7112], 10, 27, z + H + 0.2); ribs([5932, 7031], [5951, 6985], 7, 26, z + H + 0.2); ribs([5964, 7041], [5992, 6993], 7, 27, z + H + 0.2);
    hall([[5894, 7081], [5912, 7037], [5965, 7060], [5948, 7102]], z + H, 3, { wall: Wall.RIBBON, wc: 0xe9e4d8, floor: 3 }, 0.6, { rc: 0xeee6d3 });
    prism(ccw([[5942, 6992], [5962, 6947], [6030, 6976], [6010, 7022]]), z, z + 6, { wall: Wall.FINS, wc: 0xd9d4c8, floor: 0, roof: Roof.PLAIN, rc: 0x9a968d }); plant([[5950, 6985], [5964, 6955], [6022, 6980], [6010, 7008]], z + 6, 9, 9);   // the service court between old and new
    // the new wing: white panels and glass under a roof that comes far out over the apron
    const T = 16.5;
    for (const q of [LONG_WING, NEW_HALL]) hall(q, z, T, { wall: Wall.FINS, wc: 0xf6f5f0, floor: 4.6 }, 2.4, { rc: 0xf6f4ee });
    prism(ccw([[6004, 6968], [6075, 6819], [6080, 6821], [6010, 6970]]), z + T + 0.5, z + T + 0.9, { wc: 0xd3d8da, roof: Roof.PLAIN, rc: 0xe3e0d8 });
    for (const [a, b, n] of [[[5971, 6938], [6088, 6690], 14], [[6028, 6958], [6084, 6832], 8]] as [P, P, number][]) { const [u, l] = heading(a, b); for (let k = 0; k < n; k++) box(...at(a, u, ((k + 0.5) / n) * l, u, 0), u, 1.6, 1.6, z + T + 0.5, z + T + 1.2, { wc: 0xb9c1c5, rc: 0xe9ebea }); }
    canvas([5988, 7058], [6010, 7025], 4, 13, 7);
    { const q = ccw([[6034, 6978], [6042, 6981], [6107, 6838], [6099, 6834]]); prism(q, z + 7.6, z + 8.6, { wc: 0xe3e6e6, roof: Roof.PLAIN, rc: 0xf6f5f0 }); posts([[6041, 6979], [6105, 6838]], 10, 7.6, 0xb9c1c5); }
    for (let k = 0; k < 40; k++) { const [x, y] = at([6046, 6980], heading([6035, 6970], [6098, 6835])[0], hash(k, 924) * 145, N, hash(k, 925) * 5); if (kit.clear(x, y, 0.5)) person(x, y, k + 800); }
  }
  const cip = ring(CIP);
  if (cip && near(cip, 25)) { const p = ccw(cip), z = g(p); hall(p, z, 10, { wall: Wall.FINS, wc: 0xf0ede4, floor: 3.4 }, 0.5, { rc: 0xefe8d8 }); plant(p, z + 10.5, 13, 5); }
  const t1 = ring(T1);
  if (t1 && near(t1, 45)) {
    const p = ccw(t1), z = g(p), H = 11, cone: P = [5727, 7304], [ax] = heading(cone, [5850, 7359]), side: P = [-ax[1], ax[0]];
    prism(p, z, z + H, { wall: Wall.RIBBON, wc: 0xdcd5c5, floor: 5.4, roof: Roof.PLAIN, rc: 0xc9c1b1 }); prism(offset(p, 0.5), z + H - 1.3, z + H, { wc: 0xd9d2c2, roof: Roof.PLAIN, rc: 0xc9c1b1 });
    const tier: P[] = [at(cone, ax, 124, side, 32), ...Array.from({ length: 19 }, (_, k): P => { const a = Math.PI / 2 + (k / 18) * Math.PI; return at(cone, ax, Math.cos(a) * 32, side, Math.sin(a) * 32); }), at(cone, ax, 124, side, -32)];
    hall(tier, z + H, 3.2, { wall: Wall.RIBBON, wc: 0xd6cfbf, floor: 3 }, 0.8, { rc: 0xd3cbbb });
    turn(...cone, [[z + H + 3.6, 14.6], [z + H + 5, 13.6], [z + H + 7.4, 9], [z + H + 10.4, 4.4], [z + H + 13.4, 1.4], [z + H + 16, 0.14]], 0xf0e8d5);
    for (const [a, b, l] of [[30, 6, 7], [36, -6, 5], [47, 2, 12], [58, 9, 6], [62, -8, 7], [76, 3, 5]]) box(...at(cone, ax, a, side, b), ax, l, 5, z + H + 3.7, z + H + 5.6, { wc: 0x8d8a82, rc: hash(a, 926) < 0.4 ? 0x6d6a64 : 0xbab3a4 });
    ribs([5842, 7323], [5876, 7236], 11, 31, z + H, 0xe9e2d0); ribs([5778, 7462], [5805, 7388], 10, 30, z + H, 0xe9e2d0);
    turn(5850, 7360, [[z, 17.5], [z + 9.4, 17.5]], 0x3f86b8); for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283; box(5850 + Math.cos(a) * 17.6, 7360 + Math.sin(a) * 17.6, [-Math.sin(a), Math.cos(a)], 0.35, 0.3, z, z + 9.4, { wc: 0xdfe8ec, rc: 0xdfe8ec }); }
    turn(5850, 7360, [[z + 9.4, 18.6], [z + 10.4, 17.6], [z + 12, 11], [z + 15, 4], [z + 18, 0.3]], 0xf6f1e4);
    canvas([5823, 7456], [5843, 7408], 4, 20, H + 0.6); canvas([5893, 7335], [5923, 7262], 8, 23, 7);
    const long = ring(LONG_ROOF); if (long) { const q = ccw(long); prism(q, z + 6.5, z + 7.6, { wc: 0xe3e6e6, roof: Roof.METAL, rc: 0xf6f5f0 }); posts(offset(q, -1.2), 11, 6.5, 0xb9c1c5); }
  }

  // ---- bridges to the aircraft: a fixed way from the building, a round joint, two tubes that slide into one another, a cab
  const served = new Map(gates(aero, bridges).map(q => [q.id, q]));
  for (const { id, l } of bridges) if (l.length > 1 && near(l, 25)) {
    const gate = served.get(id), z = heightAt(...l[0]), shut = !gate?.taken, long = lengthOf(l), p: P[] = l[0][0] === l.at(-1)![0] ? l.slice(0, -1) : l, joint = p.at(-2)!, end = !shut && gate ? gate.door : p.at(-1)!;
    const tube = (a: P, b: P, za: number, zb: number, wide: number, tall: number, c: number, rc: number) => { const [u, m] = heading(a, b), n = Math.max(1, Math.round(m / 2.4)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, q = at(a, u, t * m, u, 0), h = za + (zb - za) * t; box(...q, u, m / n + 0.12, wide, h, h + tall, { wc: c, rc }); box(...q, u, m / n + 0.14, wide + 0.06, h + 1, h + 1.8, { wc: k % 2 ? 0x51626c : 0x647680, rc }); } };
    if (p.length > 2 || long > 24) {
      for (let i = 0; i + 2 < p.length; i++) { tube(p[i], p[i + 1], z + 5, z + 5, 3.4, 3.2, 0xe3e6e6, 0xf0efe9); if (Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) > 9) { const m: P = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; box(...m, U, 2.4, 2.4, z, z + 5, { wc: 0x565e65, rc: 0x565e65 }); } }
      turn(...joint, [[z, 0.9], [z + 4.6, 0.9]], 0x8d979c); turn(...joint, [[z + 4.4, 2.7], [z + 8.6, 2.7]], 0xdfe3e4); turn(...joint, [[z + 8.6, 2.9], [z + 9, 2.7]], 0xf0efe9);
    }
    const [u, m] = heading(joint, end), mid = at(joint, u, m * 0.55, u, 0), low = shut ? 4.4 : 3.2, zm = 5 + (low - 5) * 0.55;
    tube(joint, mid, z + 5, z + zm, 3.2, 3, 0xe3e6e6, 0xf2f1ec); tube(at(joint, u, m * 0.5, u, 0), at(joint, u, m - 1.4, u, 0), z + 5 + (low - 5) * 0.5, z + low, 2.7, 2.6, 0xd6dbdd, 0xe9e8e2);
    if (m > 9) { const q = at(joint, u, m * 0.72, u, 0), v: P = [-u[1], u[0]]; for (const e of [-1.9, 1.9]) box(...at(q, v, e, v, 0), u, 0.5, 0.5, z + 0.6, z + 4, { wc: 0xf0b92c, rc: 0xf0b92c }); box(...q, v, 4.6, 1, z, z + 0.9, { wc: 0x2b3237, rc: 0x4b5258 }); }
    box(...at(joint, u, m - 1.2, u, 0), u, 2.8, 3.8, z + low - 0.3, z + low + 3, { wc: 0x4b5359, rc: 0xe9e8e2 });
  }

  // ---- the car park: five decks, the top one open; on its northern half nothing but a landing place for helicopters
  const garage = ring(GARAGE);
  if (garage && near(garage, 40)) {
    const p = ccw(garage), z = g(p), F = 3.1, t = z + F * 5, [sw, se] = [[6175, 6959], [6252, 6993]] as P[], [e] = heading(sw, se), n: P = [-e[1], e[0]];
    prism(p, z, t, { wall: Wall.DECKS, wc: 0xf4f3ee, floor: F, roof: Roof.FLAT, rc: 0xb7b2a8 });
    prism(ccw(HELIPORT), t - 0.5, t + 3.4, { wall: Wall.DECKS, wc: 0xf4f3ee, floor: 3.9, roof: Roof.PLAIN, rc: 0xe9e2d2 });
    const [hx, hy] = centroid(HELIPORT), top = t + 3.4, flat = (a: number, b: number, l: number, m: number, c = 0xffffff) => box(...at([hx, hy], e, a, n, b), e, l, m, top, top + 0.08, { wc: c, rc: c });
    for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.283; box(hx + Math.cos(a) * 13, hy + Math.sin(a) * 13, [-Math.sin(a), Math.cos(a)], 2.1, 0.7, top, top + 0.08, { wc: 0xf0b92c, rc: 0xf0b92c }); }
    flat(-3, 0, 1.3, 9); flat(3, 0, 1.3, 9); flat(0, 0, 5, 1.3);
    // wells that let the light down, beams across them
    prism(ccw(WELLS), t, t + 0.9, { wc: 0xe3dfd6, roof: Roof.PLAIN, rc: 0xe3dfd6 });
    { const c = centroid(WELLS); for (let k = 0; k < 4; k++) box(...at(c, e, -21 + k * 14.6, n, 0), n, 30, 10.4, t + 0.9, t + 0.96, { wc: 0x2b3237, rc: k % 2 ? 0x3a4249 : 0x2f363c }); }
    // stairs in towers of dark blue
    for (const [x, y] of [at(sw, e, 42, n, 0.4), at(se, e, 0.2, n, 34), at(sw, e, 0, n, 1), [6149, 7225], [6073, 7192]] as P[]) if (inside(offset(p, 6), x, y)) box(x, y, e, 7.5, 7.5, z, t + 4.4, { wall: Wall.PLAIN, wc: 0x2b4a86, rc: 0xdfe3e4 });
    // cars on the open deck, and what is painted there
    const deck = offset(ccw([[6148, 7021], [6175, 6960], [6250, 6993], [6219, 7047]]), -3), [cx, cy] = centroid(deck);
    for (let r = -42; r < 42; r += 16.2) for (const k of [0, 5.1]) for (let a = -46; a < 46; a += 2.6) { const [x, y] = at([cx, cy], e, a, n, r + k), s = Math.round(x * 31 + y * 57); if (![-2.6, 2.6].every(q => inside(deck, ...at([x, y], n, q, n, 0)))) continue; box(...at([x, y], e, 1.3, n, 0), n, 4.8, 0.17, t, t + 0.05, { wc: 0xf4f2ea, rc: 0xf4f2ea }); if (hash(s, 13) < 0.44) carShapes(x, y, hash(s, 14) < 0.6 ? n : [-n[0], -n[1]], t, pick(PAINT, hash(s, 11) ** 1.8), false, s).forEach(add); }
    // the way up at its western side
    for (let k = 0; k < 24; k++) box(...at([6143, 7000], U, k * 4 - 6, N, -4.5), U, 4.1, 8, z, z + 0.4 + k * 0.62, { wc: 0xd9d5cb, rc: 0xb7b2a8 });
  }

  // ---- gates and tolls on the roads: the checkpoint every car passes, the lots, the terminals
  booths(5836, 8212, [0.9, 0.43], 13, 16, 0x5b6167, 7); booths(5853, 8217, [0.9, 0.43], 20, 24, 0xf4f4f0, 7.6);
  booths(5915, 7641, N, 32, 20, 0xe3e6e6); booths(6060, 7317, N, 28, 15, 0xf4f4f0); booths(6150, 6935, N, 24, 15, 0xf4f4f0); booths(6170, 6949, N, 13, 13, 0xf4f4f0); booths(6104, 6874, N, 20, 12, 0xf4f4f0); booths(7517, 3812, [0.86, -0.5], 24, 12, 0xf4f4f0);

  // where a road dives under the taxiways: a roof of blue-green glass over the ramp
  for (const [x, y] of [[6609, 6234], [6575, 6323]] as P[]) if (near([[x, y]], 25)) { const z = heightAt(x, y) ; for (let k = -5; k <= 5; k++) { box(...at([x, y], U, k * 2.3, N, 0), N, 24, 2.2, z + 5.2 + (25 - k * k) * 0.05, z + 5.5 + (25 - k * k) * 0.05, { wc: 0x4f9c9c, rc: k & 1 ? 0x7cc4c0 : 0x8fd0cc }); box(...at([x, y], U, k * 2.3 + 1.1, N, 0), N, 24, 0.3, z + 5.4 + (25 - k * k) * 0.05, z + 5.8 + (25 - k * k) * 0.05, { wc: 0xe9ebea, rc: 0xf4f4f0 }); } for (const e of [-12, 12]) posts([at([x, y], U, -11, N, e), at([x, y], U, 12, N, e)], 5.5, 5.4, 0xdfe3e4, 0.4); }

  // ---- the control towers: the one in use, and the new one behind Terminal 2 at about two thirds of its 77 metres
  const tower = ring(TOWER);
  if (tower && near(tower, 40)) {
    const [x, y] = centroid(tower), z = heightAt(x, y);
    hall(tower, z, 8, { wall: Wall.RIBBON, wc: 0xf0ede4, floor: 4 }, 0, {});
    turn(x, y, [[z, 4.2], [z + 26, 3.7], [z + 29, 6.6], [z + 31, 6.8]], 0xece6da); turn(x, y, [[z + 31, 6.2], [z + 35, 7]], 0x2f5a6b); turn(x, y, [[z + 35, 7.4], [z + 36, 7.2], [z + 36.6, 2.4], [z + 38, 0.3], [z + 43, 0.12]], 0xf4f1ea);
    for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283; add({ k: "limb", from: [x + Math.cos(a) * 6.25, y + Math.sin(a) * 6.25, z + 31], to: [x + Math.cos(a) * 7.05, y + Math.sin(a) * 7.05, z + 35], r0: 0.12, r1: 0.12, c: 0xe9ebea }); }
  }
  const NEW: P = [6435, 6134];
  if (near([NEW], 90)) {
    const z = heightAt(...NEW);
    turn(...NEW, [[z, 7.2], [z + 10, 6.1], [z + 24, 5.4], [z + 36, 5.9], [z + 44, 7.6], [z + 49, 8.6]], 0xb7b1a6);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283, c = Math.cos(a), s = Math.sin(a); for (let h = 4; h < 40; h += 3.6) { const r = 5.4 + Math.abs(h - 24) ** 1.6 / 90; if ((k + Math.round(h / 3.6)) % 2) box(NEW[0] + c * (r + 0.25), NEW[1] + s * (r + 0.25), [-s, c], 0.9, 0.3, z + h, z + h + 2, { wc: 0x5b5750, rc: 0x5b5750 }); } }   // openings in the shell
    for (const [h, r] of [[42, 9.4], [46, 9.9], [50, 10.2]]) { turn(...NEW, [[z + h, r], [z + h + 0.3, r]], 0xb98d5a); for (let k = 0; k < 18; k++) { const a = (k / 18) * 6.283; box(NEW[0] + Math.cos(a) * r, NEW[1] + Math.sin(a) * r, [-Math.sin(a), Math.cos(a)], 0.16, 0.16, z + h - 4, z + h + 1.6, { wc: 0xd9a02c, rc: 0xf0b92c, airy: true }); } }
    for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283; add({ k: "limb", from: [NEW[0] + Math.cos(a) * 7.4, NEW[1] + Math.sin(a) * 7.4, z + 50], to: [NEW[0] + Math.cos(a) * 7.4, NEW[1] + Math.sin(a) * 7.4, z + 52.4], r0: 0.1, r1: 0.1, c: 0x9a4a30, airy: true }); }
    crane(6452, 6122, 2.2, 62);
    // the technical blocks: rounded, three floors, their glass just going in
    const block = (p: P[], s: number) => { const q = ccw(p); for (let f = 0; f < 3; f++) { prism(offset(q, f === 1 ? 1 : 0), z + f * 4.2, z + f * 4.2 + 3.3, { wall: f < 2 ? Wall.CURTAIN : Wall.RIBBON, wc: 0xc9c4ba, floor: 0, roof: Roof.PLAIN, rc: 0xb9b4aa }); prism(offset(q, 1.8), z + f * 4.2 + 3.3, z + f * 4.2 + 4.2, { wc: 0xe3ddd0, roof: Roof.PLAIN, rc: f === 2 ? 0x8d9499 : 0xc9c4ba }); } plant(q, z + 12.6, 8, s); };
    block([[6342, 6077], [6344, 6066], [6351, 6061], [6378, 6069], [6402, 6088], [6405, 6096], [6401, 6103], [6394, 6105], [6349, 6087]], 3); block([[6399, 6103], [6405, 6093], [6437, 6108], [6443, 6114], [6444, 6122], [6428, 6128], [6409, 6129]], 4);
    yard([[6322, 6072], [6350, 6132], [6430, 6166], [6500, 6172], [6470, 6120], [6440, 6062], [6372, 6012], [6312, 6004]], 0.32, 11);
    walk([[6318, 6010], [6372, 6008], [6446, 6060], [6478, 6112], [6566, 6170]], 3, 0, (x, y, dx, dy, d) => box(x, y, [dx, dy], 2.8, 0.4, z, z + 1.1, { wc: Math.round(d / 3) & 1 ? 0xf4f4f0 : 0xc8372d, rc: Math.round(d / 3) & 1 ? 0xf4f4f0 : 0xd9483c }));
  }

  // ---- building sites
  /** Stacks, containers, rubble and machines strewn over a site. */
  function yard(site: P[], full: number, seed: number) {
    const q = offset(ccw(site), -3), [cx, cy] = centroid(site), rad = Math.max(...site.map(v => Math.hypot(v[0] - cx, v[1] - cy)));
    for (let a = -rad; a < rad; a += 8) for (let c = -rad; c < rad; c += 8) {
      const s = Math.round(a * 13 + c * 7) + seed * 1009, v = hash(s, 930), [x, y] = at([cx, cy], U, a + hash(s, 931) * 4, N, c + hash(s, 932) * 4);
      if (hash(s, 933) > full || !inside(q, x, y) || !kit.clear(x, y, 3) || [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].some(([i, j]) => { const q = classAt(x + i, y + j); return q === C.ASPHALT || q === C.LINE; })) continue;
      const z = heightAt(x, y), u = hash(s, 934) < 0.7 ? U : N, n: P = [-u[1], u[0]];
      if (v < 0.45) for (let k = 0; k < 5; k++) box(...at([x, y], n, (k - 2) * 1.3, u, hash(s, k, 935)), u, 5.5 + hash(s, k, 936) * 2, 1, z, z + 0.4 + hash(s, k, 937) * 0.9, { wc: 0xb9b4aa, rc: pick([0xdedace, 0xc9c4ba, 0xb3a894, 0xd3cec4], hash(s, k, 938)) });
      else if (v < 0.6) box(x, y, u, 6, 2.4, z, z + 2.6, { wc: pick([0xf0f1ef, 0x2f6fae, 0xb5402f, 0x4f8a5a], hash(s, 939)), rc: pick([0xf4f4f0, 0x3f86c4, 0xc8503f, 0x5f9a6a], hash(s, 939)) });
      else if (v < 0.75) for (let k = 0; k < 4; k++) box(...at([x, y], n, k * 0.7, u, 0), u, 6, 0.3, z, z + 0.5, { wc: 0x9a4a30, rc: 0xb5603f });
      else if (v < 0.9) turn(x, y, [[z - 0.3, 3.2], [z + 0.9, 2], [z + 1.7, 0.3]], pick([0xb39a76, 0xa88c66, 0xc4bcae], hash(s, 940))); else w.lorry(x, y, u, 7, pick([0xf0b92c, 0xf4f4f0, 0xc8372d], hash(s, 941)));
    }
  }
  const HANGAR: P = [7272, 4576];
  if (near([HANGAR], 150)) {
    const z = heightAt(...HANGAR), rod = (a: P, za: number, b: P, zb: number, r: number, c: number) => add({ k: "limb", from: [...a, z + za], to: [...b, z + zb], r0: r, r1: r, c, dark: true });
    for (let k = 0; k < 7; k++) {   // girders along the long side, on columns at both ends
      const o = -48 + k * 16, a0 = -74, a1 = k < 2 ? -20 : 74;
      for (let a = a0; a <= a1; a += k === 0 || k === 6 ? 18.5 : a1 - a0) box(...at(HANGAR, U, a, N, o), U, 1, 1, z, z + 21, { wc: 0x9a5a44, rc: 0xb5705a });
      for (const h of [18, 22]) box(...at(HANGAR, U, (a0 + a1) / 2, N, o), U, a1 - a0, 0.7, z + h - 0.3, z + h + 0.3, { wc: 0xc4bcae, rc: 0xf0ebe0, airy: h === 18 });
      for (let a = a0; a < a1; a += 6.17) { rod(at(HANGAR, U, a, N, o), 18, at(HANGAR, U, a + 3.08, N, o), 22, 0.18, 0xe9e3d6); rod(at(HANGAR, U, a + 3.08, N, o), 22, at(HANGAR, U, a + 6.17, N, o), 18, 0.18, 0xe9e3d6); }
    }
    for (const a of [-74, -37, 0, 37, 74]) rod(at(HANGAR, U, a, N, a > -20 ? -16 : -48), 22, at(HANGAR, U, a, N, 48), 22, 0.22, 0xdcd6ca);
    foundations([[7180, 4632], [7215, 4550], [7262, 4570], [7228, 4650]], 7221, 4601, U);
    yard([[7058, 4560], [7165, 4612], [7205, 4520], [7185, 4508], [7110, 4478], [7090, 4490]], 0.8, 12); yard([[7318, 4478], [7368, 4500], [7392, 4440], [7340, 4425]], 0.8, 13); yard([[7240, 4420], [7420, 4420], [7480, 4210], [7380, 4165], [7240, 4130], [7140, 4390]], 0.05, 14);
    for (const [x, y, l, m] of [[7191, 4488, 26, 19], [7172, 4484, 14, 10], [7195, 4449, 12, 48], [7180, 4464, 6, 26], [7166, 4461, 16, 5]]) box(x, y, U, l, m, z, z + 3.6, { wall: Wall.RIBBON, wc: 0xf0f1ef, rc: l === 14 ? 0xf0dc9a : 0xf0efe9, floor: 3.4 });
    crane(7238, 4540, 0.9); for (const [x, y] of [[7258, 4520], [7150, 4470], [7220, 4425]] as P[]) w.lorry(x, y, U, 9, 0xf0b92c);
  }
  // cranes and stacks where a building came down by the roundabout, tips of rubble in the north, mounds in the south
  yard([[6200, 6788], [6248, 6800], [6296, 6712], [6254, 6688]], 0.5, 15); yard([[6120, 7870], [6160, 7915], [6295, 7890], [6350, 7790], [6300, 7640], [6140, 7740]], 0.16, 16); yard([[8175, 4680], [8295, 4730], [8420, 4340], [8290, 4310], [8150, 4500]], 0.03, 17); yard([[8400, 4300], [8610, 4060], [8630, 3810], [8430, 3790], [8370, 3950]], 0.05, 18); yard([[5890, 6440], [5960, 6540], [6030, 6490], [6160, 6225], [6030, 6165]], 0.04, 19);
  const heap = (x: number, y: number, r: number, s: number) => { if (near([[x, y]], 30)) { const z = heightAt(x, y); for (let k = 0; k < 7; k++) { const a = hash(s, k, 942) * 6.283, q = hash(s, k, 943) * r, m = r * (0.4 + hash(s, k, 944) * 0.4); turn(x + Math.cos(a) * q, y + Math.sin(a) * q, [[z - 1, m * 1.25], [z + m * 0.22, m * 0.85], [z + m * 0.42, m * 0.35], [z + m * 0.46, 0.2]], pick([0xb79f7c, 0xa98f6b, 0xc4b08e], hash(s, k, 945))); } } };
  for (const [k, [x, y, r]] of [[6180, 7850, 14], [6240, 7830, 18], [6275, 7740, 12], [6210, 7780, 10], [8480, 4090, 16], [8540, 3990, 20], [8250, 4600, 14], [7330, 4320, 13], [7300, 4250, 9]].entries()) heap(x, y, r, k);

  // ---- cargo, and what stands alone
  const cargo = ring(CARGO);
  if (cargo && near(cargo, 40)) {
    const p = ccw(cargo), z = g(p), roof = ring(CARGO_ROOF); hall(p, z, 11, { wall: Wall.PLAIN, wc: 0xb9ab95, roof: Roof.METAL, rc: 0xe6ecee }, 0.4, { roof: Roof.METAL, rc: 0xe9edee });
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], [u, l] = heading(a, b); if (l > 30) walk([a, b], 9, 6, (x, y) => { const q: P = [x + u[1] * 0.2, y - u[0] * 0.2]; box(...q, u, 4.4, 0.4, z + 1, z + 5, { wc: 0x5b6a74, rc: 0xdfe3e4 }); box(...q, u, 5.4, 2.4, z + 5.2, z + 5.5, { wc: 0xe3e6e6, rc: 0xf4f4f0 }); const s = Math.round(x + y), d: P = [x + u[1] * 9, y - u[0] * 9]; if (hash(s, 946) < 0.42 && kit.clear(...d, 2)) w.lorry(...d, [u[1], -u[0]], 10, pick([0xc8372d, 0x2f6fae, 0xf4f4f0, 0x2d3238], hash(s, 947))); }); });
    if (roof) { const q = ccw(roof), h = g(q); prism(q, h + 6, h + 7, { wc: 0xe3e6e6, roof: Roof.METAL, rc: 0xf4f4f0 }); posts(offset(q, -1), 9, 6, 0xb9c1c5); }
  }
  for (const id of OPEN) { const p = ring(id); if (p && near(p, 20)) { const q = ccw(p), h = g(q); prism(q, h + 6, h + 6.9, { wc: 0xe3e6e6, roof: Roof.METAL, rc: 0xcfd6d8 }); const e = offset(q, -1); posts([...e, e[0]], 8, 6, 0xb9c1c5); } }
  // the small mosque with its pyramid of a roof, by the main road
  if (near([[6312, 7072]], 40)) { const x = 6312, y = 7072, z = heightAt(x, y); prism(square(x, y, 21, 21), z, z + 7, { wall: Wall.ARCHES, wc: 0xf4f1ea, roof: Roof.PLAIN, rc: 0xe3dfd6, floor: 7 }); prism(square(x, y, 23, 23), z + 7, z + 7.6, { wc: 0xf4f1ea, roof: Roof.PYRAMID, rc: 0x6d7f88, slope: 0.72 }); turn(...at([x, y], U, 14, N, -13), [[z, 1.6], [z + 18, 1.3], [z + 18.3, 2], [z + 19.4, 2], [z + 19.5, 1.1], [z + 24, 1], [z + 30, 0.1]], 0xf4f1ea); }
  // VIP: hedges and cypresses round the lawns
  for (const [x, y] of [[5530, 8110], [5578, 8080], [5612, 8020], [5640, 7960], [5668, 7900], [5605, 7868], [5552, 7950], [5500, 8060]] as P[]) if (near([[x, y]], 20)) for (let k = 0; k < 7; k++) tree(x + (hash(x, k, 948) - 0.5) * 34, y + (hash(y, k, 949) - 0.5) * 34, 1.4 + hash(x, k, 950) * 1.4, k % 3 ? "leaf" : "cypress", k + x);
  for (const [x, y, r] of [[5800, 8022, 13], [6380, 6735, 12], [6194, 7292, 6]]) if (near([[x, y]], 20)) for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283; kit.palm(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, k); for (const [j, c] of [0xd9483c, 0xf0c33c].entries()) turn(...disc(x, y, r * (0.9 - j * 0.2), 9)[k], [[heightAt(x, y), 1.1], [heightAt(x, y) + 0.5, 0.7]], c); }
}
