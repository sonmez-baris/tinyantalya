// Expo 2016's grounds in Aksu, where the climate summit COP31 met in November 2026, part by part (each in a file of expo/), and two kilometres
// of plain round them: fields, orchards and tracks as satellites saw them in the summer of 2026 (local metres).
import sharp from "sharp";
import { ccw } from "./craft.ts";
import { estate } from "./estate.ts";
import { congress } from "./expo/congress.ts";
import { dome } from "./expo/dome.ts";
import { entrance } from "./expo/entrance.ts";
import { garden } from "./expo/garden.ts";
import { halls } from "./expo/halls.ts";
import { institute } from "./expo/institute.ts";
import { lake } from "./expo/lake.ts";
import { inJunction, onVerge } from "./expo/road.ts";
import { northpark } from "./expo/northpark.ts";
import { riverside } from "./expo/riverside.ts";
import { science } from "./expo/science.ts";
import { southpark } from "./expo/southpark.ts";
import { tower } from "./expo/tower.ts";
import { G, GH, GW, GX, GY, type P } from "./geo.ts";
import { fillPoly, hash, inside } from "./grid.ts";
import { here, type Stage } from "./kundu/resort.ts";
import { EXPO } from "./region.ts";
import { pick } from "./props.ts";
import { C, type Known, Roof, Wall } from "./shapes.ts";
import { measured, picture } from "./measured.ts";
import { seen } from "./soil.ts";

/** The pictures' left and upper edge, and how wide they are. */
const X0 = 6900, Y0 = 11200, Y1 = 17360, WIDE = 7060, PARK = { x0: 9400, y1: 14900, w: 2100 };
const own = here(EXPO, 500);
const TREES = own ? crowns() : [], PICTURE = await seen("expo-ground.png", PARK.x0, PARK.y1, PARK.w, own), FIELDS = own && picture("expo-fields.png") ? await sharp(picture("expo-fields.png")!).greyscale().raw().toBuffer() : Buffer.alloc(0);
/** Every crown in the plain, five bytes each: an eighth of a metre from the corner, twice, and a fortieth of its radius. */
function crowns() { const b = picture("expo-trees.bin") ?? Buffer.alloc(0); return Array.from({ length: b.length / 5 }, (_, i) => [X0 + b.readUInt16LE(i * 5) / 8, Y0 + b.readUInt16LE(i * 5 + 2) / 8, b[i * 5 + 4] / 40]); }

export const expo = estate([halls, entrance, dome, garden, lake, tower, congress, science, northpark, southpark, institute, riverside], () => TREES, () => PICTURE);
/** The plain round the grounds, out into the mist. */
const PLAIN = own ? EXPO.map(([x, y]): P => { const dx = x - 10400, dy = y - 14160, l = Math.hypot(dx, dy); return [x + (dx / l) * 420, y + (dy / l) * 420]; }) : [];
export const inPlain = (x: number, y: number) => own && inside(PLAIN, x, y);

/** Number of the first footprint read off for the plain: past OpenStreetMap's and Kepez's. */
const FIRST = 30_000_000_000;
/** Glasshouses as satellites saw them in the summer of 2026, and houses OpenStreetMap doesn't have; its own glasshouses there are years old. */
interface Footprint { p: P[]; k: number; floors?: number; roof?: "tile" | "flat" | "metal"; c?: number }
const KIND = ["house", "greenhouse", "industrial", "apartments"];
const HOUSES = own ? measured<Footprint[]>("expo-buildings.json", []).map((b, i) => ({ ...b, p: ccw(b.p), id: FIRST + i })).filter(b => here(b.p)) : [];
export const plainHouses = HOUSES.map(({ p, k, id }) => ({ p, t: { building: KIND[k] } as Record<string, string>, id }));
/** Those read off one by one: their storeys, and the colour of their roofs. */
export const KNOWN_PLAIN: Record<number, Known> = Object.fromEntries(HOUSES.filter(b => b.c && (b.k === 0 || b.k === 3)).map(b => [b.id, { floors: b.floors ?? 1, wall: Wall.FLATS, wc: pick([0xf3ece0, 0xeee2cf, 0xf6f4ee, 0xe8dccb], hash(b.id % 100003, 2504)), rc: b.c!, roof: b.roof === "tile" ? Roof.HIP : b.roof === "metal" ? Roof.METAL : Roof.FLAT, floor: 3.1 }]));

/** What the picture of the fields tells apart. */
const KINDS = [-1, C.SOWN, C.LAWN, C.TILLED, C.FALLOW, C.DUNE, C.ORCHARD, C.POND, C.REEDS, C.GRAVEL], BED = 7, OPEN = new Set<number>([C.PLOT, C.FIELD, C.CROPS, C.DUNE, C.GRASS, C.LAWN, C.WOODS, C.ORCHARD, C.GROVE, C.MAQUIS, C.SOIL, C.SAND]);
export function plainSoil(cls: Uint8Array) {
  if (!own) return;
  fillPoly({ x0: GX, y0: GY, res: G, w: GW, h: GH }, PLAIN, (iy, a, b) => {
    for (let ix = a; ix <= b; ix++) {
      const i = iy * GW + ix, open = OPEN.has(cls[i]); if (!open && cls[i] !== C.POND) continue;
      const x = GX + (ix + 0.5) / G, y = GY + (iy + 0.5) / G; if (expo.holds(x, y)) continue;
      const u = Math.floor(x - X0 + (hash(ix >> 2, iy >> 2, 2501) - 0.5) * 0.9), v = Math.floor(Y1 - y + (hash(ix >> 2, iy >> 2, 2502) - 0.5) * 0.9), k = u >= 0 && v >= 0 && u < WIDE ? FIELDS[v * WIDE + u] ?? 0 : 0;
      if (!open && k < BED) continue;
      if (k && k < 6 && inJunction(x, y)) { cls[i] = k < 3 ? C.LAWN : C.DUNE; continue; }
      if (k === 4 && onVerge(x, y)) { cls[i] = C.EARTH; continue; }
      cls[i] = k ? KINDS[k] : cls[i] === C.LAWN || cls[i] === C.PLOT ? cls[i] : C.GROVE;
    }
  });
}
/** Orchards tree by tree, palms between the slip roads, and what else grows there. */
export function plainTrees({ on, clear, classAt, tree, palm }: Stage) {
  for (const [x, y, r] of TREES) {
    if (!on([x, y]) || !inside(PLAIN, x, y) || expo.holds(x, y)) continue;
    const c = classAt(x, y); if (!OPEN.has(c) && c !== C.SOWN && c !== C.TILLED && c !== C.FALLOW && c !== C.GARDEN && c !== C.FLAGS && c !== C.CONCRETE && c !== C.TERRACE && c !== C.COURT && c !== C.PATH && c !== C.GRAVES || !clear(x, y, Math.min(r * 0.5, 1.2))) continue;
    const s = Math.round(x * 7 + y * 3); if (r < 3.2 && inJunction(x, y)) palm([x, y], 4.5 + hash(s, 2503) * 3, s, 1.7); else tree([x, y], Math.min(r, 3.4), c === C.ORCHARD && r > 1.3 && r < 3.2 ? "citrus" : r < 1.1 ? "bush" : "leaf", s);
  }
}
