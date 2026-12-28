// Aska Lara Resort & Spa: a horseshoe of ten floors open to the south, dark brown between ochre end walls under a grey-green mansard, a dark round
// tower behind it, a long river pool and a starfish pool with a thatched island in the garden, two blue courts. Read off satellite images of 2026;
// looks from hotel photographs and Google Street View of 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, offset, thick, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, rect, type Resort, unit } from "./resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f2ec, TAN = 0xc7a57c, OCHRE = 0xc98a42, ROOF = 0x66736a, CANVAS = 0xf2ece0;

/** The horseshoe: round the outside from the western end to the eastern one, then back along the courtyard. */
const WINGS: P[] = [[16115, 6099], [16115, 6126], [16119, 6145], [16127, 6162], [16137, 6178], [16150, 6192], [16157, 6198], [16165, 6191], [16179, 6175], [16189, 6157], [16196, 6137], [16199, 6116], [16197, 6094], [16192, 6074], [16173, 6088], [16176, 6101], [16176, 6121], [16173, 6137], [16170, 6143], [16140, 6144], [16136, 6129], [16135, 6108]];
const RIVER: P[] = [[16161, 6134], [16164, 6133], [16162, 6101], [16165, 6087], [16175, 6063], [16191, 6044], [16203, 6037], [16203, 6026], [16188, 6034], [16173, 6051], [16162, 6071], [16157, 6092], [16156, 6102], [16157, 6113]];
const STAR: P[] = [[16145, 6097], [16150, 6098], [16147, 6081], [16153, 6062], [16149, 6060], [16150, 6050], [16158, 6046], [16162, 6040], [16155, 6044], [16151, 6039], [16142, 6044], [16134, 6042], [16125, 6051], [16123, 6059], [16128, 6056], [16136, 6056], [16141, 6064], [16139, 6078], [16144, 6088]];
/** The wooden walk that crosses the garden pool to the south. */
const BOARDWALK: P[] = [[16152, 6082], [16147, 6068], [16140, 6054], [16133, 6042], [16129, 6028]];

