// Where the road to Aksu crosses the Düden: the tramway's broad deck between the carriageways, and beside them the Seljuk bridge
// of the 13th century, Cırnık Köprüsü, with its bend and the long causeway that leads up to it. Courses were read off satellite
// images, the arches off photographs taken from the bank and from a drone.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { hash, thick, walk } from "./grid.ts";
import { pick } from "./props.ts";
import { C, Roof, Wall } from "./shapes.ts";

/** The footway that runs over the old bridge, and the outline of the river there, as wide as a pond. */
export const CIRNIK = 375849885, BROAD = 321793886;
/** Both tracks lie on one slab of concrete. */
export const TRACKS = new Set([442270019, 533671771]), SLAB: { p: P[]; width: number } = { p: [[3676.4, 4594], [3677.6, 4614.9], [3682.3, 4690.6], [3684.2, 4724]], width: 15.4 };

/** From the causeway in the north over the arches down to the road: x, y and how high the paving lies. */
const COURSE: [number, number, number][] = [[3720.8, 4740, 55.5], [3736.7, 4721.1, 55.7], [3751.7, 4704.2, 55.8], [3765.8, 4687.3, 56], [3772.5, 4676.4, 56.3], [3774.5, 4668.5, 56.5], [3772.5, 4661.5, 56.7], [3762.5, 4651.6, 57], [3751.7, 4642.6, 57], [3741.7, 4633.7, 56.8], [3733.3, 4624.7, 56.6], [3727.5, 4615.8, 56.4], [3724.2, 4607.8, 56.2], [3722, 4600.9, 56.1], [3716.7, 4591, 56], [3710, 4581, 56], [3703.3, 4571.1, 55.9]];
const WIDE = 4.8, SPRING = 52.6, FIRST: P = [3765.6, 4654.6];   // where the first arch stands in the water
/** Metres from there to the middle of each arch, and half its span: three wide ones, then low ones among the reeds. */
const ARCHES: P[] = [[4, 3.1], [12.6, 3.1], [21.2, 3.1], [37, 1.5], [52, 2]];
/** The wall along the northern bank, from the road to the first arch. */
const QUAY: P[] = [[3710, 4672.8], [3726.7, 4671.4], [3741.7, 4669.5], [3753.3, 4665.5], [3762.5, 4657.5]];

const HERE = GX < 3800 && GX + TW > 3600 && GY < 4770 && GY + TH > 4550;
export function cirnikGround(paint: Kit["paint"]) {
  if (HERE) for (const q of thick(SLAB.p, SLAB.width + 1.4, false)) paint(q, C.SHOULDER, o => o !== C.ASPHALT && o !== C.LINE && o !== C.BALLAST && o !== C.RAIL && o !== C.PAVERS && o !== C.RIVER);
}

