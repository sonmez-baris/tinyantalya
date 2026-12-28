// Kundu: the resort hotels between Lara beach and the mouth of the Aksu (each in a file of kundu/), and what fills the gardens of the older
// ones west of them (local metres).
import { along, builder, type Kit, long, simple } from "./build.ts";
import type { Hand } from "./dumlupinar.ts";
import { GX, GY, SPAN_X, SPAN_Y, type P } from "./geo.ts";
import { area, centroid, hash, inside, lengthOf, offset, walk } from "./grid.ts";
import { adalya } from "./kundu/adalya.ts";
import { atgv } from "./kundu/atgv.ts";
import { baia } from "./kundu/baia.ts";
import { barut } from "./kundu/barut.ts";
import { begrand } from "./kundu/begrand.ts";
import { canal } from "./kundu/canal.ts";
import { concorde } from "./kundu/concorde.ts";
import { crystal } from "./kundu/crystal.ts";
import { delta } from "./kundu/delta.ts";
import { depot } from "./kundu/depot.ts";
import { diva } from "./kundu/diva.ts";
import { dune } from "./kundu/dune.ts";
import { entry } from "./kundu/entry.ts";
import { fame } from "./kundu/fame.ts";
import { grandpark } from "./kundu/grandpark.ts";
import { green } from "./kundu/green.ts";
import { grove } from "./kundu/grove.ts";
import { holiday } from "./kundu/holiday.ts";
import { imperial } from "./kundu/imperial.ts";
import { kremlin } from "./kundu/kremlin.ts";
import { lane } from "./kundu/lane.ts";
import { liberty } from "./kundu/liberty.ts";
import { limak } from "./kundu/limak.ts";
import { lot } from "./kundu/lot.ts";
import { mardan } from "./kundu/mardan.ts";
import { marina } from "./kundu/marina.ts";
import { market } from "./kundu/market.ts";
import { melas } from "./kundu/melas.ts";
import { miracle } from "./kundu/miracle.ts";
import { nirvana } from "./kundu/nirvana.ts";
import { palace } from "./kundu/palace.ts";
import { parkway } from "./kundu/parkway.ts";
import { riverbank } from "./kundu/riverbank.ts";
import { roadGround, roadShapes } from "./kundu/road.ts";
import { royalwings } from "./kundu/royalwings.ts";
import { saturn } from "./kundu/saturn.ts";
import { seginus } from "./kundu/seginus.ts";
import { seginusbeach } from "./kundu/seginusbeach.ts";
import { sherwood } from "./kundu/sherwood.ts";
import { shops } from "./kundu/shops.ts";
import { sirius } from "./kundu/sirius.ts";
import { suites } from "./kundu/suites.ts";
import { titanic } from "./kundu/titanic.ts";
import { topkapi } from "./kundu/topkapi.ts";
import { trendy } from "./kundu/trendy.ts";
import { trt } from "./kundu/trt.ts";
import { venezia } from "./kundu/venezia.ts";
import { villas } from "./kundu/villas.ts";
import { voyage } from "./kundu/voyage.ts";
import { woodside } from "./kundu/woodside.ts";
import { estate } from "./estate.ts";
import { here } from "./kundu/resort.ts";
import { pick } from "./props.ts";
import { C, Roof, Wall, type Known } from "./shapes.ts";
import { seen } from "./soil.ts";
import { measured } from "./measured.ts";

const RESORTS = [trt, barut, nirvana, miracle, titanic, begrand, diva, imperial, palace, fame, concorde, limak, sherwood, royalwings, crystal, baia, liberty, holiday, melas, seginus, seginusbeach, saturn, adalya, atgv, villas, green, venezia, voyage, kremlin, topkapi, mardan, trendy, sirius, grandpark, suites, marina, depot, entry, canal, market, lot, shops, grove, parkway, delta, woodside, lane, dune, riverbank], own = RESORTS.some(r => here(r.zone));
const TREES = own ? measured<number[][]>("kundu-trees.json", []) : [], PICTURE = await seen("kundu-ground.png", 13060, 7640, 5300, own);
/** The hotels, and what lies between them along the road. */
export const kundu = estate(RESORTS, () => TREES, () => PICTURE);
/** The road goes over the grounds it runs along. */
export const kunduRoad = (paint: Kit["paint"], ter: Float32Array) => { if (own) roadGround(paint, ter); };
export const kunduShapes = (kit: Hand, outline: (id: number) => P[]) => kundu.shapes(kit, outline, s => roadShapes(s, TREES, kundu.holds));