export const marina: Resort = {
  name: "Aska Lara Resort & Spa", zone: ZONES.marina,
  pools: [
    { p: RIVER }, { p: STAR },
    { p: [[16114, 6075], [16109, 6095], [16106, 6090], [16106, 6082], [16109, 6079]] },
    { p: arc([16152, 6044], 4.2, 0, 340, 16), c: C.AZURE },
  ],
  courts: [
    { kind: "tennis", at: [16154, 6250.5], u: [0.9, -0.43], l: 31, w: 16, round: C.ACRYLIC, inner: C.HARD, fence: 3.4 },
    { kind: "tennis", at: [16129, 6263.5], u: [0.9, -0.43], l: 24, w: 14, round: C.HARD, inner: C.ACRYLIC, fence: 3.4 },
    { kind: "basket", at: [16113.5, 6271], u: [0.9, -0.43], l: 9, w: 9, round: C.CLAY },
  ],
  lots: [{ l: [[16132, 6226], [16140, 6208]], full: 0.7 }, { l: [[16168, 6236], [16176, 6226]], full: 0.6 }, { l: [[16101, 6120], [16101, 6142]], full: 0.6 }, { l: [[16106, 6244], [16106, 6178]], full: 0.5 }],
  edges: [
    // the hedges behind the east side and inside the walls
    { l: [[16207, 6016], [16207, 6090], [16206, 6150]], kind: "hedge", h: 3, w: 2.4 }, { l: [[16118, 6013], [16200, 6013.5]], kind: "hedge", h: 2.2 }, { l: [[16101, 6018], [16101, 6112]], kind: "hedge", h: 2.2 },
    { l: [[16210, 6012], [16210, 6195]], kind: "wall", h: 2, c: 0xd8c9ab },
    // the tennis courts' green screen
    { l: [[16118, 6253], [16167, 6231]], kind: "fence", h: 3, c: 0x2f4f3f },
  ],
  rows: [
    { l: [[16158, 6094], [16155, 6068], [16147, 6052]], side: 1, c: CANVAS, step: 3.4 }, { l: [[16154, 6038], [16165, 6041], [16170, 6049]], side: 1, c: CANVAS },
    { l: [[16123, 6066], [16121, 6052], [16127, 6045]], side: -1, step: 3.2 }, { l: [[16143, 6101], [16139, 6092]], side: 1, c: CANVAS }, { l: [[16143, 6036], [16157, 6034]], side: -1, c: 0xc23a44, step: 3.4 },
    { l: [[16120, 6044], [16112, 6048]], side: 1, c: 0xc23a44 }, { l: [[16143, 6017], [16168, 6016.5]], side: 1, c: CANVAS, step: 3.2 },
  ],
  lamps: [BOARDWALK, [[16101, 6150], [16106, 6200], [16111, 6244]], [[16140, 6207], [16150, 6213], [16162, 6228]]],
  palmRows: [[[16152, 6096], [16150, 6078], [16156, 6060], [16166, 6045], [16180, 6030]], [[16100, 6020], [16100, 6096]], [[16120, 6008.5], [16200, 6008.5]], [[16159, 6108], [16154, 6128]]],
  palms: [[16145, 6120], [16148, 6132], [16152, 6112], [16141, 6110], [16166, 6118], [16168, 6132], [16118, 6070], [16111, 6066], [16137, 6070], [16129, 6071], [16176, 6037], [16196, 6020], [16160, 6024], [16137, 6022], [16121, 6090], [16196, 6066]],
  tree(x, y, r, k) {
    if (y > 6200 || x > 16203) return k < 0.5 ? "pine" : "leaf";
    if (x > 16183 && y < 6060 && y > 6036) return null;   // the parasols of the restaurant terrace
    return k < 0.45 ? "palm" : r < 2.2 ? "bush" : "leaf";
  },

  ground({ paint, way, ring, outline }) {
    // ---- pale paving over the whole ground, lawns and beds in the garden
    paint(ccw([[16098, 6011], [16209, 6011], [16209, 6150], [16200, 6200], [16178, 6222], [16168, 6233], [16118, 6253], [16098, 6248]]), C.KORDON);
    paint(ccw([[16157, 6092], [16150, 6096], [16152, 6064], [16160, 6050], [16166, 6057], [16160, 6072]]), C.LAWN);
    paint(ccw([[16164, 6012], [16202, 6013], [16200, 6022], [16188, 6028], [16178, 6040], [16166, 6042], [16170, 6030]]), C.LAWN);
    paint(ccw([[16101, 6014], [16108, 6017], [16105, 6030], [16108, 6046], [16102, 6056]]), C.LAWN); paint(ccw([[16101, 6096], [16108, 6097], [16112, 6114], [16101, 6112]]), C.LAWN);
    paint(ccw([[16150, 6108], [16156, 6108], [16158, 6134], [16152, 6139], [16145, 6136]]), C.LAWN);
    for (const [x, y, r] of [[16124, 6097, 4.6], [16129, 6084, 3.4], [16184, 6083, 3.2], [16186, 6069, 3.6]]) { paint(arc([x, y], r + 0.9, 0, 345, 18), C.PLAZA); paint(arc([x, y], r, 0, 345, 18), C.BEDS); }
    const isle = arc([16133.5, 6066], 7.4, 0, 345, 24); paint(isle, C.PLAZA); paint(arc([16133.5, 6066], 5.6, 0, 345, 24), C.LAWN);
    paint(curve([[16154, 6055], [16158, 6062], [16166, 6061], [16168, 6050], [16160, 6049]], 4), C.BRICKS);
    way(BOARDWALK, 3.2, C.BOARDS); way([[16116, 6076], [16124, 6062], [16140, 6054], [16156, 6044], [16170, 6038]], 2.4, C.BOARDS);
    way([[16152, 6140], [16154, 6116], [16154, 6096], [16160, 6072], [16172, 6050], [16186, 6036], [16200, 6024]], 2.4, C.PAVERS);
    // ---- the drive round the planted ring at the back, the lane along the west front, the red walk
    way([[16096, 6150], [16106, 6160], [16110, 6200], [16118, 6234]], 6, C.TARMAC); way([[16118, 6236], [16132, 6228], [16146, 6232], [16160, 6228], [16170, 6216], [16162, 6208], [16146, 6206], [16132, 6196], [16118, 6170], [16108, 6144], [16097, 6112]], 6.4, C.TARMAC);
    ring(arc([16151, 6220], 11, 0, 345, 24), 6, C.TARMAC); paint(arc([16151, 6220], 8.4, 0, 345, 24), C.DUNE);
    way([[16118, 6247], [16132, 6233]], 2.8, C.BRICKS); paint(ccw([[16111, 6190], [16122, 6200], [16132, 6225], [16124, 6235], [16113, 6232]]), C.LAWN);
    paint(offset(outline(1008082274), 1.6), C.PLAZA);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, table, board, heightAt, on, clear, plant, solar, flags, crowd, plain, coach, palm, cabin, parasol, boulder, fountain, outline } = s, g = heightAt(16157, 6150);
    // ====================== the horseshoe: two storeys of pale stone, seven of dark glass with tan and white bands, the mansard ======================
    const p = ccw(WINGS), base = g + 6.8, eave = base + 21.7;
    prism(p, g - 1.5, base, { wall: Wall.GLASS, wc: 0xd3bd9a, rc: 0xe3d8c4, floor: 3.4 }); prism(offset(p, 0.9), base, base + 0.7, plain(WHITE, 0xe9e2d2));
    prism(p, base + 0.7, eave, { wall: Wall.RIBBON, wc: 0xa98a66, rc: 0xd9d2c2, floor: 3.1 });
    for (let f = 1; f < 7; f++) prism(offset(p, 0.4), base + 0.55 + f * 3.1, base + 0.85 + f * 3.1, plain(0xe6d8bd, 0xe6d8bd));
    prism(offset(p, 0.7), eave, eave + 0.8, plain(WHITE, 0xf0ebe0));
    prism(offset(p, -0.3), eave + 0.8, eave + 3.4, plain(ROOF, 0x59645e));
    // the windows of the mansard, a white frame round each
    walk([...p, p[0]], 4.2, 2, (x, y, dx, dy) => { box(x + dy * 0.1, y - dx * 0.1, [dx, dy], 1.7, 0.6, eave + 1, eave + 2.7, plain(0xe9e6dc, 0x8d968f)); box(x + dy * 0.45, y - dx * 0.45, [dx, dy], 1, 0.15, eave + 1.3, eave + 2.4, plain(0x35444f)); });
    // ochre piers every third bay on the outer and courtyard faces
    walk([...p, p[0]], 8.6, 4, (x, y, dx, dy) => box(x + dy * 0.3, y - dx * 0.3, [dx, dy], 0.9, 0.7, base + 0.7, eave, plain(TAN)));
    // the two ends of the wings: ochre walls framing green-railed balconies, a broad white cornice over them
    for (const [a, b] of [[[16115, 6099], [16135, 6108]], [[16173, 6088], [16192, 6074]]] as [P, P][]) {
      const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t: number, o: number): P => [a[0] + u[0] * t + u[1] * o, a[1] + u[1] * t - u[0] * o];
      for (const t of [1.6, l - 1.6]) box(...at(t, 0.8), u, 3.4, 1.8, g - 0.5, eave, plain(OCHRE, 0xd9a05a));
      for (let f = 0; f < 7; f++) { const z = base + 0.9 + f * 3.1; box(...at(l / 2, 0.55), u, l - 6.6, 0.3, z + 0.9, z + 2.9, plain(0x2f3f44)); box(...at(l / 2, 0.9), u, l - 6.4, 1, z + 0.55, z + 0.9, plain(WHITE)); box(...at(l / 2, 1.35), u, l - 6.4, 0.14, z + 0.9, z + 1.8, plain(0x6fa68c, 0x9fc9b4, { airy: true })); }
      box(...at(l / 2, 0.6), u, l + 1.4, 2.4, eave, eave + 0.9, plain(WHITE));
      // the curved terrace house of two floors in front of each end, on stone columns
      const q = ccw([at(-1, 1), at(l * 0.2, 6.5), at(l * 0.5, 8), at(l * 0.8, 6.5), at(l + 1, 1)]);
      prism(offset(q, -1), g - 1, g + 3.4, { wall: Wall.GLASS, wc: 0xd3bd9a, rc: 0xd3bd9a, floor: 3.4 }); prism(q, g + 3.4, g + 4.4, plain(0xd9c4a0, 0xe9e0cc));
      for (const w of [at(l * 0.08, 3), at(l * 0.3, 6.4), at(l * 0.55, 7.2), at(l * 0.8, 6), at(l * 0.95, 2.6)]) rod(w, g - 0.3, w, g + 3.4, 0.35, 0xe3d6bc);
      walk([q[0], ...q.slice(1), q[0]], 1.8, 0.5, (x, y, dx, dy) => box(x, y, [dx, dy], 1.85, 0.16, g + 4.4, g + 5.3, plain(0xbfd8d6, 0xe9ebea, { airy: true })));
      for (let k = 0; k < 5; k++) { const w = at(l * (0.18 + k * 0.16), 3.4); box(...w, u, 0.9, 0.9, g + 4.4, g + 5, plain(0x55705a, 0x6f8f5a)); }
    }
    // the flat tops: a paler gutter of machinery down each wing, sun panels on the eastern one, the pale triangular roof over the lobby and the bar of rooms across the court
    for (const l of [[[16124.5, 6104], [16126, 6130], [16132, 6153], [16144, 6176], [16155, 6188]], [[16183, 6080], [16187.5, 6108], [16188, 6136], [16181, 6160], [16170, 6178], [16160, 6188]]] as P[][]) {
      for (const q of thick(l, 4.4, false)) prism(q, eave + 3.4, eave + 3.6, plain(0x7b857e, 0x818b84));
      walk(l, 2.6, 1, (x, y, dx, dy, at) => { const k = hash(Math.round(at), Math.round(l[0][0]), 5150); if (k < 0.6) box(x + (k - 0.3) * 3 * dy, y - (k - 0.3) * 3 * dx, [dx, dy], 1 + k * 2, 0.8 + k, eave + 3.6, eave + 4.2 + k, plain(0xb9bec1, k < 0.2 ? 0x8d979c : 0xd9dcdb)); });
    }
    for (let k = 0; k < 8; k++) box(16187.8 + Math.sin(k * 0.45) * 1.2 - k * 0.05, 6108 + k * 3.9, [1, 0.05], 5.4, 2.6, eave + 3.6, eave + 5.2, plain(0x3f4a58, 0x45546a));
    { const t = ccw([[16141, 6155], [16173, 6155], [16157, 6182]]); prism(t, eave + 3.4, eave + 4.4, { roof: Roof.PYRAMID, slope: 0.3, wc: 0x9aab9d, rc: 0xaebfb0 }); }
    prism(ccw([[16142, 6144], [16169, 6144], [16169, 6153], [16142, 6153]]), eave - 3, eave + 3.6, plain(ROOF, 0x5f6b64)); for (let k = 0; k < 7; k++) box(16144.5 + k * 3.7, 6143.8, [1, 0], 1.7, 0.6, eave + 1, eave + 2.8, plain(0xe9e6dc, 0x8d968f));
    board(16156, 6143.4, eave + 3.6, "ASKA LARA", 1.6, 0x2f6fae, WHITE);
    // ====================== the dark round tower behind, its roof split in two, and the pale link to the wings ======================
    { const t = outline(1008082274), z = g + 30; prism(t, g - 1.5, z, { wall: Wall.RIBBON, wc: 0x6f645a, rc: 0x4f5e54, floor: 3.1 }); prism(offset(t, 0.8), z, z + 0.8, plain(0xcfc8ba, 0x55655a)); prism(offset(t, -1), z + 0.8, z + 2, plain(0x4f5e54, 0x61716a));
      box(16184, 6195.5, [0.91, 0.41], 29, 1.2, z + 2, z + 2.15, plain(0x2b332f, 0x2b332f));
      walk([...t, t[0]], 5, 2, (x, y, dx, dy) => box(x, y, [dx, dy], 0.8, 0.6, g, z, plain(0xb98a5a))); }
    block(ccw([[16161, 6190], [16168, 6193], [16180, 6176], [16173, 6171]]), 24, 0xd9cdb4, 0xd2c6ac, { wall: Wall.RIBBON });
    // ====================== the garden: the long canvas pergola by the river pool, sail shades, the round pavilion ======================
    for (let k = 0; k < 9; k++) { const x = 16166 + k * k * 0.14 + k * 1.1, y = 6097 - k * 4.9, z = heightAt(x, y); box(x, y, unit([16166, 6097], [16173 + k, 6070 - k * 2]), 4.6, 5.4, z + 3, z + 3.3, plain(CANVAS, k % 2 ? 0xf6f1e6 : 0xe9e0cc, { airy: true })); for (const e of [-2.4, 2.4]) rod([x + e, y], z, [x + e, y], z + 3, 0.1, 0xd9d3c6); }
    for (const [a, b] of [[[16175, 6056], [16187, 6043]], [[16187, 6043], [16198, 6031]]] as [P, P][]) { const u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = heightAt(...m); box(...m, u, Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.6, 8, z + 4.2, z + 4.5, plain(CANVAS, 0xf4efe2, { airy: true })); for (const e of [-7, 0, 7]) for (const f of [-3.6, 3.6]) rod([m[0] + u[0] * e - u[1] * f, m[1] + u[1] * e + u[0] * f], z, [m[0] + u[0] * e - u[1] * f, m[1] + u[1] * e + u[0] * f], z + 4.3, 0.12, 0xd9d3c6); }
    // two white sails on leaning masts
    for (const [x, y] of [[16146.5, 6026.5], [16170.5, 6027]]) { const c: P[] = [[x - 6.5, y - 6], [x + 6.5, y - 4.6], [x + 6, y + 6], [x - 6, y + 4.6]], sail = c.flatMap((a, i): P[] => { const b = c[(i + 1) % 4]; return [a, [(a[0] + b[0]) / 2 * 0.86 + x * 0.14, (a[1] + b[1]) / 2 * 0.86 + y * 0.14]]; }), z = heightAt(x, y); prism(ccw(sail), z + 4.4, z + 4.7, plain(0xf8f6f0, 0xfaf8f2, { airy: true })); c.forEach((a, i) => rod(a, z, a, z + (i % 2 ? 4.4 : 5.8), 0.16, 0xe9ebea)); for (let k = 0; k < 4; k++) table([x - 3 + (k % 2) * 6, y - 2.6 + Math.floor(k / 2) * 5], 0xf4f1ea, k, 0x8a6242); }
    // the round white pavilion in the south-west corner: a ring wall, a pale dished roof; the canvas tent behind it
    { const c: P = [16117, 6030.5], z = heightAt(...c), ringed = (r: number, ry: number) => arc([0, 0], 1, 0, 345, 24).map(([a, b]): P => [c[0] + a * r * 0.93 - b * ry * 0.3, c[1] + a * r * 0.36 + b * ry]);
      prism(ringed(9, 10.4), z - 0.6, z + 3.6, { wall: Wall.GLASS, wc: 0xe9e4da, rc: 0xf6f4ee, floor: 3.6 }); prism(ringed(9.8, 11.2), z + 3.6, z + 4.2, plain(0xd9d4ca, 0xf8f6f0)); prism(ringed(7.4, 8.8), z + 4.2, z + 4.4, plain(0xe3ddd0, 0xe9e4d8)); turn(...c, [[z + 4.4, 1.6], [z + 4.7, 0.2]], 0x9fc4d8);
      canopy(ccw([[16111, 6040], [16123, 6040], [16117, 6048], [16108, 6054], [16106, 6048]]), 4.6, 0xf6f2e8, { roof: Roof.TENT, slope: 0.3 }); }
    // the thatched island bar, the brown huts by the west wall, the three little roofs of the south gate
    cabin([16133.5, 6066], [0.9, -0.43], 7.6, 0x8a6a4a, false); turn(16133.5, 6066, [[heightAt(16133.5, 6066), 2.2], [heightAt(16133.5, 6066) + 1.1, 2.2]], 0x6a4a32);
    for (const [x, y, w, c] of [[16111, 6063, 6, 0x6d5444], [16119, 6065.5, 6.4, 0x55705a], [16110, 6056.5, 5, 0x6d5444]]) cabin([x, y], [0.95, 0.3], w, c, false);
    for (let k = 0; k < 3; k++) { const q: P = [16116 + k * 5.4, 6012]; block(rect(q, [1, 0], 5, 4.4), 3.2, 0xe3d6bc, 0x7d6a5a, { roof: Roof.HIP, slope: 0.5 }); }
    block(rect([16106.5, 6077], [0.1, 1], 9, 5), 3.2, WHITE, 0xe9e4da);
    // the round stepping stage where the boardwalks cross, rails on the walk over the water
    { const q: P = [16140, 6054], z = heightAt(...q); turn(...q, [[z - 0.3, 4.4], [z + 0.35, 4.4]], 0xd9c4a0); turn(...q, [[z + 0.35, 2.2], [z + 0.6, 2.2]], 0xc9a878); }
    for (const e of [-1.6, 1.6]) walk(BOARDWALK.map(([x, y]): P => [x + e, y - e * 0.4]), 2, 1, (x, y, dx, dy) => { if (Math.hypot(x - 16140, y - 6054) > 4.6) box(x, y, [dx, dy], 2.05, 0.14, heightAt(x, y) + 0.6, heightAt(x, y) + 1.1, plain(0x8a4f34, 0x9a5f40, { airy: true })); });
    fountain([16157.5, 6086], 1.4); for (let k = 0; k < 7; k++) boulder(16158 + hash(k, 5101) * 4, 6086 + hash(k, 5102) * 4, 0.7 + hash(k, 5103) * 0.5, 5104 + k, [0xb9ab94, 0xa89a84]);
    // the restaurant terrace on the east: tables and white parasols; red cloths by the pool
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const q: P = [16188 + i * 4.4 - j * 0.6, 6063 - j * 4.4 - i * 1.6]; if (on(q) && clear(...q, 1)) { table(q, 0xf4f1ea, i + j, 0x4b4038); if ((i + j) % 2) parasol([q[0] + 1.4, q[1] + 1], WHITE, 1.3); } }
    for (const q of [[16150, 6036], [16160, 6036], [16114, 6050], [16124, 6040]] as P[]) parasol(q, 0xc23a44, 1.8);
    crowd(ccw([[16125, 6048], [16150, 6042], [16150, 6080], [16140, 6096]]), 16, 5110); crowd(ccw([[16170, 6050], [16200, 6030], [16196, 6040], [16176, 6064]]), 8, 5111); crowd(RIVER, 10, 5112);
    // ====================== the back: the long white car shelter, the green-roofed house by the courts, the gate and flags, the sign ======================
    for (let k = 0; k < 12; k++) { const x = 16110, y = 6174.5 + k * 6, z = heightAt(x, y); box(x, y, [0.02, 1], 5.9, 10, z + 2.8, z + 3.1, plain(0xe9e4da, k % 2 ? 0xf6f4ee : 0xe3ded2, { airy: true })); for (const e of [-4.6, 4.6]) rod([x + e, y], z, [x + e, y], z + 2.8, 0.1, 0x9aa0a2); }
    { const q: P = [16173, 6241], z = block(rect(q, [0.9, -0.43], 14, 10), 4.2, 0xe3d6bc, 0x5f7a66, { roof: Roof.HIP, slope: 0.3, wall: Wall.GLASS }); solar(rect(q, [0.9, -0.43], 6, 4), z + 5.6, [0.9, -0.43], 2); }
    block(rect([16177, 6229], [0.6, -0.8], 8, 5), 3, 0xd9cdb4, 0x55606c); plant(rect([16177, 6229], [0.6, -0.8], 8, 5), heightAt(16177, 6229) + 3, 3, 5120);
    for (const q of thick([[16115, 6279], [16109, 6268], [16119, 6247]], 3, false)) { const z = heightAt(16112, 6265); prism(q, z + 2.9, z + 3.3, plain(0xe9e4da, 0xd9cdb8, { airy: true })); }
    for (const q of [[16109, 6268], [16114, 6257]] as P[]) rod(q, heightAt(...q), q, heightAt(...q) + 3, 0.14, 0xd9d3c6);
    { const q: P = [16151, 6220]; palm(q, 9); for (let k = 0; k < 5; k++) { const a = k * 1.26; s.bush(q[0] + Math.cos(a) * 3.4, q[1] + Math.sin(a) * 3.4, 1, 5130 + k); } }
    { const q: P = [16101, 6152], z = heightAt(...q); box(...q, [0.1, 1], 4, 3.4, z - 0.4, z + 3, { wall: Wall.GLASS, wc: WHITE, rc: 0xf4f2ec }); box(...q, [0.1, 1], 5, 4.2, z + 3, z + 3.4, plain(WHITE)); box(16096.5, 6147, [1, 0.1], 7, 0.3, z + 1, z + 1.3, plain(0xf4f4f0, 0xc23a34, { airy: true })); }
    flags([[16101, 6158], [16105, 6188]], 8, [0xf4f4f0, 0xc23038, 0x2f5f9e, 0xf0c33c]);
    // the boundary wall of pale stone with white pillars and creeper
    for (const l of [[[16098, 6010], [16209, 6010]], [[16098, 6010], [16098, 6144]], [[16098, 6160], [16098, 6176]]] as [P, P][]) {
      walk(l, 2, 1, (x, y, dx, dy, at) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.05, 0.4, z - 0.5, z + 2, plain(0xd8c9ab, 0xe3d8c0)); if (hash(Math.round(at), 5140) < 0.45) box(x, y - 0.25, [dx, dy], 1.6, 0.2, z + 0.5, z + 2.15, plain(0x5f8a3f, 0x6f9a48)); });
      walk(l, 6, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 0.8, 0.8, heightAt(x, y) - 0.5, heightAt(x, y) + 2.6, plain(0xf4f2ee)));
    }
    { const q: P = [16104, 6008], z = heightAt(...q); turn(...q, [[z - 0.5, 0.7], [z + 9, 0.6]], 0xe9ebea); box(...q, [1, 0], 11, 0.8, z + 9, z + 15, plain(WHITE, 0xd9dcdb)); board(q[0], q[1] - 0.6, z + 11.4, "ASKA LARA", 1.5, 0x2f6fae, WHITE); }
    coach(16102, 6054, [0.02, 1], 7, 0xf4f5f3); coach(16168, 6219, [0.45, -0.89], 11, 0xf4f5f3); coach(16111, 6136, [0.2, 0.98], 7, 0xf4f5f3);
  },
};
