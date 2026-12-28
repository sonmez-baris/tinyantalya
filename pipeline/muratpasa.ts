// Muratpaşa away from the coast, and what lies round the airport in Kepez and Aksu: glasshouses, workshops, building sites, and a few buildings by name
// (local metres, read off satellite images).
import { builder, type Kit } from "./build.ts";
import { G, GW, GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { centroid, fbm, hash, inside, walk } from "./grid.ts";
import { square, U } from "./havalimani.ts";
import { C, type Known, Roof, Wall } from "./shapes.ts";

/** Kırcami with Topçular and Güzelbağ, and the plain below Yamansaz: whatever is large and untagged there is a glasshouse. */
const FARMS: P[][] = [
  [[1650, 2600], [2400, 3500], [3600, 3950], [4700, 4400], [5300, 3750], [6600, 3900], [7450, 3750], [8700, 3700], [8900, 2900], [8000, 2350], [7450, 1950], [6900, 1650], [6300, 1330], [3300, 1330], [3000, 1800], [2600, 2300]],
  [[10900, 4150], [12400, 4300], [13300, 4900], [13900, 5100], [13900, 6100], [12900, 6450], [12400, 6500], [11850, 5900], [11800, 5300], [11350, 4800], [10900, 4400]], [[8850, 1800], [9600, 1900], [10700, 2600], [10300, 2950], [9300, 2500]],
];
export const farmed = (x: number, y: number) => FARMS.some(p => inside(p, x, y));
/** Streets of workshops and warehouses: the old industrial estate, Yenigöl along the airport fence, and the quarter between the runways. */
const WORKS: P[][] = [
  [[-1977, 2169], [-1946, 2209], [-1708, 2006], [-1710, 1945], [-1833, 1391], [-1887, 1319], [-1991, 1422], [-2057, 1507], [-2137, 1451], [-2411, 1610], [-2404, 1690], [-2299, 1803]],
  [[3771, 4781], [3767, 5413], [3990, 6177], [4270, 6743], [4778, 5737], [5008, 5114], [4142, 4614]], [[400, 5100], [700, 5750], [1250, 5500], [950, 4850]], [[6026, 6521], [6113, 6608], [6423, 6678], [6552, 6385], [6184, 6216]],
];
/** Within five kilometres of the airport, north and east of Muratpaşa's streets. */
export const plain = (x: number, y: number) => x > -900 && y > 4200 && (x > 2600 || y > 5600) && !inside(NEW_TOWN, x, y);
/** Altıntaş, east of the airport: blocks of flats going up among the last glasshouses, on streets laid out all at once. */
const NEW_TOWN: P[] = [[8950, 3900], [7300, 7550], [7700, 8000], [9300, 7900], [10700, 6600], [10800, 5200], [10200, 4400]];
/** Storeys there: most of it is newer than the survey of heights. */
export const newTown = (x: number, y: number, size: number, r: number, told: number | undefined) => (!inside(NEW_TOWN, x, y) || (told ?? 0) > 3 ? told : size < 130 ? 1 + Math.floor(r * 2) : size < 230 ? 2 + Math.floor(r * 3) : size < 1500 ? 4 + Math.floor(r * 6) : told);
/** What isn't built on yet there lies waste between the streets: turned over, tipped on, seldom farmed. */
export function wasteland(cls: Uint8Array) {
  const xs = NEW_TOWN.map(q => q[0]), ys = NEW_TOWN.map(q => q[1]);
  if (Math.max(...xs) < GX || Math.min(...xs) > GX + SPAN_X || Math.max(...ys) < GY || Math.min(...ys) > GY + SPAN_Y) return;
  for (let i = 0; i < cls.length; i++) {
    if (cls[i] !== C.CROPS && cls[i] !== C.FIELD && cls[i] !== C.GRASS) continue;
    const x = GX + ((i % GW) + 0.5) / G, y = GY + (Math.floor(i / GW) + 0.5) / G, n = fbm(x / 60, y / 60, 874);
    if (n < 0.7 && inside(NEW_TOWN, x, y)) cls[i] = n > 0.52 || n < 0.3 ? C.LOOSE : C.DUNE;
  }
}
/** Building sites among it: a pit, columns, sometimes a crane. */
export function newSites(kit: Kit, clear: (x: number, y: number, r: number) => boolean, classAt: (x: number, y: number) => number) {
  const { foundations, crane } = builder(kit), open = new Set<number>([C.LOOSE, C.DUNE, C.CROPS, C.GRASS]);
  for (let i = Math.floor(GX / 90); i * 90 < GX + SPAN_X; i++) for (let j = Math.floor(GY / 90); j * 90 < GY + SPAN_Y; j++) {
    const s = i * 7919 + j, x = i * 90 + hash(s, 875) * 30, y = j * 90 + hash(s, 876) * 30, site = square(x, y, 62, 46);
    if (hash(s, 877) > 0.42 || !inside(NEW_TOWN, x, y) || !site.every(q => open.has(classAt(...q))) || ![[0, 0], [16, 0], [-16, 0], [0, 20], [0, -20], [14, 18], [-14, -18]].every(([a, b]) => open.has(classAt(x + a, y + b)) && clear(x + a, y + b, 9))) continue;
    kit.paint(site, C.LOOSE); foundations(site, x, y, U);
    if (hash(s, 878) < 0.45) crane(x + 14, y + 8, hash(s, 879) * 6.28);
  }
}
export const workshops = (x: number, y: number) => WORKS.some(p => inside(p, x, y));
/** The old estate is built up wall to wall, and half of it is on no map: halls stood along its streets wherever there is room. */
export function moreHalls(roads: { p: P[]; width: number; walk: number }[], taken: P[][], free: (x: number, y: number) => boolean): P[][] {
  const estate = WORKS[0], near = taken.filter(p => p.some(q => inside(estate, ...q))), halls: P[][] = [];
  for (const r of roads) walk(r.p, 2, 1, (x, y, dx, dy) => {
    if (!inside(estate, x, y)) return;
    for (const s of [-1, 1]) for (const [w, d] of [[17, 24], [14, 17], [12, 12]]) {
      const from = r.width / 2 + r.walk + 2, at = (a: number, b: number): P => [x + dx * a - dy * s * (from + b), y + dy * a + dx * s * (from + b)];
      let room = true;
      for (let a = -w / 2 - 0.4; room && a <= w / 2 + 0.41; a += (w + 0.8) / 6) for (let b = -0.4; room && b <= d + 0.41; b += (d + 0.8) / 8) { const q = at(a, b); room = inside(estate, ...q) && free(...q) && !near.some(p => inside(p, ...q)) && !halls.some(p => inside(p, ...q)); }
      if (!room) continue;
      const p = [at(-w / 2, 0), at(w / 2, 0), at(w / 2, d), at(-w / 2, d)];
      halls.push(s < 0 ? p.reverse() : p);
      break;
    }
  });
  return halls;
}
/** The foundations of Luviya on Aspendos Bulvarı, dug into the old barracks; and the bare plot at Meydan, where a market stood. */
const PIT: P[] = [[3024, 3027], [3222, 3171], [3329, 3078], [3213, 2837], [3159, 2806]], BARE: P[] = [[1998, 1512], [2108, 1577], [2147, 1510], [2071, 1450], [2042, 1435]];
export const clearedCity = (x: number, y: number) => inside(PIT, x, y) || inside(BARE, x, y);
const hall = (rc: number, floor = 9): Known => ({ floors: 1, wall: Wall.PLAIN, wc: 0xe9e6df, rc, roof: Roof.METAL, floor });
export const KNOWN_CITY: Record<number, Known> = {
  438286986: hall(0xc9b9a4), 438286981: hall(0xe3dfd2),                                               // the building markets on Aspendos Bulvarı
  910549: hall(0xf2f1ec, 11),                                                                         // the sports hall of the 100. Yıl grounds
  438286990: { floors: 2, wall: Wall.MALL, wc: 0xe3d9c6, rc: 0xe6e1d6, roof: Roof.FLAT, floor: 6 }, 492731205: { floors: 3, wall: Wall.MALL, wc: 0xeeebe3, rc: 0xf0ede4, roof: Roof.FLAT, floor: 6 },   // Deepo and Mall of Antalya, by the airport's gate
  648491949: { floors: 3, wall: Wall.MALL, wc: 0xe9e4da, rc: 0xe3dfd6, roof: Roof.FLAT, floor: 5.4 }, 693463616: { floors: 3, wall: Wall.MALL, wc: 0xe9e4da, rc: 0xdcd8d0, roof: Roof.FLAT, floor: 5.4 },   // Agora
  438286994: { floors: 1, wall: Wall.PLAIN, wc: 0x1c3f7a, rc: 0xe3e6e6, roof: Roof.METAL, floor: 9 }, 1312165235: { floors: 2, wall: Wall.PLAIN, wc: 0x1257a8, rc: 0xe6ecee, roof: Roof.METAL, floor: 6.5 },   // Metro, IKEA
  1315121250: { floors: 3, wall: Wall.RIBBON, wc: 0xeadfc8, rc: 0xd9ccb2, roof: Roof.FLAT, floor: 3.8 },
};

export function cityGround(paint: Kit["paint"]) {
  const kept = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK]);
  paint(PIT, C.SOIL, o => !kept.has(o)); paint(BARE, C.SOIL, o => !kept.has(o));
}
/** Thickets and dry meadow break up the marsh. */
export function marsh(p: P[], paint: Kit["paint"]) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), S = 4;
  for (let y = Math.max(GY, Math.min(...ys)); y < Math.min(GY + SPAN_Y, Math.max(...ys)); y += S) for (let x = Math.max(GX, Math.min(...xs)); x < Math.min(GX + SPAN_X, Math.max(...xs)); x += S) {
    const n = fbm(x / 70, y / 70, 871) + (hash(Math.round(x), Math.round(y), 872) - 0.5) * 0.05, c = n > 0.63 ? C.WOODS : n < 0.35 ? C.FIELD : 0;
    if (c) paint([[x, y], [x + S, y], [x + S, y + S], [x, y + S]], c, o => o === C.REEDS);
  }
}
export function cityShapes(kit: Kit) {
  const [x, y] = centroid(PIT);
  if (x < GX || y < GY || x > GX + SPAN_X || y > GY + SPAN_Y) return;
  const { foundations, crane } = builder(kit);
  foundations(PIT, x, y, [0.84, 0.54]); crane(x - 52, y + 30, 0.7); crane(x + 58, y - 24, 2.8);
}