/** Storeys and looks for buildings whose shape is just their outline. */
export const KNOWN_KUNDU: Record<number, Known> = {
  1410604368: { floors: 1, wall: Wall.PLAIN, wc: 0xb9c6cc, rc: 0xe3e6e6, roof: Roof.METAL, floor: 9 },
  1413383788: { floors: 4, wall: Wall.BRICK, wc: 0xd98a52, rc: 0xe3dfd6, roof: Roof.FLAT, floor: 3.6 },   // İSTEK okulu
};

/** Club Hotel Sera, on the headland where the cliffs end; returns the way it replaces. */
export function kunduLandmarks({ add, box, heightAt, paint, outline }: Kit & { outline(id: number): P[] }): number[] {
  const { prism, foot } = builder({ add, box, heightAt, paint }), done: number[] = [];
  /** Hands over a building's outline if this section has it, and notes that it is taken care of. */
  const build = (id: number, make: (p: P[], b: number, low: number, c: P) => void) => {
    const p = outline(id);
    done.push(id);
    if (p.length < 3) return;
    const c = centroid(p), { low, mid } = foot(p);
    if (c[0] > GX - 200 && c[0] < GX + SPAN_X + 200 && c[1] > GY - 200 && c[1] < GY + SPAN_Y + 200) make(p, mid, low, c);
  };

  // Club Hotel Sera: a slim white tower with red ends on a low base
  build(268061154, (p, b, low, c) => {
    const u = long(p), l = (along(p, u) + along(p, [-u[0], -u[1]])) * 0.6;
    prism(p, low - 1, b + 7, { wall: Wall.MALL, wc: 0xf6f1e6, rc: 0xe3dccf }); box(c[0], c[1], u, l, 17, b + 6, b + 50, { wall: Wall.BALCONY, wc: 0xf8f5ee, rc: 0xe9e4da, roof: Roof.FLAT, floor: 3.1, seed: 5 });
    for (const e of [-1, 1]) box(c[0] + u[0] * e * (l / 2 + 1.6), c[1] + u[1] * e * (l / 2 + 1.6), u, 3.4, 13, b + 6, b + 52, { wc: 0xb5342e, rc: 0xc8463c });
    box(c[0], c[1], u, 14, 9, b + 50, b + 54, { wc: 0xf4f1ea, rc: 0xb5342e });
  });
  return done;
}

