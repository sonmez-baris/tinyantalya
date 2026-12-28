// How tall Konyaaltı's buildings are, where OpenStreetMap doesn't say: metres from the GlobalBuildingAtlas (TU Munich,
// CC BY-NC 4.0), one per footprint. They run low for blocks of flats, so they are read against the ones whose storeys are known.
import { readFile } from "node:fs/promises";
import { traced } from "./kepez.ts";
import { rural } from "./kirsal.ts";

export const metres = JSON.parse(await readFile("data/raw/heights.json", "utf8")) as Record<string, number>;
for (const b of traced) if (b.h > 0) metres[b.id] = b.h;
/** Along Atatürk and 100. Yıl boulevards the storeys were counted from the street. */
const COUNTED = JSON.parse(await readFile("data/raw/boulevard-storeys.json", "utf8")) as Record<string, number>;

const TOWN = [[3, 1], [5, 2], [6.6, 3], [7.8, 4], [8.8, 5], [10, 6], [11.5, 7], [13.5, 8], [16, 10], [19, 11], [23, 13]], VILLAGE = [[4, 1], [8, 2], [11, 3], [14, 4]];
/** The tags without a number of storeys that can't be: a slip of the finger made one block of five floors sixty-six. */
export function believable(id: number, x: number, y: number, tags: Record<string, string>): Record<string, string> {
  if (COUNTED[id]) return { ...tags, "building:levels": String(COUNTED[id]) };
  const told = storeys(id, x, y);
  return told && parseInt(tags["building:levels"] ?? "") > told * 2 + 4 ? { ...tags, "building:levels": String(told) } : tags;
}
export function storeys(id: number, x: number, y: number): number | undefined {
  if (COUNTED[id]) return COUNTED[id];
  const m = metres[id];
  if (m === undefined) return;
  const wild = rural(x, y);
  return (wild ? VILLAGE : TOWN).find(([to]) => m < to)?.[1] ?? (wild ? 5 : Math.round(m / 2.3 + 4));
}