export function cirnikShapes(kit: Kit & { tree(x: number, y: number, r: number, kind: "bush", seed: number): void }) {
  if (!HERE) return;
  const { add, box, heightAt, tree } = kit, { prism, turn } = builder(kit), plain = { roof: Roof.PLAIN, bright: true };
  // the course every half metre, its corners rounded
  const raw: [number, number, number][] = []; let at = 0;
  const long = COURSE.slice(1).map((q, i) => Math.hypot(q[0] - COURSE[i][0], q[1] - COURSE[i][1]));
  COURSE.slice(1).forEach((q, i) => { const p = COURSE[i]; for (; at < long[i]; at += 0.5) { const t = at / long[i]; raw.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); } at -= long[i]; });
  const l = raw.map((_, i) => { const r = Math.min(8, i, raw.length - 1 - i); let x = 0, y = 0, h = 0; for (let k = -r; k <= r; k++) { x += raw[i + k][0]; y += raw[i + k][1]; h += raw[i + k][2]; } return [x, y, h].map(v => v / (2 * r + 1)); });
  const from = l.reduce((b, q, i) => (Math.hypot(q[0] - FIRST[0], q[1] - FIRST[1]) < Math.hypot(l[b][0] - FIRST[0], l[b][1] - FIRST[1]) ? i : b), 0) * 0.5;
  l.slice(1).forEach(([x, y, top], i) => {
    const o = l[i], d = Math.hypot(x - o[0], y - o[1]) || 1, u: P = [(x - o[0]) / d, (y - o[1]) / d], m: P = [(x + o[0]) / 2, (y + o[1]) / 2], s = i * 0.5 + 0.25 - from;
    const arch = ARCHES.find(a => Math.abs(s - a[0]) < a[1]), crown = arch ? SPRING + Math.sqrt(arch[1] ** 2 - (s - arch[0]) ** 2) : 0, low = Math.min(heightAt(...m), SPRING) - 0.8, tone = pick([0xb7ad99, 0xc2b8a4, 0xaea48f, 0xbcb19c], hash(Math.floor(i / 3), 1160));
    if (arch) { box(...m, u, 0.56, WIDE + 0.12, crown, crown + 0.5, { ...plain, wc: 0xd9cfba, rc: 0xd9cfba }); box(...m, u, 0.56, WIDE, crown + 0.5, top, { ...plain, wc: tone, rc: tone }); }
    else box(...m, u, 0.56, WIDE, low, top, { ...plain, wall: Wall.STONE, wc: tone, rc: tone });
    // reeds and bushes at its feet, but not before the wide arches
    if (s > 26 && s < 60 && !arch) for (const e of [-1, 1]) for (let k = 0; k < 3; k++) { const n = i * 6 + k + (e > 0 ? 3 : 0), r = WIDE / 2 + 0.5 + hash(n, 1161) * 2.6, q: P = [m[0] - u[1] * e * r, m[1] + u[0] * e * r], g = heightAt(...q); if (hash(n, 1162) < 0.75) add({ k: "limb", from: [...q, g], to: [q[0] + hash(n, 1163) * 0.5, q[1], g + 1.2 + hash(n, 1164) * 1.2], r0: 0.18, r1: 0.07, c: pick([0x6f9a3c, 0x82ab46, 0x568030, 0x94b254], hash(n, 1165)), airy: true, dark: true }); if (k === 0 && i % 7 === 0) tree(...q, 1 + hash(n, 1166) * 0.8, "bush", n); }
  });
  // paving, a moulding, and parapets on both sides, in pieces of four metres
  const side = (i: number, o: number): P => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [l[i][0] - ((b[1] - a[1]) / d) * o, l[i][1] + ((b[0] - a[0]) / d) * o]; };
  const ribbon = (i: number, o0: number, o1: number, b: number, t: number, wc: number, rc: number) => { const n = Math.min(8, l.length - 1 - i), k = Array.from({ length: n + 1 }, (_, j) => i + j); prism([...k.map(j => side(j, o0)), ...k.reverse().map(j => side(j, o1))], b, t, { ...plain, wc, rc }); };
  for (let i = 0; i < l.length - 1; i += 8) {
    const top = l[Math.min(l.length - 1, i + 4)][2], h = WIDE / 2;
    ribbon(i, -h - 0.16, h + 0.16, top - 0.3, top - 0.1, 0xd3c9b6, 0xe3dac8); ribbon(i, -h + 0.3, h - 0.3, top - 0.1, top + 0.08, 0xcfc2a8, 0xdccfb4);
    for (const [a, b] of [[-h, -h + 0.42], [h - 0.42, h]]) ribbon(i, a, b, top - 0.1, top + 0.74, 0xcfc6b4, 0xe9e2d3);
  }
  walk(QUAY, 2, 1, (x, y, dx, dy) => { const g = heightAt(x - dy * -2.4, y + dx * -2.4), b = Math.max(g, heightAt(x - dy * 2.4, y + dx * 2.4)); box(x, y, [dx, dy], 2.08, 1.2, SPRING - 0.9, b + 0.3, { ...plain, wc: 0xb7ad99, rc: 0xdfd6c3 }); });
  for (const [x, y] of [[3702.4, 4572.6], [3704.6, 4570]] as P[]) { const g = heightAt(x, y); turn(x, y, [[g, 0.22], [g + 0.9, 0.2]], 0x6a6258); }   // posts that keep cars off it
}