/** Round the pools, on the piers, in the water parks. */
export function sands({ add, box, heightAt, paint, classAt, clear, person, pools, piers, slideways, waterParks }: Kit & {
  classAt(x: number, y: number): number; clear(x: number, y: number, r: number): boolean; person(x: number, y: number, k: number): void;
  pools: P[][]; piers: P[][]; slideways: P[][]; waterParks: P[][];
}) {
  const { turn, slides } = builder({ add, box, heightAt, paint }), inGrid = (x: number, y: number, m = 6) => x > GX + m && y > GY + m && x < GX + SPAN_X - m && y < GY + SPAN_Y - m;
  const CLOTH = [[0xf8f6f0, 0xf4efe2], [0xf8f6f0, 0x2f8fc0], [0xf6efe0, 0xe0b880], [0xf8f6f0, 0xd9482f]];
  const lounger = (x: number, y: number, to: P, b: number, s: number) => box(x, y, to, 1.9, 0.66, b, b + 0.42, { wc: 0xe3ddd0, rc: hash(s, 351) < 0.72 ? 0xf8f6f0 : pick([0x8fc0dc, 0xf0c33c, 0xe0b880], hash(s, 352)) });
  // sunshades and loungers in one or two rows along a pool's edge
  for (const [i, p] of pools.entries()) {
    const a = area(p) < 0 ? p.toReversed() : p, size = area(a);
    if (size < 90 || !inGrid(...centroid(a), 40)) continue;
    const cloth = CLOTH[Math.floor(hash(Math.round(a[0][0]), 353) * CLOTH.length)];
    walk([...a, a[0]], 3.9, 2, (x, y, dx, dy, at) => {
      for (const o of size > 400 ? [2.9, 6.6] : [2.8]) {
        const px = x + dy * o, py = y - dx * o, s = i * 997 + Math.round(at * 3 + o * 11);
        if (hash(s, 354) < 0.2 || (classAt(px, py) !== C.PAVE && classAt(px, py) !== C.TERRACE) || !clear(px, py, 1.5)) continue;
        const b = heightAt(px, py);
        turn(px, py, [[b, 0.1], [b + 2.1, 0.1]], 0xe9e2d4); turn(px, py, [[b + 2.1, 1.35], [b + 2.3, 1.3], [b + 2.8, 0.1]], cloth[o > 5 ? 1 : 0]);
        for (const e of [-0.9, 0.9]) lounger(px + dx * e, py + dy * e, [dy, -dx], b, s + e);
        if (hash(s, 355) < 0.16) person(px + dy * 1.7, py - dx * 1.7, 300000 + s);
      }
    });
    for (let k = 0; k < Math.min(26, size / 70); k++) {   // bathers
      const [cx, cy] = centroid(a), q = hash(i, k, 356) * 6.283, r = Math.sqrt(size) * 0.7 * Math.sqrt(hash(i, k, 357)), x = cx + Math.cos(q) * r, y = cy + Math.sin(q) * r;
      if (classAt(x, y) === C.WATER) { const b = heightAt(x, y); turn(x, y, [[b, 0.34], [b + 0.4, 0.2]], k % 3 ? 0x8a5a40 : 0xd9a07a); if (k % 5 === 0) turn(x + 1.1, y, [[b, 0.7], [b + 0.24, 0.66]], pick([0xf0c33c, 0xe58fa8, 0xd9482f, 0x4f9a6a], hash(k, 358))); }
    }
  }
  // the hotels' piers: posts in the water, white pavilions on the wide parts, loungers between them
  for (const [i, p] of piers.entries()) {
    const a = area(p) < 0 ? p.toReversed() : p, u = long(a), n: P = [-u[1], u[0]], [cx, cy] = centroid(a), half = Math.sqrt(area(a)) * 1.6;
    if (!inGrid(cx, cy, 30)) continue;
    walk([...a, a[0]], 5, 1, (x, y) => turn(x, y, [[-0.5, 0.24], [1.6, 0.24]], 0x7a5a3c));
    if (area(a) < 240) continue;
    const thatch = hash(i, 359) < 0.34, inner = offset(simple(a, 1), -1.2);
    for (let g = -half; g < half; g += 5.4) for (let h = -half; h < half; h += 5.4) {
      const x = cx + u[0] * g + n[0] * h, y = cy + u[1] * g + n[1] * h, s = i * 131 + Math.round(g * 7 + h * 3);
      if (![[1.9, 1.9], [-1.9, 1.9], [1.9, -1.9], [-1.9, -1.9]].every(([e, f]) => inside(inner, x + u[0] * e + n[0] * f, y + u[1] * e + n[1] * f))) continue;
      if (hash(s, 360) < 0.5) {
        box(x, y, u, 3.7, 3.7, 3.2, 3.5, { roof: Roof.HIP, slope: thatch ? 0.7 : 0.35, wc: thatch ? 0xb98d5a : 0xe9e4da, rc: thatch ? 0xc49a62 : 0xf8f6f0 });
        for (const e of [-1.6, 1.6]) for (const f of [-1.6, 1.6]) turn(x + u[0] * e + n[0] * f, y + u[1] * e + n[1] * f, [[0.9, 0.12], [3.2, 0.12]], 0xe9e2d4);
      } else for (const e of [-1.2, 0, 1.2]) lounger(x + n[0] * e, y + n[1] * e, u, 0.9, s + e);
      if (hash(s, 361) < 0.3) person(x + 1.4, y - 1.2, 400000 + s);
    }
  }
  // slides that OpenStreetMap traces: down from a platform in long curves
  for (const [i, l] of slideways.entries()) {
    const size = lengthOf(l), c = pick([0xf0b92c, 0x2f8fc0, 0xd23b2e, 0x3f9a4f, 0xe0662c, 0x8a4fa8], hash(i, 362)), tall = Math.min(12, 3 + size * 0.13);
    if (size < 9 || !inGrid(l[0][0], l[0][1], 20)) continue;
    const g = heightAt(...l[0]);
    walk(l, 0.8, 0, (x, y, dx, dy, at) => { const h = g + 0.7 + (tall - 0.7) * (1 - at / size) ** 0.9; box(x, y, [dx, dy], 1.2, 1.5, h, h + 0.55, { wc: c, rc: c }); if (Math.round(at / 0.8) % 9 === 0) turn(x, y, [[g, 0.16], [h, 0.16]], 0xdfe3e4); });
    box(l[0][0], l[0][1], [1, 0], 3.4, 3.4, g, g + tall, { wall: Wall.BALCONY, wc: 0xe9e4da, rc: 0xf0b92c, floor: 3 });
  }
  for (const [i, p] of waterParks.entries()) {
    const a = area(p) < 0 ? p.toReversed() : p, [cx, cy] = centroid(a), size = area(a);
    if (!inGrid(cx, cy, 40) || slideways.some(l => inside(a, ...l[0]))) continue;
    for (let k = 0, put = 0; k < 24 && put < Math.max(1, Math.min(4, size / 1500)); k++) {
      const q = k * 2.4 + i, r = Math.sqrt(k / 24) * Math.sqrt(size) * 0.45, x = cx + Math.cos(q) * r, y = cy + Math.sin(q) * r;
      if (!inside(a, x, y) || !clear(x, y, 9)) continue;
      slides(x, y, i + k, 9 + hash(i, k, 363) * 4); put++;
    }
  }
}
