// The old cotton mill of DokumaPark (today the science centre, the museums and the booksellers' street): one huge low hall, 81 by 196 m, under thirty-three
// saw-tooth strips of terracotta tiles, 6 m each, the short steep face to the north; a glazed court cut into its north-eastern side; white walls whose ends
// show the teeth; the science centre's porch on the western side; along the southern end the wooden booths of the Sahaflar Çarşısı under a dark wall.
// Measured from the satellite picture of 2026 (the strips' period and direction, the court, the roof boxes) and photographs (porch, booths).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import type { Ground, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

/** The north-western corner, the unit vector along the short sides (north-east) and the one down the long ones (south). */
const A: P = [-3931.9, 1454.2], U: P = [0.899, 0.438], V: P = [0.438, -0.899];
/** A point u metres along the northern end and t metres down the hall. */
export const hall = (u: number, t: number): P => [A[0] + U[0] * u + V[0] * t, A[1] + U[1] * u + V[1] * t];
const rect = (u0: number, u1: number, t0: number, t1: number) => ccw([hall(u0, t0), hall(u1, t0), hall(u1, t1), hall(u0, t1)]);
const WIDE = 81, LONG = 196, EAVE = 5.6, RIDGE = 7.5, STEEP = 2.2, COURT = { u: 58.8, t0: 65, t1: 94 };
const PLASTER = 0xefe9dc, TILE = 0xb9705a, SHADE = 0x744036, WOOD = 0xb5713d, SLATE = 0x4a5a6c;

export function factoryGround(g: Ground) {
  // the paved lanes round the hall, the booksellers' street to the south
  g.paint(rect(-4, 86, -5, LONG + 3), C.PAVERS);
  g.paint(rect(-2, 83, LONG, LONG + 15), C.SETTS);
}

export function factory(s: Stage) {
  const z = s.heightAt(...hall(40, 100)), { box, plain, rod, prism } = s;
  /** One face of a tooth from t0 to t1, the roof at h0 and h1 there. */
  const face = (w: number, t0: number, t1: number, h0: number, h1: number, rc: number) => {
    const k = (h1 - h0) / (t1 - t0);
    prism(rect(0, w, t0, t1), z - 1, z + Math.max(h0, h1), { wall: Wall.PLAIN, roof: Roof.SEAM, wc: PLASTER, rc, plane: [k * V[0], k * V[1], z + h0 - k * (t0 + A[0] * V[0] + A[1] * V[1])] });
  };
  // the teeth: each rises steeply from its valley on the north and falls gently for the rest of the 6 m
  for (let valley = -4.7; valley < LONG; valley += 6) {
    const high = (t: number) => (t - valley < STEEP ? EAVE + ((RIDGE - EAVE) * (t - valley)) / STEEP : RIDGE - ((RIDGE - EAVE) * (t - valley - STEEP)) / (6 - STEEP));
    const cuts = [valley, valley + STEEP, valley + 6, COURT.t0, COURT.t1, 0, LONG].filter(t => t >= Math.max(0, valley) && t <= Math.min(LONG, valley + 6)).sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [t0, t1] = [cuts[i], cuts[i + 1]], m = (t0 + t1) / 2, w = m > COURT.t0 && m < COURT.t1 ? COURT.u : WIDE;
      if (t1 - t0 > 0.05) face(w, t0, t1, high(t0), high(t1), m - valley < STEEP ? SHADE : TILE);
    }
    // the white verge over the western gables, the ridge's cap
    const [a, b, c] = [valley, valley + STEEP, valley + 6].map(t => Math.max(0, Math.min(LONG, t)));
    if (b > a) rod(hall(-0.15, a), z + high(a), hall(-0.15, b), z + high(b), 0.18, 0xf7f4ec);
    if (c > b) rod(hall(-0.15, b), z + high(b), hall(-0.15, c), z + high(c), 0.18, 0xf7f4ec);
    if (valley + STEEP > 0 && valley + STEEP < LONG) rod(hall(0, valley + STEEP), z + RIDGE + 0.1, hall(valley + STEEP > COURT.t0 && valley + STEEP < COURT.t1 ? COURT.u : WIDE, valley + STEEP), z + RIDGE + 0.1, 0.16, 0xd6957c);
  }
  // tall windows down the western side, two to a bay, and a dark plinth
  for (let t = 3.2; t < LONG - 2; t += 3) {
    if (t > 144 && t < 164) continue;
    const q = hall(-0.1, t);
    box(q[0], q[1], V, 1.5, 0.14, z + 1.1, z + 4.1, plain(0x3c5266, 0x3c5266, { airy: true, neon: (t * 7) % 5 < 2 ? 0xd9a35c : undefined }));
    box(q[0], q[1], V, 1.9, 0.2, z + 4.1, z + 4.45, plain(0xfaf8f2, 0xfaf8f2, { airy: true }));
  }
  { const q = hall(-0.1, LONG / 2); box(q[0], q[1], V, LONG, 0.12, z - 0.4, z + 0.6, plain(0xb9a58c)); }
  // porches with little pyramid roofs along the western side
  for (const t of [44, 71, 97, 124, 182]) prism(rect(-4.2, 0.1, t - 3.4, t + 3.4), z - 0.5, z + 4, { wall: Wall.OLD, roof: Roof.HIP, slope: 0.45, wc: PLASTER, rc: 0xc2654a, floor: 4 });
  // the science centre's porch: a flat white canopy on square columns before the glass doors, its name over them
  {
    const q = hall(-5.4, 154);
    prism(rect(-6.4, 0.1, 145, 163), z + 4.6, z + 5.5, { roof: Roof.FLAT, wc: 0xf7f4ec, rc: 0xe9e4da });
    for (const t of [146, 150, 158, 162]) box(...hall(-5.8, t), V, 0.7, 0.7, z, z + 4.6, plain(0xfaf8f2));
    box(...hall(-0.1, 154), V, 6, 0.2, z, z + 3.6, plain(0x26343f, 0x26343f, { airy: true, neon: 0xc99a5a }));
    for (let k = 0; k < 3; k++) box(...hall(-6.6 - k * 0.6, 154), V, 16 - k, 0.7, z - 0.4, z + 0.5 - k * 0.17, plain(0xd9d3c4, 0xe4dfd2));
    s.board(q[0] - 2.5, q[1] - 1, z + 5.6, "BILIM MERKEZI", 1, 0x1d4f91, 0xf7f4ec, true);
  }
  // the roof: two white box rooms, rows of air handlers, a little square lantern at the northern end
  for (const [u, t, l, w] of [[20, 152, 17, 8], [27, 182, 8, 6.5]] as const) box(...hall(u, t), U, l, w, z + EAVE, z + RIDGE + 1.6, plain(0xdfdfda, 0xf1f1ec));
  for (const [u, t, n] of [[24, 100, 4], [36, 103, 5], [52, 112, 3], [27, 130, 4], [33, 154, 4], [58, 168, 3]] as const) for (let k = 0; k < n; k++) box(...hall(u + k * 1.7, t), U, 1.3, 1, z + EAVE, z + RIDGE + 0.5, plain(0xa9afb2, 0xd3d6d6));
  prism(rect(66, 71, 24, 29), z + EAVE, z + RIDGE + 2, { wall: Wall.OLD, roof: Roof.HIP, slope: 0.7, wc: PLASTER, rc: TILE, floor: 2.4 });
  // the court: a flat glass roof with a pattern of white frames, lower than the teeth, inside a dark kerb
  {
    const u0 = COURT.u, u1 = WIDE, t0 = COURT.t0, t1 = COURT.t1;
    prism(rect(u0, u1, t0, t1), z - 1, z + 4.4, { wall: Wall.GLASS, roof: Roof.FLAT, wc: 0x56636c, rc: 0x87939b });
    const lid = z + 5.25, white = plain(0xe9edee, 0xf1f4f4);
    for (let u = u0 + 2; u < u1 - 1; u += 4.4) box(...hall(u, (t0 + t1) / 2), V, t1 - t0 - 3, 0.3, z + 4.4, lid, white);
    for (let t = t0 + 2; t < t1 - 1; t += 5) box(...hall((u0 + u1) / 2, t), U, u1 - u0 - 3, 0.3, z + 4.4, lid, white);
    for (let u = u0 + 4.2; u < u1 - 2; u += 4.4) for (let t = t0 + 3.2; t < t1 - 2; t += 2.5) box(...hall(u, t), V, 0.9, 1.4, z + 4.4, lid, plain(0xc9d3d6, 0xd9e0e2));
  }
  booths(s, z);
}

