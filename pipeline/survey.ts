// Measured by hand against aerial photographs: squares, terraces and pools the open data leaves out or has wrong, the
// looks of whole compounds, and footprints that are no longer there (local metres).
import { GX, GY, SPAN_X, SPAN_Y, type P } from "./geo.ts";
import { builder, type Kit } from "./build.ts";
import { disc, inside, thick } from "./grid.ts";
import { CLEARED_WEST } from "./liman.ts";
import { C, Wall } from "./shapes.ts";

/** Rocky heads between the beaches: no sand on them. */
export const CAPES: [number, number, number][] = [[8890, 640, 80], [9448, 545, 88], [10018, 912, 42]];
export const onCape = (x: number, y: number) => CAPES.some(([a, b, r]) => Math.hypot(x - a, y - b) < r);

/** Car parks on the map that are bare ground. */
export const UNPAVED = new Set([1080299319, 442430159, 737216023]);

/** Quarters of two- and three-storey houses under tiles, and ones whose blocks of flats have tiled roofs. */
export const VILLAS: P[][] = [
  [[9180, 1190], [9330, 1190], [9480, 1120], [9620, 1190], [9860, 1170], [9860, 960], [9700, 900], [9380, 900], [9230, 1000]],   // Örnekköy
  [[6167, -922], [6257, -922], [6277, -1033], [6190, -1033]]
];
export const TILED: P[] = [[6057, -962], [6203, -962], [6210, -1153], [6057, -1153]];

/** Nothing the footprint data has here is still standing, or it is drawn by hand. */
const CLEARED: P[][] = [
  ...CLEARED_WEST,
  disc(-671, -239, 32, 16),
  ...([[-2447, -1709], [-2250, -976], [-4966, -4131]] as P[]).map(q => disc(...q, 8, 12)),   // open tennis courts, seen as roofs
  [[7800, 580], [7840, 602], [7893, 515], [7858, 496]],
];
export const cleared = (x: number, y: number) => CLEARED.some(p => inside(p, x, y));

/** A mapped pool that is drawn by hand: the one in Atatürk Parkı is a circle with a tail. */
export const oldPool = (x: number, y: number) => Math.hypot(x + 1287, y + 714) < 9;

/** The ground of squares and terraces. Roads, tracks and the sea keep theirs. */
export function surveyGround({ paint }: Pick<Kit, "paint">) {
  const road = new Set<number>([C.ASPHALT, C.LINE, C.BALLAST, C.RAIL, C.SEA, C.PARKING]), on = (o: number) => !road.has(o);
  const strip = (l: P[], w: number, c: number, caps = true) => { for (const q of thick(l, w, caps)) paint(q, c, on); };
  // Club Hotel Sera's terraces on the headland
  paint([[9900, 1040], [9960, 1050], [10030, 1020], [9998, 942], [9977, 908], [9900, 900], [9880, 960]], C.TERRACE, o => on(o) && o !== C.SAND);
  // the go-kart track by the creek
  strip([[13858, 4541], [13884, 4541], [13896, 4496], [13882, 4478], [13864, 4484], [13870, 4512], [13858, 4522], [13858, 4541]], 7, C.ASPHALT);
}

/** The things that stand on them. */
export function surveyShapes({ add, box, heightAt, paint }: Kit) {
  const { prism } = builder({ add, box, heightAt, paint }), here = (x: number, y: number) => x > GX + 60 && y > GY + 60 && x < GX + SPAN_X - 60 && y < GY + SPAN_Y - 60;
  if (here(7850, 550)) {   // the long black wedge of a building beside the Düden
    const p: P[] = [[7810, 579], [7860, 503], [7883, 515], [7840, 595]], b = heightAt(7846, 548);
    prism(p, b - 1, b + 11, { wall: Wall.GLASS, wc: 0x6a7076, rc: 0x4b5056 }); for (let k = 0; k < 6; k++) box(7826 + k * 7.6, 576 - k * 12.6, [0.89, 0.455], 14, 3, b + 11, b + 12.2, { wc: 0x5b6167, rc: 0x6a7076 });
  }
}
