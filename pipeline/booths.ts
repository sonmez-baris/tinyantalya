// The ticket booths where cars enter Konyaaltı's beach park: two at the foot of Varyant and three at the western end,
// with the car park beside those (local metres, placed on satellite images).
import { builder, type Kit } from "./build.ts";
import type { P } from "./geo.ts";
import { hash, smooth, thick, walk } from "./grid.ts";
import { C, Roof } from "./shapes.ts";
import { FOOT, ROADWAY, VARYANT } from "./varyant.ts";

/** The street that comes in from the west, wide open around its booths. */
export const GATE = 614849323;
const PLAZA: P[] = [[-2862, -2541], [-2860.8, -2534], [-2851.7, -2506.7], [-2844, -2486.7], [-2835, -2468], [-2828, -2453], [-2820, -2446.7], [-2813.3, -2426.7], [-2806.7, -2413], [-2799, -2402], [-2787, -2391], [-2784, -2397], [-2813, -2457.8], [-2833, -2500.8], [-2852, -2538]];
/** Where they stand: the spot on the road, and how far to its left each booth is. */
const AT: Record<number, { spot: P; off: number[] }> = {
  [VARYANT]: { spot: [-2173.7, -1287.2], off: [-2.6, 2.6] },
  [GATE]: { spot: [-2830.7, -2480], off: [-6.6, -2.2, 2.2] },
};
/** The car park's middle line, and how far out its two rows of cars stand. */
const LOT: [P, P] = [[-2875, -2531], [-2781, -2334]], ROW = 7.3;

const reach = (road: P[], [x, y]: P) => { let best = 1e9, spot = 0; walk(road, 0.5, 0, (px, py, _dx, _dy, at) => { const d = Math.hypot(px - x, py - y); if (d < best) { best = d; spot = at; } }); return spot; };

/** How far to the right of the road's line cars drive, there and back: round the booths or between them. */
export function lanesPast(id: number, road: P[]): [(at: number) => number, (at: number) => number] | undefined {
  if (id === FOOT) return [() => 2.6, () => 1.6];
  const b = AT[id];
  if (!b) return;
  const spot = reach(road, b.spot), pass = ([wide, by]: P) => (at: number) => wide + (by - wide) * (1 - smooth(7, 28, Math.abs(at - spot)));
  return id === GATE ? [pass([1.95, 4.4]), pass([0, 0])] : [pass([2.6, 5.4]), pass([1.6, 5.4])];
}

export function boothGround(paint: Kit["paint"], varyant: P[]) {
  const spot = reach(varyant, AT[VARYANT].spot);
  walk(varyant, 1, 0, (x, y, dx, dy, at) => {
    const r = ROADWAY / 2 + 2 * (1 - smooth(12, 26, Math.abs(at - spot)));
    if (Math.abs(at - spot) < 26) for (const q of thick([[x - dy * r, y + dx * r], [x + dy * r, y - dx * r]], 1.4, false)) paint(q, C.SETTS, o => o === C.SIDEWALK);
  });
  paint(PLAZA, C.ASPHALT, o => o !== C.LINE);
  walk(LOT, 2.6, 1.3, (x, y, dx, dy) => { for (const s of [-1, 1]) for (const q of thick([[x - dy * s * (ROW - 2.4), y + dx * s * (ROW - 2.4)], [x - dy * s * (ROW + 2.4), y + dx * s * (ROW + 2.4)]], 0.18, false)) paint(q, C.LINE, o => o === C.PARKING); });
}

export function boothShapes(kit: Kit & { roads: Map<number, P[]>; car(x: number, y: number, u: P, seed: number): void }) {
  const { add, box, heightAt, roads, car } = kit, { prism, turn } = builder(kit);
  for (const [id, { spot, off }] of Object.entries(AT)) {
    const road = roads.get(Number(id));
    if (!road) continue;
    const at0 = reach(road, spot);
    walk(road, 1, 0, (x, y, dx, dy, at) => {
      if (at !== Math.round(at0)) return;
      const u: P = [dx, dy], to = (l: number, o: number): P => [x + dx * l - dy * o, y + dy * l + dx * o];
      for (const o of off) {
        const c = to(0, o), g = heightAt(...c), b = g + 0.22;
        box(...c, u, 5.4, 2.3, g - 0.6, b, { wc: 0xc9c4ba, rc: 0xdedad0 });
        // a white cabin with rounded corners, dark panes all round, and its air conditioner behind
        const shell = (w: number, l: number, r: number): P[] => [[-l, -w + r], [-l + r, -w], [l - r, -w], [l, -w + r], [l, w - r], [l - r, w], [-l + r, w], [-l, w - r]].map(([a, e]) => to(a, o + e));
        prism(shell(0.95, 1.25, 0.3), b, b + 2.6, { roof: Roof.PLAIN, wc: 0xe6eaee, rc: 0xffffff });
        for (const s of [-1, 1]) { box(...to(s * 1.27, o), [-dy, dx], 0.9, 0.08, b + 0.9, b + 2.1, { wc: 0x33415c, rc: 0x33415c }); box(...to(0, o + s * 0.97), u, 1.3, 0.08, b + 1, b + 2.1, { wc: 0x33415c, rc: 0x33415c }); }
        prism(shell(1.08, 1.38, 0.35), b + 2.5, b + 2.85, { roof: Roof.PLAIN, wc: 0xc4ccd3, rc: 0xffffff });
        box(...to(-1.85, o), u, 0.7, 1, b, b + 1.1, { wc: 0xe9ebec, rc: 0xf7f8f8 });
        for (const s of [-1, 1]) for (let l = 3.2; l < 13; l += 1.6) { const q = to(s * l, o + (l < 6.5 ? 0.9 : 0.3)); turn(...q, [[heightAt(...q), 0.19], [heightAt(...q) + 1, 0.15]], 0xe2502c); if (l < 6.5) { const e = to(s * l, o - 0.9); turn(...e, [[heightAt(...e), 0.19], [heightAt(...e) + 1, 0.15]], 0xe2502c); } }
      }
      const edge = Number(id) === GATE ? [-6.9] : [-7.7, 7.7];
      for (const o of edge) for (const l of [-9, 9]) { const q = to(l, o); add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q), h: 7, warm: true }); }
    });
  }
  walk(LOT, 2.6, 2.6, (x, y, dx, dy, at) => { for (const s of [-1, 1]) { const k = Math.round(at * 10) + s * 7 + 8300; if (hash(k, 181) < 0.9) car(x - dy * s * ROW, y + dx * s * ROW, hash(k, 182) < 0.5 ? [-dy, dx] : [dy, -dx], k); } });
}