/** The booksellers' street: two rows of wooden booths under little gables, lamps between, the hall's dark wall with its name behind. */
function booths(s: Stage, z: number) {
  const { box, plain, prism, person, lamp } = s;
  // the dark wall behind, and the name over the western mouth of the street
  box(...hall(WIDE / 2, LONG + 0.15), U, WIDE, 0.25, z + 3.4, z + 5.2, plain(SLATE));
  const gate = hall(-1.5, LONG + 7);
  for (const e of [-4.5, 4.5]) box(...hall(-1.5, LONG + 7 + e), U, 0.6, 0.6, z, z + 4.6, plain(WOOD));
  s.board(gate[0], gate[1] - 0.3, z + 4.2, "SAHAFLAR", 1, 0xf7f4ec, 0x7a4526, true);
  for (const [t, open] of [[LONG + 2.2, 1], [LONG + 11.6, 0]] as const) for (let u = 1.5, k = 0; u < WIDE - 3; u += 4.4, k++) {
    prism(rect(u, u + 4, t - 2, t + 1.8), z - 0.3, z + 2.9, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.55, wc: WOOD, rc: open && k % 3 === 1 ? 0xc7755a : 0xb4604a });
    const d = hall(u + 2, t + 1.86);
    if (open) {
      box(d[0], d[1], U, 2.4, 0.1, z, z + 2.2, plain(0x3a2b22, 0x3a2b22, { airy: true, neon: k % 3 === 0 ? 0xe0a860 : undefined }));
      box(d[0], d[1], U, 2.8, 0.16, z + 2.2, z + 2.55, plain(0xf1ead8, 0xf1ead8, { airy: true }));
      if (k % 2 === 0) box(...hall(u + 1.4, t + 2.6), U, 1.6, 0.8, z, z + 0.9, plain(0x8a5a34, [0xd9c08a, 0xb94a3a, 0x3f6f9a, 0x5a8a4a][k % 4]));
    }
  }
  for (let u = 6; u < WIDE - 4; u += 13) { lamp(hall(u, LONG + 7), 3.6); person(...hall(u + 4, LONG + 6 + (u % 3)), 300 + u); person(...hall(u + 7, LONG + 8), 360 + u); }
}
