// Turns the raw data into what the painter needs: terrain, ground classes, a shadow grid and a list of shapes.
// Whatever the data doesn't say (roof kinds, most storeys, trees, parked cars) is decided by seeded rules.
import { readFile } from "node:fs/promises";
import { CM, G, GH, GW, GX, GY, H, inland, O, OH, OW, project, SPAN_X, SPAN_Y, TH, toPx, unproject, TW, W, type P } from "./geo.ts";
import { area, centroid, clamp, disc, fbm, fillPoly, type Frame, hash, inside, lengthOf, near, nearestEdge, noise, offset, roofEdge, slice, smooth, thick, vault, walk } from "./grid.ts";
import { bareGround, type Bed, coverGround, gradeRoads, parcels, raiseFences, spread } from "./cells.ts";
import { centreLandmarks, KNOWN } from "./centre.ts";
import { elevation } from "./dem.ts";
import { tourismRoad } from "./kundu/road.ts";
import { roadGround as expoRoad, roadShapes as expoRoadShapes } from "./expo/road.ts";
import { acisuMouth, inGreens, inKadriye, kadriye, kadriyeGolf, kadriyeGrown, kadriyeHouses, kadriyeSoil, kadriyeTerrain, kadriyeTrees, kadriyeWater, KNOWN_KADRIYE } from "./kadriye.ts";
import { expo, inPlain, KNOWN_PLAIN, plainHouses, plainSoil, plainTrees } from "./expo.ts";
import { KNOWN_KUNDU, kundu, kunduLandmarks, kunduRoad, kunduShapes, sands } from "./kundu.ts";
import { Cover, landCover } from "./cover.ts";
import { selale, selaleGround, selaleShapes, trueFoot } from "./selale.ts";
import { raced } from "./circuit.ts";
import { cliffside, eastLandmarks, FALLS, KNOWN_EAST } from "./lara.ts";
import { BRIDGES, climbs, type Deck, liftRoads, SLIP, TOP } from "./flyover.ts";
import { CYCLEWAYS, DRY, isLara, isLaraStreet, knownLara, LARA_COURTS, laraGround, laraHouses, laraRoad, laraShapes, laraSoil, laraStreet, layLara, noParking, REPLACED_LARA } from "./eskilara.ts";
import { dumlupinarClears, dumlupinarGround, dumlupinarMouths, dumlupinarRoad, dumlupinarShapes, dumlupinarSoil, isDumlupinar, layDumlupinar, liftDumlupinar } from "./dumlupinar.ts";
import { OTOGAR_LOTS, otogarClears, otogarGround, otogarShapes, REPLACED_OTOGAR } from "./otogar.ts";
import { AKVARYUM_LOTS, AKVARYUM_NAMES, akvaryum, akvaryumGround, akvaryumShapes, akvaryumSoil, REPLACED_AKVARYUM } from "./akvaryum.ts";
import { knownNazim, nazimHikmet, nazimHikmetGround, nazimHikmetShapes, nazimHikmetSoil, REPLACED_NAZIM } from "./nazimhikmet.ts";
import { HASTANE_LOTS, HASTANE_NAMES, hastane, hastaneGround, hastaneShapes, hastaneSoil, knownHastane, REPLACED_HASTANE } from "./hastane.ts";
import { REPLACED_YEDI, YEDI_NAMES, yediDrive, yediGround, yedimehmet, yediShapes, yediSoil } from "./yedimehmet.ts";
import { KULTUR_LOTS, kulturGround, kulturName, kulturpark, kulturShapes, kulturSoil, knownKultur, REPLACED_KULTUR } from "./kulturpark.ts";
import { duden, DUDEN_LOTS, dudenCourses, dudenGround, dudenHouses, DUDEN_NAMES, dudenShapes, dudenSoil, dudenWater, dudenWhite, knownDuden, REPLACED_DUDEN } from "./duden.ts";
import { ERASTA_LOTS, erastaGround, erastaShapes, REPLACED_ERASTA } from "./erasta.ts";
import { gullukClears, gullukGround, gullukHouses, gullukRoad, gullukShapes, inGulluk, isGulluk, knownGulluk, REPLACED_GULLUK } from "./gulluk.ts";
import { inIsiklar, isIsiklar, isiklarClears, isiklarGround, isiklarHouses, isiklarRail, isiklarRoad, isiklarShapes, knownIsiklar, REPLACED_ISIKLAR } from "./isiklar.ts";
import { bulvarClears, bulvarGround, bulvarShapes, knownBulvar, REPLACED_BULVAR } from "./bulvaryapi.ts";
import { BLOCK, falezGround, falezShapes } from "./falez.ts";
import { kaleiciGround, kaleiciLandmarks, inOpen, kaleiciShapes, MARINA, WALKED } from "./kaleici.ts";
import { airportField, airportGround, airportLot, airportShapes, airside, airportTerrain, byAirport, inField, plantations, type Site } from "./havalimani.ts";
import { tekelioglu } from "./tekelioglu.ts";
import { hayatpark } from "./hayatpark.ts";
import { yapilar } from "./yapilar.ts";
import { knownAirport, REPLACED_AIRPORT, terminals } from "./terminaller.ts";
import { aloft, TRACK, tramGround, tramShapes, VIADUCTS } from "./tramvay.ts";
import { alpine, country, groves, rural } from "./kirsal.ts";
import { clearedInland, inlandGround, inlandShapes, KNOWN_INLAND, lakesAndDams, mole, REPLACED_INLAND } from "./ilce.ts";
import { campusGround, campusShapes, clearedCampus, knownCampus, onCampus, REPLACED_CAMPUS, rooftop } from "./kampus.ts";
import { landmarks } from "./landmarks.ts";
import { beyond, CAMPUS, edgeAt, edgeGrid } from "./region.ts";
import { aktur, akturGround, akturShapes, DRIVE, REPLACED_AKTUR } from "./aktur.ts";
import { beachpark, beachparkGround, beachparkShapes, REPLACED_BEACHPARK } from "./beachpark.ts";
import { BROAD, CIRNIK, cirnikGround, cirnikShapes, SLAB, TRACKS } from "./cirnik.ts";
import { BANKS, brook, layWaters, UNMAPPED } from "./waters.ts";
import { bogacay, bogacayBed, bogacayCourses, bogacayGround, bogacayShapes, MOUTH_BRIDGE, mouthDecks } from "./bogacay.ts";
import { belediye, belediyeGround, belediyeShapes, REPLACED_BELEDIYE } from "./belediye.ts";
import { belowBeds, belowMouths, belowRoad, isBelow, KNOWN_MEVLANA, liftViaduct, LINKS, mevlana, mevlanaGround, mevlanaShapes, onViaduct, REPLACED_MEVLANA, tracedMevlana, viaductRoad } from "./mevlana.ts";
import { meydanGround, meydanShapes } from "./meydan.ts";
import { KAPLAN, kaplan, knownNoxart, noxart, noxartGround, noxartHouses, noxartShapes, REPLACED_NOXART } from "./noxart.ts";
import { LOTS, migros, migrosGround, migrosShapes, REPLACED_MIGROS } from "./migros.ts";
import { olbia, olbiaGround, olbiaShapes, REPLACED_OLBIA } from "./olbia.ts";
import { oteller, otellerGround, otellerShapes, REPLACED_OTELLER } from "./oteller.ts";
import { CANAL, CANALS, clearedKepez, dryKepez, GORGE, inKepez, kepezFarms, kepezHall, kepezGround, kepezShapes, kepezTerrain, knownKepez, levelHospital, SHARED_LANES, TRACED, traced } from "./kepez.ts";
import { cityGround, cityShapes, clearedCity, farmed, KNOWN_CITY, marsh, moreHalls, newSites, newTown, plain, wasteland, workshops } from "./muratpasa.ts";
import { COVERS, type Covering, GONE } from "./roofs.ts";
import { houses266, KNOWN_266, MOVED_266, REPLACED_266 } from "./sokak266.ts";
import { believable, storeys } from "./storeys.ts";
import { boulevard, isBoulevard, layShore, shoreGround, shoreShapes, shoreTerrain, trueCoast, TURNS } from "./kordon.ts";
import { type Court, nets, tennis } from "./courts.ts";
import { type Course, currents } from "./currents.ts";
import { boothGround, boothShapes, GATE, lanesPast } from "./booths.ts";
import { avenueClears, avenueGround, avenueMouths, avenueRoad, avenueShapes, avenueTrenches, bareSquare, besideAvenue, isAvenue, layAvenue, type Wide } from "./bulvar.ts";
import { bends, FOOT, PAVEMENT, ROADWAY, VARYANT, varyantGround, varyantShapes, varyantTerrain } from "./varyant.ts";
import { KNOWN_WEST, MIMOZA, REPLACED_WEST, TOWERS, westGround, WEST_PIERS, westShapes } from "./liman.ts";
import { seaside, westLandmarks } from "./konyaalti.ts";
import { cleared, oldPool, onCape, UNPAVED, CAPES, surveyGround, surveyShapes, TILED, VILLAS } from "./survey.ts";
import { long } from "./build.ts";
import { boat as boatShapes, box as boxShape, car as carShapes, hull, PAINT, pick } from "./props.ts";
import { beachy, C, jetty, type Place, port, type Prism, Roof, type Shape, Tex, type Tree, Wall, wild } from "./shapes.ts";

export const ground: Frame = { x0: GX, y0: GY, res: G, w: GW, h: GH };
export const shade: Frame = { x0: GX, y0: GY, res: O, w: OW, h: OH };
const terra: Frame = { x0: GX - 0.5, y0: GY - 0.5, res: 1, w: TW, h: TH };

const shared = (bytes: number) => new SharedArrayBuffer(bytes);

interface Node { type: "node"; id: number; lon: number; lat: number; tags?: Record<string, string> }
interface Way { type: "way"; id: number; nodes: number[]; tags?: Record<string, string> }
interface Relation { type: "relation"; id: number; members: { type: string; ref: number; role: string }[]; tags?: Record<string, string> }

const KALEICI: P[] = ([[560, 700], [620, 600], [735, 535], [850, 445], [960, 480], [1080, 570], [1150, 690], [1155, 940], [1110, 1060], [930, 1135], [860, 1110], [760, 1010], [700, 960], [690, 830], [590, 820], [480, 860]] as P[])
  .map(([x, y]) => [x * 1.0842 - 850, 900 - y * 1.0842]);
/** Two corners of it that polygon cuts off: the houses on the cliff between the harbour and Hıdırlık, and those round the Mevlevihane. */
const EDGES: P[][] = [[[-60, -190], [-20, -185], [20, -200], [80, -285], [50, -312], [10, -296], [-30, -250]], [[-243, 141], [-178, 249.5], [-140, 270], [-140, 300], [-200, 264], [-222, 200]]];
export const inKaleici = (x: number, y: number) => inside(KALEICI, x, y) || EDGES.some(p => inside(p, x, y));
const harbour = (x: number, y: number) => 1 - smooth(120, 185, Math.hypot(x + 175, (y + 62) * 1.15));

const YAMANSAZ = 1378014551;   // the marsh, which the map has as fields
const DEEP = 5.6;   // metres an underpass goes below the street
const ROADS: Record<string, { w: number; walk: number; rank: number }> = {
  service: { w: 4, walk: 0, rank: 0 }, living_street: { w: 5, walk: 1.2, rank: 1 }, residential: { w: 6, walk: 1.7, rank: 1 }, unclassified: { w: 6.5, walk: 1.8, rank: 2 },
  tertiary_link: { w: 5.5, walk: 1.8, rank: 2 }, tertiary: { w: 7.6, walk: 2.4, rank: 3 }, secondary_link: { w: 5.5, walk: 2, rank: 3 }, secondary: { w: 8, walk: 3, rank: 4 },
  primary_link: { w: 6, walk: 2, rank: 4 }, primary: { w: 9, walk: 3.2, rank: 5 }, trunk_link: { w: 6, walk: 0, rank: 4 }, trunk: { w: 11, walk: 1.5, rank: 6 },
};

/** Points a step apart over the whole grid, always the same ones wherever the grid starts. */
function* lattice(step: number): Generator<P> {
  for (let j = Math.ceil((GY + 6) / step); j * step < GY + SPAN_Y - 6; j++) for (let i = Math.ceil((GX + 6) / step); i * step < GX + SPAN_X - 6; i++) yield [i * step, j * step];
}

export async function buildScene() {
  const osm = JSON.parse(await readFile("data/raw/osm.json", "utf8")) as (Node | Way | Relation)[];
  const nodes = new Map<number, Node>(), ways = new Map<number, Way>();
  for (const e of osm) if (e.type === "node") nodes.set(e.id, e); else if (e.type === "way") ways.set(e.id, e);
  for (const [id, at] of MOVED_266) { const [lon, lat] = unproject(...at); nodes.set(id, { ...nodes.get(id)!, lon, lat }); }
  let made = 9e15;   // numbers for what is added to the map
  const points = (l: P[]) => l.map(q => { const [lon, lat] = unproject(...q); nodes.set(++made, { type: "node", id: made, lon, lat }); return made; });
  for (const r of UNMAPPED) { const id = ++made; ways.set(id, { type: "way", id, nodes: [...points(r.line), r.joins], tags: { highway: "residential" } }); }
  for (const b of BANKS) { const w = ways.get(b.way); if (w) w.nodes.splice(w.nodes.indexOf(b.after) + 1, 0, ...points(b.line)); }
  const line = (w: Way): P[] => w.nodes.map(i => nodes.get(i)).filter(n => !!n).map(n => project(n.lon, n.lat));
  const closed = (w: Way) => w.nodes.length > 3 && w.nodes[0] === w.nodes.at(-1);
  const ring = (w: Way): P[] => { const p = line(w).slice(0, -1); return area(p) < 0 ? p.reverse() : p; };
  const inView = (p: P[], m = 30) => p.some(([x, y]) => x > GX - m && x < GX + SPAN_X + m && y > GY - m && y < GY + SPAN_Y + m);
  const mapped = [...ways.values()].filter(w => w.tags && (inView(line(w)) || (closed(w) && inside(line(w), GX + SPAN_X / 2, GY + SPAN_Y / 2))));   // or all of the view lies in it
  // a multipolygon's tags belong to its outer ways
  for (const r of osm) if (r.type === "relation" && r.tags?.type === "multipolygon" && r.tags.natural !== "bay")
  {
    const open: number[][] = [];
    for (const m of r.members) {
      const w = ways.get(m.ref);
      if (m.type !== "way" || m.role !== "outer" || !w) continue;
      if (!closed(w)) open.push([...w.nodes]); else if (Object.keys(w.tags ?? {}).every(k => k === "source") && inView(line(w))) mapped.push({ ...w, tags: r.tags });
    }
    while (open.length) {   // the rest are pieces of rings, in any order and direction
      const nodes = open.pop()!;
      for (let k = 0; k < open.length; k++) {
        const q = open[k], end = nodes.at(-1);
        if (q[0] !== end && q.at(-1) !== end) continue;
        nodes.push(...(q[0] === end ? q : q.toReversed()).slice(1)); open.splice(k, 1); k = -1;
      }
      const w: Way = { type: "way", id: r.id, nodes, tags: r.tags };
      if (closed(w) && inView(line(w))) mapped.push(w);
    }
  }

  /** Grounds drawn by hand from end to end. */
  const resort = (x: number, y: number) => kundu.holds(x, y) || expo.holds(x, y) || tekelioglu.holds(x, y) || hayatpark.holds(x, y) || yapilar.holds(x, y) || kadriye.holds(x, y);
  /** A street that only brushes a building's plot: most of it lies elsewhere. */
  const passing = (l: P[]) => { let all = 0, out = 0; walk(l, 3, 0, (x, y) => { all++; if (!yapilar.holds(x, y) && !kadriye.holds(x, y)) out++; }); return out * 2 > all; };
  /** What is drawn by rule: not what lies in such grounds, but for the sea, the rivers and the main roads. */
  const tagged = mapped.filter(w => { if (w.tags!.natural === "coastline" || w.tags!.waterway || w.tags!.water === "river" || /^(primary|secondary|tertiary)/.test(w.tags!.highway ?? "")) return true; const l = line(w), mid = closed(w) ? centroid(l.slice(0, -1)) : l[l.length >> 1]; if (w.tags!.attraction && l.some(q => kadriye.holds(...q))) return false; return !resort(...mid) || (!closed(w) && (yapilar.holds(...mid) || kadriye.holds(...mid)) && passing(l)); });

  // ---- the coast ----------------------------------------------------------------------------------------
  const cls = new Uint8Array(shared(GW * GH)).fill(C.PLOT);
  const paint = (p: P[], c: number, only?: (old: number) => boolean) => fillPoly(ground, p, (iy, a, b) => {
    const o = iy * GW;
    if (!only) cls.fill(c, o + a, o + b + 1); else for (let i = o + a; i <= o + b; i++) if (only(cls[i])) cls[i] = c;
  });
  const classAt = (x: number, y: number) => {
    const ix = Math.floor((x - GX) * G), iy = Math.floor((y - GY) * G);
    return ix < 0 || iy < 0 || ix >= GW || iy >= GH ? 255 : cls[iy * GW + ix];
  };
  const parts = [...ways.values()].filter(w => w.tags?.natural === "coastline").map(w => [...w.nodes]);
  for (let joined = true; joined;) {   // coastline ways run head to tail, land on their left
    joined = false;
    for (let i = 0; i < parts.length && !joined; i++) for (let j = 0; j < parts.length; j++)
      if (i !== j && parts[i].at(-1) === parts[j][0]) { parts[i].push(...parts[j].slice(1)); parts.splice(j, 1); joined = true; break; }
  }
  const shore = layShore(id => line(ways.get(id)!)), avenue = layAvenue(id => line(ways.get(id)!)), lara = layLara(id => line(ways.get(id)!)), dum = layDumlupinar(id => line(ways.get(id)!)), measured = (x: number, y: number) => kadriyeGrown(x, y) || inGulluk(x, y) || inIsiklar(x, y) || lara.zone(x, y) || dum.zone(x, y) || noxart(x, y) || duden(x, y) || kulturpark(x, y) || akvaryum(x, y) || yedimehmet(x, y) || hastane(x, y) || nazimHikmet(x, y) || resort(x, y) || inPlain(x, y);   // where every tree was taken from satellite images
  const coast = acisuMouth(trueFoot(trueCoast(parts.sort((a, b) => b.length - a.length)[0].map(i => nodes.get(i)).filter(n => !!n).map(n => project(n.lon, n.lat)), shore)));
  const sea: P[] = [...coast, [coast.at(-1)![0] + 3000, coast.at(-1)![1]], [coast.at(-1)![0] + 3000, -60000], [coast[0][0], -60000]];

  // Sıçan Adası and the marina's mole: land that coastline doesn't have
  const isles = [...ways.values()].filter(w => w.tags?.natural === "coastline" && closed(w) && line(w)[0][0] < -3000).map(ring), offshore = [...isles, ...mole()];

  // signed distance to the coast in metres: positive on land
  const coastD = new Float32Array(shared(TW * TH * 4));
  {
    const river = tagged.filter(w => closed(w) && w.tags!.water === "river").map(ring).filter(p => p.some(q => q[0] > 18300 && q[1] < 6900));   // the Aksu is as wide as a harbour: it counts as sea here
    /** Metres from every cell to the nearest sea (or, with `from` 0, land). */
    const distances = (f: Frame, from: 0 | 1) => {
      const { w, h, res } = f, d = new Float32Array(w * h).fill(from ? 1e6 : 0);
      for (const p of [sea, ...river]) fillPoly(f, p, (iy, a, b) => d.fill(from ? 0 : 1e6, iy * w + a, iy * w + b + 1));
      for (const p of offshore) fillPoly(f, p, (iy, a, b) => d.fill(from ? 1e6 : 0, iy * w + a, iy * w + b + 1));
      const relax = (i: number, x: number, y: number, s: number) => {
        let v = d[i];
        if (x + s >= 0 && x + s < w) v = Math.min(v, d[i + s] + 1);
        if (y + s >= 0 && y + s < h) {
          v = Math.min(v, d[i + s * w] + 1);
          if (x > 0) v = Math.min(v, d[i + s * w - 1] + Math.SQRT2);
          if (x < w - 1) v = Math.min(v, d[i + s * w + 1] + Math.SQRT2);
        }
        d[i] = v;
      };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) relax(y * w + x, x, y, -1);
      for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) relax(y * w + x, x, y, 1);
      if (res !== 1) for (let i = 0; i < d.length; i++) d[i] /= res;
      return d;
    };
    const land = distances(terra, 1), water = distances(terra, 0);
    // far out the nearest shore may lie outside this section: there a coarser grid that reaches further decides
    const STEP = 8, REACH = 1000, wide: Frame = { x0: Math.floor((GX - REACH) / STEP) * STEP, y0: Math.floor((GY - REACH) / STEP) * STEP, res: 1 / STEP, w: Math.ceil((SPAN_X + 2 * REACH) / STEP) + 2, h: Math.ceil((SPAN_Y + 2 * REACH) / STEP) + 2 }, far = distances(wide, 0);
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const i = y * TW + x;
      let w = water[i];
      if (w > 110) {
        const u = (GX + x - wide.x0) / STEP - 0.5, v = (GY + y - wide.y0) / STEP - 0.5, iu = u | 0, iv = v | 0, a = u - iu, b = v - iv, j = iv * wide.w + iu;
        w += ((far[j] * (1 - a) + far[j + 1] * a) * (1 - b) + (far[j + wide.w] * (1 - a) + far[j + wide.w + 1] * a) * b - w) * smooth(110, 180, w);
      }
      coastD[i] = land[i] - w;
    }
  }

  // ---- terrain: smoothed elevation, with the coast's ramp sharpened back into a cliff ----------------------
  const ter = new Float32Array(shared(TW * TH * 4)), rim = edgeGrid();
  {
    let a: Float32Array = new Float32Array(TW * TH);
    const high = await elevation([[GX, GY], [GX + SPAN_X, GY], [GX + SPAN_X, GY + SPAN_Y], [GX, GY + SPAN_Y]]);
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) a[y * TW + x] = high(GX + x, GY + y);
    const pass = (src: Float32Array, r: number, op: "mean" | "max") => {
      let s = src;
      for (const [len, lines, si, sl] of [[TW, TH, 1, TW], [TH, TW, TW, 1]]) {
        const out = new Float32Array(s.length);
        for (let l = 0; l < lines; l++) for (let i = 0; i < len; i++) {
          let v = op === "max" ? -1e9 : 0, c = 0;
          for (let k = Math.max(0, i - r); k <= Math.min(len - 1, i + r); k += op === "max" ? 3 : 1) { const q = s[l * sl + k * si]; if (op === "max") { if (q > v) v = q; } else { v += q; c++; } }
          out[l * sl + i * si] = op === "max" ? v : v / c;
        }
        s = out;
      }
      return s;
    };
    a = pass(pass(a, 9, "mean"), 7, "mean");
    // cliffs away from the water, where OpenStreetMap draws one: a step instead of the elevation model's slope
    {
      // each line pulls the ground around it towards its own step; where two reach the same spot, the nearer counts more
      const sum = new Float32Array(TW * TH), total = new Float32Array(TW * TH), most = new Float32Array(TW * TH);
      const at = (x: number, y: number) => a[clamp(Math.round(y - GY), 0, TH - 1) * TW + clamp(Math.round(x - GX), 0, TW - 1)];
      for (const w of tagged) if (w.tags!.natural === "cliff" && w.id !== 1153267538) {   // but that one: it is made with Varyant
        const l = line(w), long = lengthOf(l), wide = clamp(long / 11, 16, 58);
        walk(l, 0.7, 0, (x, y, dx, dy, along) => {
          const one = at(x - dy * wide, y + dx * wide), two = at(x + dy * wide, y - dx * wide), s = one > two ? 1 : -1, high = Math.max(one, two), low = Math.min(one, two), end = smooth(0, wide * 0.8, Math.min(along, long - along));
          for (let o = -wide; o <= wide; o += 0.6) {
            const px = x - dy * o * s, py = y + dx * o * s, ix = Math.round(px - GX), iy = Math.round(py - GY), i = iy * TW + ix;
            if (ix < 0 || iy < 0 || ix >= TW || iy >= TH) continue;
            const hold = (1 - smooth(wide * 0.35, wide, Math.abs(o))) * end, k = hold / (Math.abs(o) + 1.5) ** 2;
            sum[i] += (low + (high - low) * smooth(-3.5, 3.5, o + (fbm(px / 10, py / 10, 6) - 0.5) * 9)) * k; total[i] += k; if (hold > most[i]) most[i] = hold;
          }
        });
      }
      for (let i = 0; i < a.length; i++) if (total[i] > 0) sum[i] = a[i] + (sum[i] / total[i] - a[i]) * most[i] * smooth(4, 26, coastD[i]); else sum[i] = a[i];
      a = pass(sum, 1, "mean");
    }
    const top = pass(pass(a, 42, "max"), 16, "mean");
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const i = y * TW + x, wx = GX + x, wy = GY + y, d = coastD[i];
      if (d <= 0) { ter[i] = 0; continue; }
      const w = Math.max(harbour(wx, wy), port(wx, wy));
      const ragged = d + (fbm(wx / 11, wy / 11, 3) - 0.5) * 11 * smooth(0, 5, d);
      const face = smooth(0.8, 7, ragged) * 0.9 + smooth(9, 18, ragged) * 0.1;
      const cliff = Math.max(a[i], top[i] * 0.94 * face) * (1 - smooth(55, 115, d)) + a[i] * smooth(55, 115, d);
      const steep = Math.max(d < 6 ? 1.2 : 1.6, cliff * (1 - w) + a[i] * w * smooth(10, 45, d) + (w > 0 ? 1.6 * w : 0)), b = beachy(wx, wy);
      const past = wx < -3500 ? edgeAt(rim, wx, wy) - 25 : 0;   // beyond the edge the ground falls away, or the next district's peaks would stand before this one's valleys
      ter[i] = past > 0 ? Math.max(1.6, steep - past * 1.4) : b ? steep * (1 - b) + b * (jetty(wx, wy) && d < 24 ? Math.min(2.6, 0.4 + d * 0.5) : 0.25 + d * 0.05 + (Math.max(a[i], 3) - 0.25 - d * 0.05) * smooth(45, 100, d)) : steep;
    }
  }
  if (byAirport()) await airportTerrain(ter); kadriyeTerrain(ter);
  const heightAt = (x: number, y: number) => {
    const gx = clamp(x - GX, 0, TW - 1.001), gy = clamp(y - GY, 0, TH - 1.001), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * TW + ix;
    return (ter[i] * (1 - fx) + ter[i + 1] * fx) * (1 - fy) + (ter[i + TW] * (1 - fx) + ter[i + TW + 1] * fx) * fy;
  };
  const coastAt = (x: number, y: number) => coastD[clamp(Math.round(y - GY), 0, TH - 1) * TW + clamp(Math.round(x - GX), 0, TW - 1)];

  const cover = await landCover(), treesAt = (x: number, y: number) => cover.trees[clamp(Math.round(y - GY), 0, TH - 1) * TW + clamp(Math.round(x - GX), 0, TW - 1)] / 255;
  /** A pond with earth banks, not a pool or a basin. */
  const natural = (w: Way) => w.tags!.natural === "water" && w.id !== BROAD && w.tags!.amenity !== "fountain" && (/^(pond|lake|river|canal|fishpond|reservoir|oxbow|lagoon)$/.test(w.tags!.water ?? "") || (!w.tags!.water && Math.abs(area(line(w))) > 1100));

  // ---- ground classes ----------------------------------------------------------------------------------
  paint(KALEICI, C.COURT);
  const isPark = (t: Record<string, string>) => t.leisure === "park" || t.leisure === "garden" || t.landuse === "grass" || t.landuse === "forest" || t.landuse === "meadow" || /^(scrub|grassland|heath)$/.test(t.natural ?? "") || t.leisure === "water_park" || (t.tourism === "theme_park" && !/Aktur/.test(t.name ?? ""));
  const resorts = tagged.filter(w => closed(w) && !w.tags!.building && (w.tags!.tourism === "hotel" || w.tags!.leisure === "resort") && centroid(ring(w))[0] > 9000);
  for (const w of resorts) paint(ring(w), C.RESORT);
  kundu.plots(paint); expo.plots(paint); tekelioglu.plots(paint); hayatpark.plots(paint); yapilar.plots(paint); kadriye.plots(paint);
  for (const w of tagged) if (closed(w) && w.tags!.leisure === "sports_centre") paint(ring(w), C.PAVE);
  for (const w of tagged) if (closed(w) && w.tags!.amenity === "school") paint(ring(w), C.CONCRETE);
  for (const w of tagged) if (closed(w) && isPark(w.tags!)) { const p = ring(w), hotel = resorts.some(r => inside(ring(r), ...centroid(p))); paint(p, hotel ? (w.tags!.leisure === "water_park" ? C.PAVE : C.RESORT) : w.tags!.landuse === "grass" || (w.tags!.leisure === "park" && p[0][0] < -2500 && p[0][1] < -2600) || /Millet Bahçesi|Falez Park|Fener Park/.test(w.tags!.name ?? "") ? C.LAWN : C.GRASS); }
  for (const w of tagged) if (closed(w) && w.tags!.landuse === "grass" && Math.hypot(centroid(ring(w))[0] + 5930, centroid(ring(w))[1] + 8160) < 420) paint(ring(w), C.DUNE);   // dry grass inside the junction's loops
  airportField(paint);
  for (const w of tagged) if (closed(w) && w.tags!.natural === "wood") paint(ring(w), C.WOODS);
  const orchards = tagged.filter(w => closed(w) && w.tags!.landuse === "orchard");
  for (const w of orchards) paint(ring(w), C.ORCHARD);
  for (const w of tagged) if (closed(w) && (w.id === 1430863661 || ((w.tags!.landuse === "industrial" || w.tags!.amenity === "boat_storage") && centroid(ring(w))[0] < -3500))) paint(ring(w), C.YARD);
  for (const w of tagged) if (closed(w) && /^(brownfield|landfill)$/.test(w.tags!.landuse ?? "")) paint(ring(w), C.SOIL);
  for (const w of tagged) if (closed(w) && (w.tags!.landuse === "quarry" || w.tags!.natural === "scree")) paint(ring(w), C.SCREE);
  const cemeteries = tagged.filter(w => closed(w) && (w.tags!.landuse === "cemetery" || w.tags!.amenity === "grave_yard")).map(ring);
  for (const p of cemeteries) { paint(p, C.GRAVES); for (const q of thick([...p, p[0]], 0.45)) paint(q, C.FENCE); }
  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {   // the strip along the cliff edge is green, the harbour's edge is paved
    const d = coastD[ty * TW + tx];
    if (d <= 0 || d > 40) continue;
    for (let iy = Math.max(0, ty * G - G / 2); iy < Math.min(GH, ty * G + G / 2); iy++) for (let ix = Math.max(0, tx * G - G / 2); ix < Math.min(GW, tx * G + G / 2); ix++) {
      const x = GX + (ix + 0.5) / G, y = GY + (iy + 0.5) / G;
      if (harbour(x, y) > 0.55 && heightAt(x, y) < 6) cls[iy * GW + ix] = C.QUAY;
      else if (port(x, y) > 0.5) cls[iy * GW + ix] = C.YARD;
      else if (x > 9000 && beachy(x, y) > 0.5 && !(x > 18100 && x < 18620 && y > 6748 + (fbm(x / 16, y / 16, 42) - 0.5) * 110)) { if (jetty(x, y)) { if (d < 24) cls[iy * GW + ix] = C.RUBBLE; } else if (onCape(x, y)) { if (d < 15) cls[iy * GW + ix] = C.ROCK; } else if (d < 34) cls[iy * GW + ix] = C.SAND; }
      else if (y < -12000 && d < 34 && beachy(x, y) > 0.5 && !jetty(x, y)) cls[iy * GW + ix] = C.SAND;   // Topçam, Eymen Koyu, Büyük Çaltıcak
      else if (d < 30 && noise(x / 9, y / 9, 41) * 14 + d < 30) cls[iy * GW + ix] = C.GRASS;
    }
  }
  const courts: Court[] = [];
  for (const w of tagged) {
    const t = w.tags!;
    if (!closed(w)) continue;
    if (t.natural === "beach") paint(ring(w), t.surface === "gravel" ? C.SHINGLE : C.SAND);
    else if (t.leisure === "beach_resort") paint(ring(w), C.WOOD);
    else if (t.leisure === "pitch" && (t.sport ?? "").includes("beachvolleyball")) paint(ring(w), C.SAND);
    else if (t.leisure === "pitch" && (/(^|;)tennis/.test(t.sport ?? "") || LARA_COURTS.has(w.id))) courts.push(...tennis(paint, w.id, ring(w)));
    else if (t.leisure === "pitch") {
      const p = ring(w), hard = /tennis|basketball|multi|volleyball/.test(t.sport ?? ""), big = area(p);
      if (t.sport === "karting") { paint(p, C.PAVE); continue; }
      if (hard && big > 1700) {   // several courts drawn as one
        const u = long(p), n: P = [-u[1], u[0]], [cx, cy] = centroid(p), r = Math.sqrt(big);
        for (let a = -Math.floor(r / 19) * 19; a <= r; a += 19) for (let c = -Math.floor(r / 38) * 38; c <= r; c += 38) {
          const court = (l: number, v: number): P[] => [[-v, -l], [v, -l], [v, l], [-v, l]].map(([e, f]): P => [cx + u[0] * (a + e) + n[0] * (c + f), cy + u[1] * (a + e) + n[1] * (c + f)]);
          if (!court(16, 8).every(q => inside(p, ...q))) continue;
          paint(court(17.6, 8.6), C.CLAY);
          const q = court(11.9, 5.5); for (const s of thick([...q, q[0]], 0.24, false)) paint(s, C.LINE); for (const s of thick([court(0, 5.5)[0], court(0, 5.5)[1]], 0.3, false)) paint(s, C.LINE);
        }
        continue;
      }
      paint(p, hard ? C.CLAY : C.PITCH);
      if (t.sport === "archery" || big < 200 || p.length > 8) continue;
      const q = offset(p, hard ? -1.6 : -3), mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], stroke = (l: P[]) => { for (const s of thick(l, hard ? 0.24 : 0.36, false)) paint(s, C.LINE, o => o === C.CLAY || o === C.PITCH); };
      stroke([...q, q[0]]);
      if (q.length === 4) { const long = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) ? 0 : 1, c = centroid(q); stroke([mid(q[long], q[long + 1]), mid(q[long + 2], q[(long + 3) % 4])]); stroke(disc(c[0], c[1], hard ? 1.8 : Math.min(9, Math.sqrt(big) * 0.11), 20)); }
    }
    else if (t.leisure === "track") for (const q of thick([...ring(w), ring(w)[0]], 7)) paint(q, C.CLAY);
    else if (t.leisure === "playground" && area(ring(w)) > 1200) paint(disc(...centroid(ring(w)), 13, 24), C.CLAY);
    else if (t.leisure === "playground") paint(ring(w), C.CLAY, o => o !== C.GRASS || Math.abs(area(line(w))) < 900);
    else if (t.place === "square") paint(ring(w), C.SQUARE);
    else if (t.tourism === "viewpoint" || t.highway === "pedestrian" || (t.highway === "footway" && t.area === "yes")) paint(ring(w), C.PAVE);
  }
  for (const [x, y, r] of CAPES) paint(disc(x, y, r, 24), C.ROCK, o => o === C.SAND);
  const roads = tagged.filter(w => ROADS[w.tags!.highway!] && w.tags!.tunnel !== "yes" && w.tags!.area !== "yes" && !TURNS.has(w.id) && !WALKED.has(w.id) && w.id !== DRIVE).map(w => {
    const wound = w.id === VARYANT || w.id === FOOT, wide: Wide | undefined = isBoulevard(w.id) ? boulevard(w.id, line(w), shore) : isAvenue(w.id) ? avenueRoad(w.id, line(w), avenue) : isBelow(w.id) ? belowRoad(w.id, line(w)) : isLara(w.id) ? laraRoad(line(w), lara) : isDumlupinar(w.id) ? dumlupinarRoad(w.id, line(w), dum) : isGulluk(w.id) ? gullukRoad(w.id, line(w)) : isIsiklar(w.id) ? isiklarRoad(w.id, line(w)) : undefined, beside = w.id === KAPLAN ? { p: kaplan(line(w)), width: 7.6 } : isLaraStreet(w.id) ? { p: laraStreet(w.id, line(w)), width: undefined } : onViaduct(w.id) ? { p: viaductRoad(w.id, line(w)), width: 7 } : LINKS[w.id] ? { p: LINKS[w.id], width: undefined } : besideAvenue(w.id, line(w), w.tags!.highway!.endsWith("_link"), avenue), p = wide ? wide.p : beside ? beside.p : wound ? bends(line(w)) : line(w), mid = p[p.length >> 1], r = ROADS[w.tags!.highway!];
    const old = r.rank <= 1 && (inKaleici(mid[0], mid[1]) || harbour(mid[0], mid[1]) > 0.35), lanes = parseInt(w.tags!.lanes ?? "") / (SHARED_LANES.has(w.id) ? 2 : 1), oneway = w.tags!.oneway === "yes", cut = parseInt(w.tags!.layer ?? "0") < 0 && (r.rank > 0 || mid[0] < 9000) && w.id !== SLIP && w.id !== 1288970687;   // not the ramps under the hotels, nor a car park's drive by 100. Yıl Bulvarı
    const width = wide ? wide.width : beside?.width ? beside.width : wound ? ROADWAY : old ? 3.8 : r.rank >= 3 && lanes > 0 ? lanes * 3.2 + 0.8 : r.w * (r.rank === 1 && oneway ? 0.85 : 1);
    // out in the country: no pavements, and the lesser roads are bare earth unless someone says they aren't
    const far = rural(...mid), surface = w.tags!.surface, dirt = far && r.rank <= 2 && (surface ? !/asphalt|paved$|paving|concrete/.test(surface) || surface === "unpaved" : r.rank <= 1 && (heightAt(...mid) > 260 || hash(w.id % 9973, 740) < 0.35));
    return { w, p, wide, old, far, dirt, rank: r.rank, width: far && r.rank < 4 && !(lanes > 2) ? Math.min(width, dirt ? 4.4 : 6.2) : width, walk: old || cut || wide || far || airside(...mid) ? 0 : wound ? PAVEMENT : r.rank === 0 && onCampus(...mid) && !w.tags!.service ? 1.4 : r.walk, oneway, depth: wide?.depth ?? ((_at: number): number => (cut ? DEEP : 0)) };
  }).sort((a, b) => a.rank - b.rank);

  // underpasses: the ways that lead to a tunnel's mouth go down to it, on into the next way if one is too short
  const tunnels = tagged.filter(w => ROADS[w.tags!.highway!]?.rank >= 2 && w.tags!.tunnel === "yes"), RAMP = 88;
  const mouths: { x: number; y: number; dx: number; dy: number; width: number }[] = [];
  const goingDown = new Set(roads.filter(r => r.depth(0) > 0).map(r => r.w.id));
  const descend = (node: number, dx: number, dy: number, from: number, not: Set<number>) => {   // (dx, dy) points away from the tunnel
    let best: (typeof roads)[number] | undefined, straight = 0.72;
    for (const r of roads) if (r.rank >= 2 && !not.has(r.w.id) && (r.w.nodes[0] === node || r.w.nodes.at(-1) === node) && r.p.length > 1) {
      const q = r.w.nodes[0] === node ? r.p : r.p.toReversed(), l = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1, s = ((q[1][0] - q[0][0]) * dx + (q[1][1] - q[0][1]) * dy) / l;
      if (s > straight) { straight = s; best = r; }
    }
    if (!best || best.wide) return;
    not.add(best.w.id);
    const start = best.w.nodes[0] === node, long = lengthOf(best.p), was = best.depth, open = goingDown.has(best.w.id), e = start ? best.p.slice(-2) : best.p.slice(0, 2).toReversed();
    if (!open) { best.depth = at => Math.max(was(at), DEEP * (1 - smooth(0, RAMP, from + (start ? at : long - at)))); best.walk = 0; }
    const next = open ? 0 : from + long, l = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]) || 1;
    if (next < RAMP) descend(start ? best.w.nodes.at(-1)! : best.w.nodes[0], (e[1][0] - e[0][0]) / l, (e[1][1] - e[0][1]) / l, next, not);
  };
  mouths.push(...avenueMouths(avenue), ...belowMouths(), ...dumlupinarMouths(dum));
  for (const w of tunnels) if (!isAvenue(w.id) && !isBelow(w.id)) for (const p of [line(w), line(w).toReversed()]) {
    const l = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1, dx = (p[0][0] - p[1][0]) / l, dy = (p[0][1] - p[1][1]) / l, node = p[0][0] === line(w)[0][0] && p[0][1] === line(w)[0][1] ? w.nodes[0] : w.nodes.at(-1)!;
    if (tunnels.some(o => o !== w && (o.nodes[0] === node || o.nodes.at(-1) === node))) continue;   // it goes on under ground
    const lanes = parseInt(w.tags!.lanes ?? ""), r = ROADS[w.tags!.highway!];
    mouths.push({ x: p[0][0], y: p[0][1], dx, dy, width: lanes > 0 ? lanes * 3.2 + 0.8 : r.w });
    descend(node, dx, dy, 0, new Set([w.id]));
  }
  for (const r of roads) if (r.walk) for (const q of thick(r.p, r.width + 2 * r.walk)) paint(q, C.SIDEWALK);
  for (const w of tagged) {
    const h = w.tags!.highway;
    if (closed(w) && w.tags!.area === "yes") continue;
    if (h === "pedestrian" || WALKED.has(w.id)) for (const q of thick(line(w), 5)) paint(q, C.PAVE);
    if (h === "footway" || h === "path" || h === "cycleway" || h === "track") for (const q of thick(line(w), h === "path" ? 1.6 : h === "track" ? 3.2 : 2.6)) paint(q, C.PATH, o => o === C.ORCHARD || o === C.CROPS || o === C.GRASS || o === C.LAWN || o === C.RESORT || o === C.WOODS || o === C.COURT || o === C.PLOT);
    if (h === "steps") for (const q of thick(line(w), 2.6, false)) paint(q, C.STEPS);
  }
  for (const w of tagged) if (closed(w) && w.tags!.amenity === "parking" && w.tags!.parking !== "underground" && !w.tags!.building) paint(ring(w), UNPAVED.has(w.id) ? C.DUNE : C.PARKING);
  for (const w of tagged) if (closed(w) && natural(w) && w.id !== 4582832) paint(ring(w), C.POND);
  for (const w of tagged) if (closed(w) && w.tags!.place === "islet") paint(ring(w), C.WOODS);
  for (const w of tagged) if (closed(w) && /^(farmland|greenhouse_horticulture|vineyard)$/.test(w.tags!.landuse ?? "") && w.id !== 1396814322) paint(ring(w), w.id === YAMANSAZ ? C.REEDS : C.CROPS, o => o === C.PLOT);
  for (const w of tagged) if (w.id === YAMANSAZ) marsh(line(w), paint);
  const waters = layWaters(tagged.filter(w => /^(river|stream|canal|ditch|drain)$/.test(w.tags!.waterway ?? "") && !CANALS.has(w.id) && w.id !== DRY && !dudenWater(...line(w)[line(w).length >> 1])).flatMap(w => brook(w.id, line(w), w.tags!.waterway) ?? []), ways.has(BROAD) ? [ring(ways.get(BROAD)!)] : []);
  for (const w of tagged) if (w.id === 4582832 && closed(w)) bogacayBed(paint, ring(w));   // above its weir Boğaçayı is a wide bed of gravel
  waters.ground(paint);
  for (const w of tagged) if (/^(footway|path|cycleway|track)$/.test(w.tags!.highway ?? "")) for (const q of thick(line(w), w.tags!.highway === "path" ? 1.6 : w.tags!.highway === "track" ? 3.2 : 2.6)) paint(q, C.PATH, o => o === C.GRAVEL || o === C.LOOSE || o === C.SCREE);
  const canals = tagged.filter(w => CANALS.has(w.id));
  for (const w of canals) for (const q of thick(line(w), CANAL.water + 2 * CANAL.bank)) paint(q, C.RETAIN);
  for (const w of canals) for (const q of thick(line(w), CANAL.water)) paint(q, C.POND);
  const lagoon = ways.has(90057188) ? thick(line(ways.get(90057188)!).filter(q => q[1] > -10770), 27) : [];   // the still creek behind Sarısu's beach
  for (const q of lagoon) paint(q, C.POND);
  // Kapalı Yol: the pedestrian street from the clock tower to MarkAntalya, and the square in front of the mall
  const bazaar = line(ways.get(91735607)!);
  for (const q of thick(bazaar, 17)) paint(q, C.GRANITE);
  paint([[-613, 759], [-604, 744], [-548, 707], [-533, 700], [-515, 716], [-470, 752], [-448, 786], [-500, 790], [-560, 800], [-586, 792]], C.MARBLE);
  for (const r of roads) for (const q of thick(r.p, r.width)) paint(q, r.dirt ? C.PATH : !r.old ? C.ASPHALT : harbour(...r.p[r.p.length >> 1]) > 0.35 ? C.QUAY : C.COBBLE);
  const crossings: { x: number; y: number }[] = [];
  // Kepez's divided streets: cars park on the right only, and both lanes keep to the left of them
  const divided = new Set(roads.filter(r => r.oneway && (r.rank === 2 || r.rank === 3) && Math.round(r.width / 3.4) === 2 && inKepez(...r.p[r.p.length >> 1])));
  for (const r of roads) if (!r.old && !r.dirt && r.rank >= 2 && !r.wide) {
    const n = Math.round(r.width / 3.4), lane = r.width / n;
    for (let k = 1; k < n; k++) { const o = divided.has(r) ? 0.95 : k * lane - r.width / 2; walk(r.p, 7, 3, (x, y, dx, dy) => { for (const q of thick([[x - dy * o, y + dx * o], [x + dx * 3 - dy * o, y + dy * 3 + dx * o]], 0.34, false)) paint(q, C.LINE, o => o === C.ASPHALT); }); }
    r.w.nodes.forEach((id, i) => {
      const n = nodes.get(id);
      if (n?.tags?.highway !== "crossing") return;
      const q = line(r.w), at = q[i], o = q[i + 1] ?? q[i - 1], l = Math.hypot(o[0] - at[0], o[1] - at[1]) || 1, dx = (o[0] - at[0]) / l, dy = (o[1] - at[1]) / l;
      crossings.push({ x: at[0], y: at[1] });
      for (const q of thick([[at[0] - dx * 2.6, at[1] - dy * 2.6], [at[0] + dx * 2.6, at[1] + dy * 2.6]], r.width, false)) paint(q, C.ASPHALT, c => c === C.LINE);
      for (let k = -r.width / 2 + 0.6; k < r.width / 2; k += 1.15)
        for (const q of thick([[at[0] - dy * k - dx * 1.6, at[1] + dx * k - dy * 1.6], [at[0] - dy * k + dx * 1.6, at[1] + dx * k + dy * 1.6]], 0.6, false)) paint(q, C.LINE, c => c === C.ASPHALT);
    });
  }
  const rails = tagged.filter(w => (w.tags!.railway === "tram" || w.tags!.railway === "light_rail" || (w.tags!.railway === "disused" && w.nodes.length > 4)) && w.tags!.tunnel !== "yes");
  const railLine = new Map(rails.map(w => [w.id, isiklarRail(w.id, dum.rail(w.id, line(w)))]));
  for (const w of rails) {
    const p = railLine.get(w.id)!;
    for (const q of thick(p, 2.9)) paint(q, C.BALLAST, o => o !== C.LINE);
    for (const side of [-0.72, 0.72]) {
      const l: P[] = [];
      walk(p, 1, 0, (x, y, dx, dy) => l.push([x - dy * side, y + dx * side]));
      for (const q of thick(l, 0.2)) paint(q, C.RAIL);
    }
  }
  // Konyaaltı's promenade: paving, grass and bare ground under the palms
  for (let iy = 0; iy < GH; iy++) for (let ix = 0, r = Math.floor((iy + 0.5) / G) * TW; ix < GW; ix++) {
    const o = iy * GW + ix, c = cls[o];
    if (c !== C.LAWN && c !== C.GRASS && c !== C.PLOT) continue;
    const d = coastD[r + Math.floor((ix + 0.5) / G)], x = GX + (ix + 0.5) / G, y = GY + (iy + 0.5) / G;
    if (d < 30 || d > 118 || x > -2900 || y < -8100 || beachy(x, y) < 1) continue;
    const n = noise(x / 19, y / 19, 145);
    cls[o] = n < 0.42 ? C.PAVE : n < 0.68 ? C.LAWN : C.DUNE;
  }
  const varyant = roads.find(r => r.w.id === VARYANT)?.p, foot = roads.find(r => r.w.id === FOOT)?.p;
  if (varyant && foot) { varyantTerrain(ter, coastD, foot, varyant); varyantGround(paint, varyant); boothGround(paint, varyant); }
  shoreTerrain(ter, shore);
  // the ground under the roads
  gradeRoads(ter, roads.filter(r => r.p !== varyant && r.p !== foot && (!r.wide || r.wide.half)).map((r): Bed => ({ line: r.p, half: r.wide?.half ?? r.width / 2 + r.walk + 0.4, long: lengthOf(r.p), depth: r.depth })).concat(avenueTrenches(avenue)), (x, y, what) => {
    paint([[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.5, y + 0.5], [x - 0.5, y + 0.5]], what === "median" ? C.CONCRETE : C.RETAIN, o => what === "median" ? o !== C.ASPHALT && o !== C.LINE && o !== C.BALLAST && o !== C.RAIL : o !== C.ASPHALT && o !== C.LINE && o !== C.SEA && o !== C.SHINGLE && o !== C.BALLAST && o !== C.RAIL);
  });
  gradeRoads(ter, belowBeds(), () => {});
  // tram tracks between two sunken carriageways go down with them
  gradeRoads(ter, rails.map((w): Bed => {
    const l = railLine.get(w.id)!, drops: number[] = [];
    walk(l, 2, 0, (x, y, dx, dy) => { const h = heightAt(x, y), a = h - heightAt(x - dy * 9, y + dx * 9), b = h - heightAt(x + dy * 9, y - dx * 9); drops.push(a > 0.6 && b > 0.6 ? Math.min(a, b) : 0); });
    return { line: l, half: 4, long: lengthOf(l), depth: at => drops[Math.min(drops.length - 1, Math.round(at / 2))] ?? 0 };
  }), (x, y) => paint([[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.5, y + 0.5], [x - 0.5, y + 0.5]], C.CONCRETE, o => o === C.FIELD || o === C.PLOT || o === C.GRASS || o === C.LAWN || o === C.RETAIN));
  if (ways.has(GORGE)) kepezTerrain(ter, paint, line(ways.get(GORGE)!));
  const acrossRivers = waters.decks([...roads.filter(r => !r.wide && !BRIDGES.has(r.w.id)).map(r => ({ p: r.p, width: r.width, bridge: r.w.tags!.bridge === "yes", dirt: r.dirt })), ...rails.filter(w => !VIADUCTS.has(w.id) && !TRACKS.has(w.id)).map(w => ({ p: line(w), width: 3.4, bridge: w.tags!.bridge === "yes", dirt: false })), { ...SLAB, bridge: true, dirt: false }], heightAt);
  waters.terrain(ter, classAt);
  const crossed = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.PAVE, C.PATH, C.WOOD]);
  levelHospital(ter, id => ring(ways.get(id)!));
  gradeRoads(ter, canals.map((w): Bed => {
    const l = line(w), under: number[] = [];
    walk(l, 1, 0, (x, y, _dx, _dy, at) => { if (crossed.has(classAt(x, y))) under.push(at); });
    return { line: l, half: CANAL.water / 2 + 0.2, long: lengthOf(l), depth: at => CANAL.deep * Math.min(1, ...under.map(u => smooth(1.5, 4, Math.abs(u - at)))) };
  }), () => {});
  // the streams and the river behind Lara's beach, and Boğaçayı's mouth, lie level with the sea
  for (const w of tagged) if (closed(w) && natural(w) && w.id !== 4582832 && ring(w).some(q => (q[0] > 12900 || q[1] < -5200) && heightAt(...q) < 5)) lagoon.push(ring(w));
  lagoon.push(...waters.still());
  const level = new Uint8Array(TW * TH);
  for (const p of lagoon) fillPoly(terra, p, (iy, a, b) => { for (let i = Math.max(0, iy - 1) * TW; i <= Math.min(TH - 1, iy + 1) * TW; i += TW) level.fill(1, i + Math.max(0, a - 1), i + Math.min(TW, b + 2)); });
  for (let i = 0; i < ter.length; i++) if (level[i]) ter[i] = Math.min(ter[i], 0.5);
  await lakesAndDams(ter, paint, classAt, tagged.filter(w => closed(w) && natural(w) && w.id !== 4582832 && rural(...centroid(ring(w))) && area(ring(w)) > 1500).map(ring));
  // the bridges over Boğaçayı: the road stays up, and what is under it shows from the side
  const spans: Deck[] = roads.filter(r => r.w.tags!.bridge === "yes" && r.w.id !== MOUTH_BRIDGE && r.p.some(q => q[0] < -4200 && q[1] < -6240 && q[1] > -6640)).map((r): Deck => { const h = Math.max(4.2, heightAt(...r.p[0]), heightAt(...r.p.at(-1)!)); return { p: r.p, half: r.width / 2 + (r.wide ? 2.6 : 3.4), high: () => h }; }).concat(mouthDecks(), acrossRivers);
  for (const s of spans) { for (const q of thick(s.p, s.half * 2 - 0.6, false)) paint(q, C.SIDEWALK, o => o !== C.ASPHALT && o !== C.LINE && o !== C.BALLAST && o !== C.RAIL); }
  // where several decks cross a river side by side there is room for thin parapets only
  const slim = new Set(acrossRivers.filter(s => acrossRivers.some(o => o !== s && s.p.some(a => o.p.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < s.half + o.half + 6)))));
  for (const s of slim) for (const q of thick(s.p, s.half * 2 + 9, false)) paint(q, C.POND, o => o === C.RIVER);   // still in the shade between them
  cirnikGround(paint);
  for (const s of spans) walk(s.p, 0.5, 0, (x, y, dx, dy, at) => { for (let o = -s.half; o <= s.half; o += 0.5) { const ix = Math.round(x - dy * o - GX), iy = Math.round(y + dx * o - GY); if (ix >= 0 && iy >= 0 && ix < TW && iy < TH) ter[iy * TW + ix] = Math.max(ter[iy * TW + ix], s.high(at)); } });
  // the viaducts over the D400
  const used = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK]);
  const roadLift = liftRoads(roads.filter(r => r.rank > 0 && !r.wide && r.p.some(climbs)).map(r => ({ id: r.w.id, nodes: r.w.nodes, p: r.p, width: r.width })), ter, (x, y) => used.has(classAt(x, y)));
  // the tramway climbs over what is there; where it runs beside a viaduct the road keeps its width
  const tracks = rails.map(w => ({ id: w.id, l: railLine.get(w.id)! })), platforms = tagged.filter(w => closed(w) && w.tags!.railway === "platform").map(w => ({ p: ring(w), high: w.tags!.bridge === "yes" }));
  const railLift = liftRoads(rails.filter(w => line(w)[0][1] > 3000).map(w => ({ id: w.id, nodes: w.nodes, p: line(w), width: TRACK })), ter, (x, y) => used.has(classAt(x, y)), VIADUCTS, aloft);
  tramGround(paint, ter, heightAt, tracks, platforms);
  for (const r of roads.toSorted((a, b) => Number(a.w.id === TOP) - Number(b.w.id === TOP))) if (BRIDGES.has(r.w.id)) {
    for (const q of thick(r.p, r.width + 11, false)) paint(q, r.p[0][1] > 3000 ? C.SHOULDER : C.SIDEWALK, o => !used.has(o) && o !== C.BALLAST && o !== C.RAIL); for (const q of thick(r.p, r.width + 2.4, false)) paint(q, C.SIDEWALK); for (const q of thick(r.p, r.width, false)) paint(q, C.ASPHALT);
    const n = Math.max(1, Math.round(r.width / 3.4)), lane = r.width / n;
    for (let k = 1; k < n; k++) { const o = k * lane - r.width / 2; walk(r.p, 7, 3, (x, y, dx, dy) => { for (const q of thick([[x - dy * o, y + dx * o], [x + dx * 3 - dy * o, y + dy * 3 + dx * o]], 0.34, false)) paint(q, C.LINE); }); }
  }
  const over = liftViaduct(ter), high = liftDumlupinar(ter, dum), decks = [...roadLift.decks, ...railLift.decks, ...(over ? [over.deck] : []), ...(high?.decks ?? [])], lifted = new Set([...roadLift.rise.keys(), ...railLift.rise.keys()]), raised = (id: number, at: number) => (roadLift.rise.get(id)?.(at) ?? railLift.rise.get(id)?.(at) ?? 0) > 0.05, below = (x: number, y: number) => roadLift.below(x, y) || railLift.below(x, y) || over?.below(x, y) === true || high?.below(x, y) === true, decked = (x: number, y: number) => roadLift.decked(x, y) || railLift.decked(x, y) || over?.decked(x, y) === true || high?.decked(x, y) === true;
  spans.push(...roadLift.decks, ...railLift.decks, ...(high?.decks ?? []));
  // the water stays level right up to the edge it falls from
  for (const f of FALLS) {
    let up = 0;
    for (let k = 0; k < 40; k++) { const a = k * 2.4, q = 22 + (k % 4) * 6, x = f.x + Math.cos(a) * q, y = f.y + Math.sin(a) * q; if (classAt(x, y) === C.RIVER || (f.w < 6 && coastAt(x, y) > 14)) up = Math.max(up, heightAt(x, y)); }
    for (let j = -34; j <= 34; j++) for (let i = -34; i <= 34; i++) {
      const x = Math.round(f.x) + i, y = Math.round(f.y) + j, ix = x - GX, iy = y - GY;
      if (ix < 0 || iy < 0 || ix >= TW || iy >= TH || Math.hypot(i, j) > 34 || classAt(x, y) !== C.RIVER) continue;
      const t = smooth(5, 9, coastAt(x, y)) * (1 - smooth(26, 34, Math.hypot(i, j)));
      ter[iy * TW + ix] += (up - ter[iy * TW + ix]) * t;
    }
  }
  selaleGround(paint, ter, classAt, coastAt);
  for (const m of mouths) for (const q of thick([[m.x + m.dx * 0.6, m.y + m.dy * 0.6], [m.x - m.dx * 1.6, m.y - m.dy * 1.6]], m.width + 1.2, false)) paint(q, C.PORTAL);
  // fountains: round basins where OpenStreetMap has one, planted beds between them along Kapalı Yol
  const fountains: P[] = [];
  for (const n of nodes.values()) if (n.tags?.amenity === "fountain") {
    const [x, y] = project(n.lon, n.lat), c = classAt(x, y);
    if (c === 255 || c === C.ASPHALT || c === C.SEA || beachpark(x, y) || resort(x, y)) continue;
    fountains.push([x, y]); paint(disc(x, y, 3.3, 24), C.RIM); paint(disc(x, y, 2.7, 24), C.WATER);
  }
  const beds: { x: number; y: number; u: P }[] = [];
  walk(bazaar, 13.5, 16, (x, y, dx, dy) => {
    if (fountains.some(f => Math.hypot(f[0] - x, f[1] - y) < 9.5) || classAt(x, y) !== C.GRANITE) return;
    beds.push({ x, y, u: [dx, dy] });
    for (const q of thick([[x - dx * 3.8, y - dy * 3.8], [x + dx * 3.8, y + dy * 3.8]], 3, false)) paint(q, C.RIM);
    for (const q of thick([[x - dx * 3.4, y - dy * 3.4], [x + dx * 3.4, y + dy * 3.4]], 2.3, false)) paint(q, C.GRASS);
  });
  const pools: P[][] = [];
  for (const w of tagged) if (closed(w) && !natural(w) && w.id !== BROAD && (w.tags!.natural === "water" || w.tags!.leisure === "swimming_pool" || w.tags!.amenity === "fountain")) {
    if (oldPool(...centroid(ring(w)))) continue;
    if (area(ring(w)) > 60) for (const q of thick([...ring(w), ring(w)[0]], area(ring(w)) > 400 ? 17 : 9)) paint(q, C.PAVE, o => o === C.RESORT);
    pools.push(ring(w));
  }
  const aero = [...ways.values()].filter(w => w.tags?.aeroway), uses = new Map<number, number>();
  for (const w of aero) if (/^(taxiway|parking_position)$/.test(w.tags!.aeroway)) for (const n of new Set(w.nodes)) uses.set(n, (uses.get(n) ?? 0) + 1);
  const field = byAirport() ? aero.map(w => { const [a, z] = [w.nodes[0], w.nodes.at(-1)!].map(n => uses.get(n)! > 1); return { id: w.id, kind: w.tags!.aeroway, ref: w.tags!.ref ?? "", l: line(w), closed: closed(w), free: a && !z ? "end" as const : z && !a ? "start" as const : a ? null : "either" as const }; }) : [];
  const site: Site = {
    aero: field, islands: tagged.filter(w => closed(w) && w.tags!.landuse === "grass").map(ring).filter(p => inField(...centroid(p))), service: roads.filter(r => r.rank === 0 && r.p.some(q => inField(...q))).map(r => r.p),
    holds: [...nodes.values()].filter(n => n.tags?.aeroway === "holding_position").map(n => project(n.lon, n.lat)), fences: tagged.filter(w => w.tags!.barrier === "fence" && line(w)[0][1] > 2500 && line(w)[0][0] > 4000 && line(w)[0][0] < 9000).map(line),
  };
  if (byAirport()) { plantations(paint); airportGround(paint, classAt, site); }
  cityGround(paint); kepezGround(paint, id => { const w = ways.get(id); return w && ring(w); });
  surveyGround({ paint }); falezGround(paint, ter, coastD, id => line(ways.get(id)!)); kaleiciGround(paint); meydanGround(paint, ter);
  westGround({ paint, breakwater: ways.has(791520515) ? ring(ways.get(791520515)!) : [] });
  shoreGround(paint, shore, roads.filter(r => !r.wide && r.p.some(q => shore.zone(...q) === 1)).map(r => ({ p: r.p, width: r.width })));
  mevlanaGround(paint); belediyeGround(paint, ter); olbiaGround(paint, ter); beachparkGround(paint, ter); bogacayGround(paint, ter, classAt); akturGround(paint); migrosGround(paint); courts.push(...laraGround(paint, lara, id => line(ways.get(id)!)));
  avenueGround(paint, avenue, classAt, roads.filter(r => !r.wide && r.rank > 0).map(r => ({ id: r.w.id, p: r.p, width: r.width })));
  otogarGround(paint); erastaGround(paint); bulvarGround(paint); dumlupinarGround(paint, ter, dum, tracks, roadLift.decked); dudenGround(paint, ter); gullukGround(paint); isiklarGround(paint);
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (classAt(GX + x, GY + y) === C.RUBBLE && port(GX + x, GY + y) > 0.5) ter[y * TW + x] = Math.max(ter[y * TW + x], Math.min(4.6, 0.5 + coastD[y * TW + x] * 0.42));   // the breakwaters are heaped up
  for (const p of pools) { paint(offset(p, 0.7), C.RIM); paint(p, C.WATER); }
  akvaryumGround(paint, ter); yediGround(paint, ter); hastaneGround(paint, id => railLine.get(id)); nazimHikmetGround(paint, ter, heightAt); kadriyeWater(paint, ter, heightAt); for (const e of [kundu, expo, tekelioglu, hayatpark, yapilar, kadriye]) e.ground(paint, ter, heightAt, id => (ways.has(id) ? ring(ways.get(id)!) : [])); kunduRoad(paint, ter); expoRoad(paint); kulturGround(paint, ter, id => { const w = ways.get(id); return w && line(w); });
  otellerGround(paint);
  for (const w of tagged) if (w.tags!.bridge === "yes" && /^(footway|path)$/.test(w.tags!.highway ?? "") && line(w)[0][0] > 9000) for (const q of thick(line(w), 3, false)) paint(q, C.WOOD, o => o === C.WATER || o === C.RIM);
  paint(sea, C.SEA);
  const basins = tagged.filter(w => closed(w) && w.tags!.landuse === "basin" && w.tags!.water === "wastewater").map(ring);
  inlandGround({ paint, ter, coastD, isles, basins, outline: id => ring(ways.get(id)!) });
  if (GX < -3300 && GY + SPAN_Y > -2600 && inView([[-4800, -1400]], 2400)) campusGround(paint, tagged.filter(w => closed(w) && w.tags!.building).map(ring));
  for (const p of WEST_PIERS) paint(p, C.WOOD);
  kundu.piers(paint); kadriye.piers(paint);
  for (const w of tagged) if (closed(w) && w.tags!.natural === "bare_rock") paint(ring(w), C.ROCK);
  for (const w of tagged) if (w.tags!.man_made === "pier" && w.tags!.natural !== "coastline" && w.id !== 1273529713 && w.id !== 184205059 && !bogacay(...centroid(line(w)))) for (const p of closed(w) ? [ring(w)] : thick(line(w), line(w)[0][0] > 9000 ? 3.6 : 2.6, false)) paint(p, C.WOOD);

  // ---- shapes ------------------------------------------------------------------------------------------
  const shapes: Shape[] = [];
  const cast = new Uint16Array(shared(OW * OH * 2));   // the highest thing over each quarter metre
  bareGround(cast, ter);
  const raise = (p: P[], h: (x: number, y: number) => number) => fillPoly(shade, p, (iy, a, b) => {
    for (let ix = a; ix <= b; ix++) { const v = h(GX + (ix + 0.5) / O, GY + (iy + 0.5) / O) * CM, i = iy * OW + ix; if (v > cast[i]) cast[i] = v; }
  });
  const built = (x: number, y: number) => {
    const ix = Math.floor((x - GX) * O), iy = Math.floor((y - GY) * O);
    return ix < 0 || iy < 0 || ix >= OW || iy >= OH || cast[iy * OW + ix] > (heightAt(x, y) + 0.7) * CM;
  };
  const clear = (x: number, y: number, r: number) => {
    if (built(x, y)) return false;
    for (let k = 0; k < 8; k++) if (built(x + r * Math.cos(k * 0.785), y + r * Math.sin(k * 0.785))) return false;
    return true;
  };
  const add = (s: Shape) => {
    shapes.push(s);
    if (s.k === "prism") {
      const { plane } = s;
      if (!s.airy) raise(s.pts, plane ? (x, y) => plane[0] * x + plane[1] * y + plane[2] : s.roof === Roof.VAULT ? vault(s.pts, s.t, s.slope) : s.roof === Roof.HIP || s.roof === Roof.PYRAMID || s.roof === Roof.TENT ? (x, y) => { roofEdge(s.pts, x, y); return s.t + near.d * s.slope; } : s.roof === Roof.FLAT ? (x, y) => { nearestEdge(s.pts, x, y); return near.d < 0.35 ? s.t + 0.8 : s.t; } : () => s.t);
    } else if (s.k === "limb") { if (!s.airy) for (let t = 0; t <= 1; t += 0.125) raise(disc(s.from[0] + (s.to[0] - s.from[0]) * t, s.from[1] + (s.to[1] - s.from[1]) * t, s.r0 + (s.r1 - s.r0) * t, 10), () => s.from[2] + (s.to[2] - s.from[2]) * t); }
    else if (s.k === "lathe") for (const [h, r] of s.prof) raise(disc(s.x, s.y, Math.max(r, 0.2), 20), () => h);
    else if (s.k === "tree") raise(disc(s.x, s.y, s.r, 16), (x, y) => s.b + s.h * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - ((x - s.x) ** 2 + (y - s.y) ** 2) / s.r ** 2))));
    else if (s.k === "palm") for (let k = 0; k < 9; k++) {
      const a = k * 0.698 + hash(s.seed) * 6;
      for (const q of thick([[s.x, s.y], [s.x + Math.cos(a) * s.r, s.y + Math.sin(a) * s.r]], 0.5, false)) raise(q, () => s.b + s.h - 0.3);
    }
  };
  const box = (...a: Parameters<typeof boxShape>) => add(boxShape(...a));

  const outline = (id: number) => ring(ways.get(id)!);
  for (const m of mouths) box(m.x - m.dx * 0.7, m.y - m.dy * 0.7, [-m.dy, m.dx], m.width + 3, 0.9, heightAt(m.x - m.dx * 4, m.y - m.dy * 4) - 1.1, heightAt(m.x - m.dx * 4, m.y - m.dy * 4) + 1, { wc: 0xdcd8d0, rc: 0xece8e0 });
  // walls that hold the ground up beside a road cut into a slope, and line the way down to an underpass
  const soft = new Set<number>([C.GRASS, C.WOODS, C.LAWN, C.RESORT, C.PLOT, C.RETAIN, C.PATH]);
  for (const r of roads) if (!r.old && r.rank >= 1 && r.p !== varyant && !r.wide) walk(r.p, 2.5, 1.2, (x, y, dx, dy, at) => {
    if (raised(r.w.id, at) || mevlana(x, y) || belediye(x, y) || oteller(x, y) || olbia(x, y) || beachpark(x, y) || bogacay(x, y) || aktur(x, y) || migros(x, y) || high?.beside(x, y)) return;
    const base = heightAt(x, y), down = r.depth(at) > 0.8;
    for (const side of [-1, 1]) {
      const o = side * (r.width / 2 + r.walk + (down ? 1.5 : 0.7)), far = o + side * 3, fx = x - dy * far, fy = y + dx * far, level = (k: number) => heightAt(x - dy * (o + side * k), y + dx * (o + side * k)), outer = down ? base + r.depth(at) : level(3), px = x - dy * o, py = y + dx * o;
      if (down ? Math.max(level(3), level(5)) - base > 0.7 && ![4, 6, 8, 10, 12, 14, 16, 18].some(k => level(k) < base + 0.8) : outer - base > 1.3 && soft.has(classAt(fx, fy))) box(px, py, [dx, dy], 2.8, down ? 1.5 : 0.6, base - 1, outer + (down ? 0.9 : 0.2), { wc: 0xe3dfd6, rc: 0xf4f1ea });
      else if (!down && base - outer > 1.1 && soft.has(classAt(fx, fy))) box(px, py, [dx, dy], 2.8, 0.6, outer - 1.5, base + 0.8, { wc: 0xeeebe3, rc: 0xf8f6f0 });
    }
  });
  for (const s of spans) for (const side of [-1, 1]) {
    const beside = (x: number, y: number, dx: number, dy: number, o: number): P => [x - dy * side * (s.half + o), y + dx * side * (s.half + o)];
    walk(s.p, 5, 2.5, (x, y, dx, dy, at) => {   // the girder with its parapet, and the dark under it
      if (decked(...beside(x, y, dx, dy, 1)) && decked(...beside(x, y, dx, dy, 2))) return;   // it touches the deck beside it
      const h = s.high(at), out = beside(x, y, dx, dy, 3.8), low = heightAt(...out), dark = classAt(...out) === C.POND ? 0x24505a : 0x3c4247;
      if (slim.has(s)) box(...beside(x, y, dx, dy, -0.1), [dx, dy], 5.05, 0.4, h - 1.4, h + 0.85, { wc: 0xb9b4a8, rc: 0xd9d5ca });
      else box(...beside(x, y, dx, dy, 0.8), [dx, dy], 5.1, 1.4, h - 1.5, h + 0.9, { wc: 0xd9d5cb, rc: 0xf0ece2 });
      if (h - low > 2.6) box(...beside(x, y, dx, dy, 1.2), [dx, dy], 5.1, 0.6, low - 0.3, h - 1.4, { wc: dark, rc: dark });
    });
    // piers stand between the carriageways below, never on one: in the middle of a narrow strip, every 20 m on open ground or water
    const feet: { x: number; y: number; dx: number; dy: number; at: number }[][] = [[]];
    walk(s.p, 0.5, 0, (x, y, dx, dy, at) => {
      if ([1, 2.5, 4].some(o => { const c = classAt(...beside(x, y, dx, dy, o)); return c === C.ASPHALT || c === C.LINE; }) || decked(...beside(x, y, dx, dy, 1.5))) { if (feet.at(-1)!.length) feet.push([]); } else feet.at(-1)!.push({ x, y, dx, dy, at });
    });
    const long = lengthOf(s.p);
    for (const strip of feet) if (strip.length > 4) {
      const n = Math.max(1, Math.round(strip.length / 40)), wide = Math.min(1.8, strip.length / 2 - 0.6);
      for (let k = 0; k < n; k++) {
        const f = strip[strip[0].at < 1 && k === 0 ? 2 : strip.at(-1)!.at > long - 1 && k === n - 1 ? strip.length - 3 : Math.floor(((k + 0.5) / n) * strip.length)], h = s.high(f.at), low = heightAt(...beside(f.x, f.y, f.dx, f.dy, 3.8));
        if (h - low > 2.6) box(...beside(f.x, f.y, f.dx, f.dy, 1.5), [f.dx, f.dy], wide, 1, low - 0.3, h - 1.4, { wc: 0xc4beb2, rc: 0xc4beb2 });
      }
    }
  }
  // guard rails on the banks that lead up to the viaducts
  for (const r of roads) if (lifted.has(r.w.id) && !BRIDGES.has(r.w.id)) walk(r.p, 3, 1.5, (x, y, dx, dy) => {
    for (const side of [-1, 1]) {
      const o = side * (r.width / 2 + r.walk + 0.5), px = x - dy * o, py = y + dx * o, h = heightAt(px, py);
      if (!used.has(classAt(px - dy * side * 1.2, py + dx * side * 1.2)) && h - heightAt(px - dy * side * 5, py + dx * side * 5) > 0.7) box(px, py, [dx, dy], 3.05, 0.3, h + 0.3, h + 0.95, { wc: 0xb9bec1, rc: 0xe3e6e6 });
    }
  });
  const special = new Set([BLOCK, ...GONE, ...REPLACED_266, ...REPLACED_MEVLANA, ...REPLACED_BELEDIYE, ...REPLACED_OTELLER, ...REPLACED_OLBIA, ...REPLACED_BEACHPARK, ...REPLACED_AKTUR, ...REPLACED_MIGROS, ...REPLACED_LARA, ...REPLACED_NOXART, ...REPLACED_OTOGAR, ...REPLACED_ERASTA, ...REPLACED_DUDEN, ...REPLACED_KULTUR, ...REPLACED_AKVARYUM, ...REPLACED_YEDI, ...REPLACED_HASTANE, REPLACED_NAZIM, ...REPLACED_BULVAR, ...REPLACED_GULLUK, ...REPLACED_ISIKLAR, ...REPLACED_INLAND, ...REPLACED_CAMPUS, ...REPLACED_AIRPORT, ...kaleiciLandmarks({ add, box, heightAt, outline, paint }), ...REPLACED_WEST, ...landmarks({ add, box, heightAt }), ...westLandmarks({ add, box, heightAt, outline, paint }), ...centreLandmarks({ add, box, heightAt, outline, paint }), ...eastLandmarks({ add, box, heightAt, outline, paint }), ...kunduLandmarks({ add, box, heightAt, paint, outline: id => (ways.has(id) ? outline(id) : []) })]);
  const tanks = tagged.filter(w => closed(w) && /^(storage_tank|silo)$/.test(w.tags!.man_made ?? "")).map((w): [number, number, number] => [...centroid(ring(w)), Math.sqrt(area(ring(w)) / Math.PI)]);
  const tankAt = (x: number, y: number) => tanks.some(t => Math.hypot(t[0] - x, t[1] - y) < t[2] + 3);
  const outlines: { p: P[]; t: Record<string, string>; id: number }[] = [];
  for (const w of tagged) if (w.tags!.building && w.tags!.building !== "ruins" && !(w.tags!.building === "greenhouse" && inPlain(...centroid(ring(w)))) && !inKadriye(...centroid(ring(w))) && !/^(storage_tank|silo|gasometer)$/.test(w.tags!.man_made ?? "") && w.tags!.building !== "no" && !(parseInt(w.tags!.layer ?? "0") < 0) && w.tags!.location !== "underground" && closed(w) && !special.has(w.id) && !cleared(...centroid(ring(w))) && !clearedInland(...centroid(ring(w))) && !clearedCampus(...centroid(ring(w))) && !clearedCity(...centroid(ring(w))) && !avenueClears(avenue, ...centroid(ring(w))) && !dumlupinarClears(dum, ...centroid(ring(w))) && !otogarClears(...centroid(ring(w))) && !bulvarClears(...centroid(ring(w))) && !gullukClears(...centroid(ring(w))) && !isiklarClears(...centroid(ring(w))) && !decked(...centroid(ring(w))) && shore.zone(...centroid(ring(w))) < 2 && Math.hypot(centroid(ring(w))[0] + 2767, centroid(ring(w))[1] + 1930) > 42) outlines.push({ p: ring(w), t: believable(w.id, ...centroid(ring(w)), w.tags!), id: w.id });   // nothing else stands inside the open-air theatre
  const mistaken = [...cemeteries, ...tagged.filter(w => closed(w) && w.tags!.man_made === "wastewater_plant").map(ring)];   // tombs and basins, traced as roofs
  const trace = (id: number, p: P[]) => {
    const [x, y] = centroid(p), c = classAt(x, y); if (inPlain(x, y) || inKadriye(x, y)) return;
    if (inView([[x, y]], -5) && c !== C.SEA && c !== C.ASPHALT && c !== C.COBBLE && c !== C.QUAY && area(p) > 18 && !special.has(id) && !clearedKepez(id, x, y) && p.filter(q => { const k = classAt(...q); return k === C.RIVER || k === C.GRAVEL || (id >= TRACED && k === C.POND); }).length <= (id >= TRACED ? 0 : p.length / 3) && !(x < -3500 && mistaken.some(q => inside(q, x, y))) && !cleared(x, y) && !clearedInland(x, y) && !clearedCampus(x, y) && !clearedCity(x, y) && !avenueClears(avenue, x, y) && !dumlupinarClears(dum, x, y) && !otogarClears(x, y) && !bulvarClears(x, y) && !gullukClears(x, y) && !isiklarClears(x, y) && !kulturpark(x, y) && !akvaryum(x, y) && !yedimehmet(x, y) && !hastane(x, y) && !nazimHikmet(x, y) && !resort(x, y) && !decked(x, y) && shore.zone(x, y) < 2 && !tankAt(x, y)) outlines.push({ p, t: { building: (area(p) > 650 && x > 3300 && x < 7100 && y > -100 && y < 1330) || (area(p) > 380 && (farmed(x, y) || kepezFarms(x, y))) ? "greenhouse" : "yes" }, id });   // whatever is that big in Kırcami is glass
  };
  for (const [i, g] of (JSON.parse(await readFile("data/raw/extra-buildings.json", "utf8")) as { type: string; coordinates: number[][][] }[]).entries()) {
    if (g.type !== "Polygon") continue;
    const p = g.coordinates[0].slice(0, -1).map(c => project(c[0], c[1]));
    trace(900000 + i, area(p) < 0 ? p.reverse() : p);
  }
  for (const b of traced) trace(b.id, b.p);
  outlines.push(...tracedMevlana().filter(o => inView([o.p[0]], -5)), ...laraHouses(lara).filter(o => inView([o.p[0]], -5)), ...noxartHouses().filter(o => inView([o.p[0]], -5)), ...dudenHouses().filter(o => inView([o.p[0]], -5)), ...gullukHouses().filter(o => inView([o.p[0]], -5)), ...isiklarHouses().filter(o => inView([o.p[0]], -5)), ...houses266.filter(o => inView([o.p[0]], -5)), ...[...plainHouses, ...kadriyeHouses].filter(o => inView([centroid(o.p)], -5)));
  for (const [i, p] of moreHalls(roads, outlines.map(o => o.p), (x, y) => classAt(x, y) === C.PLOT && inView([[x, y]])).entries()) outlines.push({ p, t: { building: "yes" }, id: 990000 + i });
  for (const w of tagged) if (w.id === YAMANSAZ) for (const o of outlines) if (inside(line(w), ...centroid(o.p))) paint(offset(o.p, 11), C.PLOT, c => c === C.REEDS || c === C.WOODS || c === C.FIELD);
  // round the university and in Kepez: footprints traced a few metres off stand on the street; they step back from it, and one that can't is left out
  {
    const lane = new Map<string, P[]>(), at = (x: number, y: number) => `${Math.floor(x / 16)},${Math.floor(y / 16)}`;
    for (const r of roads) if (r.rank > 0 || onCampus(...r.p[0])) walk(r.p, 2, 0, (x, y, dx, dy) => { for (const o of [-1, 0, 1]) { const q: P = [x - dy * o * (r.width / 2 - 0.6), y + dx * o * (r.width / 2 - 0.6)], k = at(...q); if (lane.has(k)) lane.get(k)!.push(q); else lane.set(k, [q]); } });
    const under = (p: P[]) => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]), out: P[] = []; for (let i = Math.floor(Math.min(...xs) / 16); i <= Math.max(...xs) / 16; i++) for (let j = Math.floor(Math.min(...ys) / 16); j <= Math.max(...ys) / 16; j++) for (const q of lane.get(`${i},${j}`) ?? []) if (inside(p, ...q)) out.push(q); return out; };
    for (let k = outlines.length - 1; k >= 0; k--) {
      const o = outlines[k], c = centroid(o.p);
      let on = inside(CAMPUS, ...c) || inKepez(...c) ? under(o.p) : [];
      for (let t = 0; t < 9 && on.length; t++) {
        const m = centroid(o.p), mx = on.reduce((s, q) => s + q[0], 0) / on.length, my = on.reduce((s, q) => s + q[1], 0) / on.length, l = Math.hypot(m[0] - mx, m[1] - my) || 1;
        o.p = o.p.map(([x, y]) => [x + (m[0] - mx) / l, y + (m[1] - my) / l]); on = under(o.p);
      }
      if (on.length && o.id >= 900000) outlines.splice(k, 1);
    }
  }
  // what a building stands in says how tall it can be: a park's cafés and kiosks are low, a school has a few floors
  const schools = tagged.filter(w => closed(w) && w.tags!.amenity === "school").map(ring);
  // a footprint that lies mostly on a carriageway is something above or below it
  const onRoad = (p: P[]) => {
    let on = 0, all = 0;
    fillPoly({ x0: GX, y0: GY, res: 0.5, w: SPAN_X / 2, h: SPAN_Y / 2 }, p, (iy, a, b) => { for (let ix = a; ix <= b; ix++) { const c = classAt(GX + (ix + 0.5) * 2, GY + (iy + 0.5) * 2); all++; if (c === C.ASPHALT || c === C.LINE) on++; } });
    return on > all * 0.4;
  };
  const reached = new Set<string>();   // 20 m squares near a street or a drive
  for (const r of roads) walk(r.p, 10, 0, (x, y) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) reached.add(`${Math.floor(x / 20) + i},${Math.floor(y / 20) + j}`); });
  const homes = outlines.map(o => { const c = centroid(o.p), g = classAt(c[0], c[1]); return { ...o, c, a: area(o.p), known: KNOWN[o.id] ?? KNOWN_MEVLANA[o.id] ?? KNOWN_EAST[o.id] ?? knownBulvar(o.id) ?? knownGulluk(o.id) ?? knownIsiklar(o.id) ?? knownLara(o.id) ?? knownNoxart(o.id) ?? knownDuden(o.id) ?? knownKultur(o.id) ?? knownHastane(o.id) ?? knownNazim(o.id) ?? KNOWN_KUNDU[o.id] ?? KNOWN_PLAIN[o.id] ?? KNOWN_KADRIYE[o.id] ?? KNOWN_WEST[o.id] ?? KNOWN_INLAND[o.id] ?? KNOWN_CITY[o.id] ?? KNOWN_266[o.id] ?? knownKepez(o.id, c, area(o.p), o.t["building:levels"]) ?? knownCampus(o.id, c, area(o.p), o.t.building) ?? knownAirport(o.id, c, area(o.p), o.t.building) ?? (area(o.p) > 200 && area(o.p) < 900 && inside(MIMOZA, ...c) ? TOWERS : undefined), park: !reached.has(`${Math.floor(c[0] / 20)},${Math.floor(c[1] / 20)}`) || g === C.GRASS || g === C.LAWN || g === C.RESORT || g === C.WOODS || g === C.PAVE || g === C.PATH || g === C.SHINGLE || g === C.WOOD || (c[0] > 9000 && (g === C.SAND || g === C.WATER || g === C.RIM || resorts.some(w => inside(ring(w), ...c)))), school: schools.some(p => inside(p, c[0], c[1])) }; }).filter(o => o.a > 9 && o.p.length > 2 && !(o.a > 60 && onRoad(o.p)));
  /** Is there a house within a stone's throw? */
  const lived = (x: number, y: number) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (cells.has(`${Math.floor(x / 60) + i},${Math.floor(y / 60) + j}`)) return true; return false; };
  const cells = new Map<string, typeof homes>();
  for (const h of homes) { const k = `${Math.floor(h.c[0] / 60)},${Math.floor(h.c[1] / 60)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k)!.push(h); }
  /** The storeys of buildings of about the same size round here, where OpenStreetMap knows them. */
  const surveyed = homes.filter(h => h.a > 45 && parseInt(h.t["building:levels"] ?? "") > 0);
  const alike = (x: number, y: number, a: number) => surveyed.filter(h => Math.hypot(h.c[0] - x, h.c[1] - y) < 170 && h.a > a * 0.55 && h.a < a * 1.8).map(h => parseInt(h.t["building:levels"])).sort((p, q) => p - q);
  const typical = (x: number, y: number) => {   // median footprint around: small ones mean an old low-rise quarter
    const l: number[] = [], cx = Math.floor(x / 60), cy = Math.floor(y / 60);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const h of cells.get(`${cx + i},${cy + j}`) ?? []) l.push(h.a);
    return l.sort((a, b) => a - b)[l.length >> 1];
  };
  const busy = (p: P[]) => p.some(([x, y], i) => { const q = p[(i + 1) % p.length], l = Math.hypot(q[0] - x, q[1] - y) || 1, mx = (x + q[0]) / 2 + ((q[1] - y) / l) * 5, my = (y + q[1]) / 2 - ((q[0] - x) / l) * 5; const c = classAt(mx, my); return c === C.SIDEWALK || c === C.ASPHALT || c === C.PAVE || c === C.BALLAST || c === C.GRANITE; });
  const longest = (p: P[]): P => { let best: P = [1, 0], m = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > m) { m = l; best = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } }); return best; };

  const OLD_WALLS = [0xf6efe0, 0xf3e6cd, 0xfaf6ec, 0xeed9b0, 0xe9c48e, 0xf0d2bd, 0xdfe6e4, 0xf8f1e4, 0xe8b98a, 0xf4ead6, 0xf7f3ea, 0xd98a52, 0xb9564a, 0xa9c2c9, 0xe3c465, 0xb9c4a0];
  const FLAT_WALLS = [0xefe8d9, 0xf4efe6, 0xe6d6bd, 0xead1b0, 0xe2d8cf, 0xf0ddc4, 0xd9cfc6, 0xe9c9a4, 0xdfe2e0, 0xf3e7d2, 0xd7b48f, 0xe5bfa2, 0xf8f6f1, 0xc9b9a6, 0xe8d3a6, 0xcfd8d6, 0xd9a583, 0xb79a80, 0xf1e2cf, 0xd3c6d0];
  const FLAT_ROOFS = [0xd9d3ca, 0xc9c1b8, 0xe3ddd2, 0xb7ada4, 0xc4b9b2, 0xcdbfb0, 0xd2cabf, 0xa69b96, 0xada39d, 0xe9e4da, 0xd6ccc0, 0xb8aa9c, 0xe2d8cf, 0xf3efe6, 0xefe8d9, 0xc98f74, 0xcfd6d8];
  const METALS = [0xe6ecee, 0xb9c6cc, 0xcfd1d2, 0x9fb6c4, 0xf4f4f0, 0x8d979c, 0xe9dfcc];
  const TILES = [0xd8653f, 0xdc7248, 0xde8056, 0xc95a3c, 0xcf7258, 0xbd5c44, 0xa9503e, 0xde9064, 0xc67050, 0xe27a48, 0xa35a48, 0xb8694e];
  const PAVILIONS = [0x8a6248, 0xb98d5a, 0xf0ece2, 0x9a8a7c, 0xc67050, 0xc49a62, 0xe3d8c4, 0x7a5a48];   // shingle, thatch and canvas in the hotels' gardens
  const COVER: Record<Covering, { roof: number; rc: number[] }> = { flat: { roof: Roof.FLAT, rc: [0xd9cfc0, 0xe3dacb, 0xcdbfae, 0xc9bca9] }, white: { roof: Roof.FLAT, rc: [0xf4f1ea, 0xfaf8f3] }, grey: { roof: Roof.METAL, rc: [0x9fa6a8, 0x8a9296, 0xb4b9b8] }, maroon: { roof: Roof.METAL, rc: [0x8e4a46, 0x7f423f] }, awning: { roof: Roof.METAL, rc: [0xd9483c, 0xe05a4c] } };
  const SOUTH: P = [0.5, -0.866];

  // ---- parcels: open ground goes to the nearest building, walled off from its neighbours ----------------
  const yards: Frame = { x0: GX, y0: GY, res: 3, w: SPAN_X * 3, h: SPAN_Y * 3 }, owner = new Uint16Array(yards.w * yards.h).fill(65535);   // 65535: nobody's
  {
    const far = new Uint16Array(owner.length).fill(60000);   // tenths of a cell
    homes.forEach((h, k) => fillPoly(yards, h.p, (iy, a, b) => { for (let i = iy * yards.w + a; i <= iy * yards.w + b; i++) { owner[i] = k; far[i] = 0; } }));
    spread(owner, far, yards.w);
    const REACH = 170 * yards.res, street = new Uint8Array(256), ids = Int32Array.from(homes, h => h.id % 1000003);
    for (const c of [C.COBBLE, C.SIDEWALK, C.ASPHALT, C.PATH, C.PAVE, C.GRANITE, C.STRIPES, C.ANDESITE]) street[c] = 1;
    const kinds = Uint8Array.from(homes, h => {
      if (h.t.building === "greenhouse") return C.CROPS;
      if (inGreens(...h.c)) return C.FIELD;
      if (workshops(...h.c)) return C.CONCRETE;
      const v = hash(h.id % 1000003, 70), old = inKaleici(...h.c);
      if (rural(...h.c) || inPlain(...h.c)) return alpine(...h.c, heightAt(...h.c)) ? C.SCREE : v < 0.12 ? C.CONCRETE : v < 0.22 ? C.FLAGS : v < 0.45 ? C.GROVE : C.GARDEN;
      return old ? (v < 0.36 ? C.FLAGS : v < 0.52 ? C.CONCRETE : v < 0.6 ? C.TERRACE : C.GARDEN) : v < 0.55 ? C.CONCRETE : v < 0.7 ? C.FLAGS : v < 0.75 ? C.TERRACE : C.GARDEN;
    });
    parcels(cls, { owner, far, w: yards.w, reach: REACH, nobody: 65535, ids, kinds, street, court: C.COURT, plot: C.PLOT, field: C.FIELD, fence: C.FENCE });
    // open ground takes the colour of what satellites saw growing there; east of the falls it is mostly dunes, and in the far west red earth and scrub
    const rules = [C.GRASS, C.DUNE, C.GROVE].map(bare => {
      const r = new Uint8Array(65536), set = (from: number, codes: number[], to: number) => { for (const k of codes) r[from * 256 + k] = to; }, open = [Cover.SHRUBS, Cover.GRASS, Cover.BARE];
      set(C.FIELD, [Cover.TREES], C.WOODS); set(C.FIELD, [Cover.CROPS], C.CROPS); set(C.WOODS, open, bare);
      if (bare !== C.GRASS) { set(C.FIELD, open, bare); set(C.GRASS, open, bare); set(C.WOODS, [Cover.BUILT], bare); set(C.GRASS, [Cover.BUILT], bare); }
      set(C.AIRFIELD, [Cover.TREES], C.WOODS);
      if (bare === C.GROVE) for (const c of [C.FIELD, C.GRASS, C.WOODS]) set(c, [Cover.SHRUBS], C.MAQUIS);
      return r;
    });
    coverGround(cls, cover.code, (x, y) => rules[x > 8300 ? (y > inland(x) ? 2 : 1) : x < -3600 || dryKepez(x, y) ? 2 : 0]);
    country(cls, ter, cover.code); wasteland(cls); laraSoil(cls, lara, coastAt); dumlupinarSoil(cls, dum, paint, coastAt); noxartGround(paint); dudenSoil(cls, coastAt); kulturSoil(cls, paint, coastAt); akvaryumSoil(cls, paint, coastAt); yediSoil(cls, paint, coastAt); hastaneSoil(cls, coastAt); nazimHikmetSoil(cls, coastAt); plainSoil(cls); kadriyeSoil(cls); kadriyeGolf(paint, tagged.filter(w => closed(w) && !!w.tags!.golf).map(w => ({ kind: w.tags!.golf!, p: ring(w) }))); kundu.soil(cls); expo.soil(cls); tekelioglu.soil(cls); for (const id of CYCLEWAYS) for (const q of thick(line(ways.get(id)!), 2.4)) paint(q, C.CYCLE, o => o !== C.ASPHALT && o !== C.LINE && o !== C.POND);
    // some gardens have a pool
    homes.forEach((h, k) => {
      const s = h.id % 1000003;
      if (h.a < 110 || h.known || hash(s, 72) > (rural(...h.c) ? 0.07 : 0.22) || alpine(...h.c, heightAt(...h.c))) return;
      const u = longest(h.p), v: P = [-u[1], u[0]];
      for (let t = 0; t < 26; t++) {
        const a = hash(s, t, 73) * 6.283, q = Math.sqrt(h.a) * 0.5 + 3 + hash(s, t, 74) * 7, cx = h.c[0] + Math.cos(a) * q, cy = h.c[1] + Math.sin(a) * q;
        const rect = (l: number, w: number): P[] => [[-l, -w], [l, -w], [l, w], [-l, w]].map(([m, n]) => [cx + u[0] * m + v[0] * n, cy + u[1] * m + v[1] * n]);
        if (![...rect(4, 2.6), ...rect(2, 2.6), ...rect(4, 1)].every(([x, y]) => { const c = classAt(x, y), o = owner[Math.floor((y - GY) * 3) * yards.w + Math.floor((x - GX) * 3)]; return c >= C.FLAGS && c <= C.GARDEN && o === k; })) continue;
        paint(rect(3.7, 2.3), C.RIM); paint(rect(3, 1.6), C.WATER);
        break;
      }
    });
  }

  const hallLamps: P[] = [];   // put up last: light falls on whatever stands there already
  for (const h of homes) {
    const [x, y] = h.c, s = h.id % 1000003, r = hash(s, 1), t = h.t, old = inKaleici(x, y);
    const hs = h.p.map(q => heightAt(q[0], q[1])), low = Math.min(...hs), high = Math.max(...hs), base = high - low > 9 ? low + 1 : (low + high) / 2;   // on a cliff: at its foot
    const med = typical(x, y), villa = VILLAS.some(p => inside(p, x, y)), quiet = villa || (!old && med < 125);
    const cover = COVERS.get(h.id);
    const like = t["building:levels"] || h.known || h.park || old ? [] : alike(x, y, h.a);
    let floors = parseInt(t["building:levels"] ?? "");
    if (!Number.isFinite(floors)) {
      if (t.height) floors = Math.max(1, Math.round(parseFloat(t.height) / 3));
      else if (old) floors = h.a < 45 ? 1 : r < 0.72 ? 2 : r < 0.93 ? 3 : 1;
      else if (quiet) floors = h.a < 55 ? 1 : h.a < 190 ? (r < 0.7 ? 2 : 3) : 4;
      else if (h.a < 45) floors = 1;
      else if (h.a > 1500) floors = 3 + Math.floor(r * 2);
      else floors = Math.round(4.2 + noise(x / 110, y / 110, 9) * 3.6 + r * 1.4) - (h.a < 110 ? 2 : 0);
    }
    if (h.known) floors = h.known.floors;
    else if (villa && !t["building:levels"]) floors = h.a < 60 ? 1 : r < 0.55 ? 2 : 3;
    else if (!t["building:levels"] && !t.height && !h.park && !h.school && !old && h.a > 60 && like.length > 2) floors = like[Math.floor(hash(s, 380) * like.length)];   // as its neighbours
    else if (x > 720 && !t["building:levels"] && !h.park && !h.school && !quiet) floors = h.a < 45 ? 1 : h.a < 110 ? 1 + Math.floor(r * 2) : h.a < 230 ? (r < 0.75 ? 3 : 4) : h.a < 340 ? (r < 0.75 ? 4 + Math.floor(r * 2) : 8 + Math.floor((r - 0.75) * 12)) : h.a < 900 ? (r < 0.55 ? 4 + Math.floor(r * 5) : 8 + Math.floor((r - 0.55) * 8)) : 2 + Math.floor(r * 3);   // Lara: streets of four and five floors, towers in gardens
    else if (!t["building:levels"] && h.park && !old) floors = h.a < 700 ? 1 : 2;
    else if (h.school && !t["building:levels"]) floors = h.a < 250 ? 1 : 3 + Math.floor(r * 2);
    if (h.a > 1500 && !h.known && homes.filter(o => o !== h && o.a < h.a && inside(h.p, o.c[0], o.c[1])).length > 1) floors = 1;   // a block's outline drawn round its own buildings
    if (y < -2700 && !t["building:levels"] && !h.known && like.length < 3 && !h.park && !h.school) floors = h.a < 45 ? 1 : h.a < 110 ? 2 : h.a < 450 ? 4 + Math.floor(r * 2) : r < 0.6 ? 5 : 8;   // Konyaaltı's blocks
    const wild = rural(x, y), told = newTown(x, y, h.a, r, storeys(h.id, x, y));
    if (!t["building:levels"] && !h.known) { if (inPlain(x, y)) floors = h.a < 70 || r < 0.35 ? 1 : h.a < 260 || r < 0.8 ? 2 : 3; else if (told) floors = told; else if (wild) floors = h.a < 60 || r < 0.55 ? 1 : 2; }
    // unmapped blocks on Kapalı Yol's near side stay low, or they would hide the street from this camera
    if (!t["building:levels"] && bazaar.some((q, i) => { const n = bazaar[i + 1]; return n && x < q[0] + 6 && x > n[0] - 6 && y < Math.max(q[1], n[1]) && y > Math.min(q[1], n[1]) - 34; })) floors = Math.min(floors, 2);
    if (old && !h.known) floors = Math.min(floors, 3);   // nothing inside the walls is taller
    if (coastAt(x, y) < 25 && harbour(x, y) > 0.4) floors = Math.min(floors, 2);
    const seafront = beachy(x, y) === 1 && !h.known && coastAt(x, y) < (x > 0 ? 75 : y > -2700 ? 190 : 80);   // beach clubs and cafés: one white storey
    if (seafront) floors = 1; else if (h.known) floors = h.known.floors; else if (x < 0 && y > -2700 && beachy(x, y) === 1 && coastAt(x, y) < 330) floors = Math.min(floors, 2);
    if ((t.building === "greenhouse" && classAt(x, y) !== C.YARD) || (wild && ((h.id >= 900000 && h.id < 1000000) || h.id >= TRACED) && h.a > 420 && base < 260 && r < 0.8)) {   // Kırcami's long glasshouses
      add({ k: "prism", pts: h.p, b: low - 0.5, t: base + 3.2, wall: Wall.PLAIN, roof: Roof.GLASSHOUSE, wc: r < 0.7 ? 0xbccdd0 : 0xe3e6e0, rc: r < 0.7 ? 0xc6d4d6 : 0xe9ebe6, seed: s, slope: 0, floor: 3.2, shop: false });
      continue;
    }
    const yard = classAt(x, y) === C.YARD;
    if (yard && !h.known && h.a > 60 && (4 * Math.PI * h.a) / lengthOf([...h.p, h.p[0]]) ** 2 > 0.86) { tanks.push([x, y, Math.sqrt(h.a / Math.PI)]); continue; }   // a round roof in the tank farms
    if (yard && !h.known) floors = 1;
    if (!h.known && t.building === "industrial" || (!h.known && !t["building:levels"] && h.a > 900 && y < -7700 && x < -5700 && !h.school) || (yard && (h.a > 220 || r < 0.6)) || (!h.known && h.a > 130 && workshops(x, y)) || (!h.known && h.a > 320 && !t["building:levels"] && !h.school && t.building === "yes" && ((told ?? 1) < 3 || (h.a > 700 && told! < 8)) && plain(x, y)) || (!h.known && !t["building:levels"] && !h.school && t.building === "yes" && !t.name && kepezHall(x, y, h.a, told))) {   // the free zone's boat halls: one tall storey under metal, in bays
      if (h.a < 25) continue;
      const u = longest(h.p), at = h.p.map(q => q[0] * u[0] + q[1] * u[1]), from = Math.min(...at), long = Math.max(...at) - from, n = h.a < 900 ? 1 : Math.max(1, Math.round(long / 26)), tall = h.a < 400 ? 5 : 8 + r * 4;
      h.p.forEach((a, i) => {
        const b = h.p[(i + 1) % h.p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        if (l > 12 && h.a > 400) for (let t = 9; t < l; t += 24) { const px = a[0] + d[0] * t + d[1] * 1.6, py = a[1] + d[1] * t - d[0] * 1.6; if (classAt(px, py) === C.YARD) hallLamps.push([px, py]); }
      });
      for (let k = 0; k < n; k++) {
        const p = slice(h.p, u, from + (long * k) / n - 0.01, from + (long * (k + 1)) / n + 0.01), v = hash(s, k, 390);
        if (p.length < 3 || area(p) < 8) continue;
        add({ k: "prism", pts: p, b: low - 1, t: base + tall + (v - 0.5) * 0.8, wall: Wall.PLAIN, roof: Roof.METAL, wc: pick([0xe3e6e6, 0xd6dcdf, 0xe9e4da, 0xb9c6cc], r), rc: pick([0xf4f4f0, 0xe6ecee, 0xeeebe3, 0xdfe3e4, 0xcfd6d8], v), seed: s + k, slope: 0, floor: 4, shop: false });
        if (v > 0.35 && area(p) > 300) { const [cx, cy] = centroid(p); for (const e of [-1, 0, 1]) box(cx + u[0] * e * 6, cy + u[1] * e * 6, [-u[1], u[0]], Math.min(26, Math.sqrt(area(p)) * 0.5), 1.3, base + tall + 0.2, base + tall + 0.9, { wc: 0xb9c6cc, rc: 0xbfd3dc }); }
      }
      continue;
    }
    if (t.building === "mosque" || (!old && t.amenity === "place_of_worship" && t.religion === "muslim" && !/Cemevi/.test(t.name ?? ""))) { mosque(h.p, base, low, s); continue; }
    if (t.barrier || t.building === "roof" || cover === "awning") floors = 1;
    const tiled = h.known ? h.known.roof === Roof.HIP : cover ? false : villa || (h.a < 900 && inside(TILED, x, y)) || (wild && h.a < 420 && r < 0.56) || t["roof:shape"] !== "flat" && (h.school ? r < 0.6 : h.park && !old ? r < 0.7 && h.a < 1200 : old ? h.a < 1300 : quiet ? r < 0.62 && h.a < 420 : h.a < (y < -4300 ? 520 : 330) && r < (x > 720 ? 0.34 : y < -4300 && y > -8000 ? 0.36 : 0.13));
    const floor = h.known?.floor ?? (old ? 2.9 : 3.05), top = base + floors * floor + 0.4;
    const glass = !old && !h.known && !h.school && h.a > 1100 && r < 0.3;
    const roof = h.known?.roof ?? (tiled ? Roof.HIP : cover ? COVER[cover].roof : !old && !quiet && h.a > 260 && h.a < 2600 && r > 0.86 ? Roof.METAL : Roof.FLAT);
    const house: Prism = { k: "prism", pts: h.p, b: low - 1, t: top, wall: old || (quiet && tiled) ? Wall.OLD : glass ? Wall.GLASS : Wall.FLATS, roof,
      wc: seafront ? 0xf8f6f1 : pick(old ? OLD_WALLS : FLAT_WALLS, hash(s, 2)), rc: tiled ? pick(h.park && x > 9000 ? PAVILIONS : TILES, hash(s, 3)) : cover ? pick(COVER[cover].rc, hash(s, 3)) : roof === Roof.METAL ? pick(METALS, hash(s, 9)) : pick(h.a > 800 ? FLAT_ROOFS.slice(0, 12) : FLAT_ROOFS, hash(s, 3)),
      seed: s, slope: h.known?.slope ?? 0.36, floor, shop: seafront || (!old && floors > 1 && busy(h.p)) };
    if (h.known) { house.wall = h.known.wall; house.wc = h.known.wc; house.rc = h.known.rc; if (h.known.accent !== undefined) { house.accent = h.known.accent; house.shop = true; } }
    // a big house is really a few built side by side: its own height, roof and age for each
    const u = longest(h.p), at = h.p.map(q => q[0] * u[0] + q[1] * u[1]), from = Math.min(...at), long = Math.max(...at) - from;
    const cuts = h.known || cover && h.a < 700 ? 1 : tiled ? Math.min(5, Math.round(long / (old ? 8.5 : 10))) : !glass && h.a > 420 && h.a < 2600 && roof === Roof.FLAT ? Math.min(4, Math.round(long / 19)) : 1;
    if (cuts > 1) {
      let edge = from;
      for (let k = 0; k < cuts; k++) {
        const next = k === cuts - 1 ? from + long + 1 : from + (long * (k + 1 + (hash(s, k, 80) - 0.5) * 0.45)) / cuts, p = slice(h.p, u, edge - 0.01, next), v = hash(s, k, 81);
        edge = next;
        if (p.length < 3 || area(p) < 7) continue;
        const flat = tiled && v < (old ? 0.05 : 0.16) && k !== 1, step = tiled ? (v > 0.72 && floors > 1 ? -floor : (v - 0.4) * 1.1) : v > 0.7 && floors > 2 ? floor : v < 0.2 && floors > 3 ? -floor : 0;
        add({ ...house, pts: p, t: top + (flat ? -0.7 : step), roof: flat ? Roof.FLAT : tiled && v > 0.9 && !old ? Roof.METAL : roof, seed: s + k * 131,
          wc: v > 0.45 ? house.wc : pick(old ? OLD_WALLS : FLAT_WALLS, hash(s, k, 82)), rc: flat ? pick(FLAT_ROOFS, hash(s, k, 83)) : tiled && v > 0.9 && !old ? pick(METALS, v * 7 % 1) : tiled ? (h.park && x > 9000 || hash(s, k, 84) < 0.5 ? house.rc : pick(TILES, hash(s, k, 83))) : cover ? house.rc : pick(FLAT_ROOFS, hash(s, k, 83)) });
      }
      if (tiled) continue;
    } else add(house);
    // relief on the walls that face the viewer: bay windows on old houses, stacks of balconies on flats
    if (roof !== Roof.METAL && !glass) h.p.forEach((q, e) => {
      const w = h.p[(e + 1) % h.p.length], l = Math.hypot(w[0] - q[0], w[1] - q[1]), d: P = [(w[0] - q[0]) / l, (w[1] - q[1]) / l], out: P = [d[1], -d[0]], v = hash(s, e, 100);
      if (d[0] < 0.25 || l < 5.5) return;
      const free = (cx: number, cy: number, half: number) => [-half, 0, half].every(k => { const px = cx + d[0] * k + out[0] * 1.6, py = cy + d[1] * k + out[1] * 1.6; return !homes[owner[Math.floor((py - GY) * 3) * yards.w + Math.floor((px - GX) * 3)] ?? -1] || !built(px, py); });
      if (house.wall === Wall.OLD) {
        if (floors < 2 || v > 0.62 || cuts > 1 && l > 14) return;
        const c = 0.3 + hash(s, e, 101) * 0.4, cx = q[0] + d[0] * l * c + out[0] * 0.45, cy = q[1] + d[1] * l * c + out[1] * 0.45;
        if (free(cx, cy, 1.7)) box(cx, cy, d, 3.4, 1.1, base + floor - 0.15, base + 2 * floor - 0.1, { wall: Wall.OLD, wc: v < 0.25 ? 0x9a6a44 : pick([0xf7f3ea, 0xe9d3ae, 0x8a5a38, 0xd9c7a8], v * 5 % 1), rc: tiled ? house.rc : 0x9a7a5c, floor, seed: s + 7 });
      } else if ((house.wall === Wall.FLATS && v < 0.72 || house.wall === Wall.CITY) && floors > 2 && l > 7) {
        const n = Math.min(4, Math.max(1, Math.round(l / 9.5))), wide = Math.min(4.6, l / n - 2.2);
        for (let k = 0; k < n; k++) {
          const t0 = ((k + 0.5) / n) * l, cx = q[0] + d[0] * t0 + out[0] * 0.55, cy = q[1] + d[1] * t0 + out[1] * 0.55;
          if (wide > 2 && free(cx, cy, wide / 2)) box(cx, cy, d, wide, 1.3, base + (house.wall === Wall.CITY ? 2 : 1) * floor, base + (floors - (cuts > 1 ? 1 : 0)) * floor - (hash(s, 102) < 0.5 ? 1.7 : 0), { wall: house.wall === Wall.CITY ? Wall.LOGGIA : Wall.BALCONY, wc: house.wc, accent: house.accent, rc: 0xe9e4da, floor, seed: s });
        }
      }
    });
    if (tiled && h.a > 45 && hash(s, 85) < 0.6) { const c = [x + (hash(s, 86) - 0.5) * 3, y + (hash(s, 87) - 0.5) * 3]; if (inside(h.p, c[0], c[1])) box(c[0], c[1], u, 0.9, 0.7, top, top + 2.6, { wc: 0xe9ddc6, rc: 0x8a5a44 }); }
    if (roof !== Roof.FLAT || h.a < 60) continue;
    if (onCampus(x, y)) { if (house.wall !== Wall.DECKS) rooftop({ box }, h.p, top); continue; }
    // what stands on a flat roof in Antalya: the stair head, water tanks and solar water heaters facing south
    const inner = offset(h.p, -1.6), along = longest(h.p);
    const fits = (px: number, py: number) => { if (!inside(inner, px, py)) return false; nearestEdge(inner, px, py); return near.d > 0.7; };
    if (h.a > 110) box(x + along[0] * (hash(s, 4) - 0.5) * 5, y + along[1] * (hash(s, 4) - 0.5) * 5, along, 3.4, 2.8, top - 0.1, top + 2.5, { wc: 0xe9e2d4, rc: pick(FLAT_ROOFS, hash(s, 5)), roof: Roof.FLAT });
    const n = Math.min(40, Math.floor(h.a / (glass ? 70 : 27)));
    // sheds, covered terraces and laundry roofs
    for (let k = 0; k < Math.min(7, h.a / 95); k++) {
      const a = hash(s, k, 88) * 6.283, q = Math.sqrt(hash(s, k, 89)) * Math.sqrt(h.a) * 0.5, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q, v = hash(s, k, 90), l = 3 + v * 4;
      if (![[l / 2, 1.6], [-l / 2, 1.6], [l / 2, -1.6], [-l / 2, -1.6]].every(([m, n]) => inside(inner, px + along[0] * m - along[1] * n, py + along[1] * m + along[0] * n))) continue;
      box(px, py, along, l, 3, top - 0.1, top + 1.9 + v * 0.8, { wc: pick(FLAT_WALLS, v), rc: v < 0.62 ? pick(METALS, hash(s, k, 91)) : pick(v < 0.8 ? TILES : FLAT_ROOFS, hash(s, k, 91)), roof: v < 0.62 ? Roof.METAL : Roof.FLAT });
    }
    for (let k = 0; k < n; k++) {
      const a = hash(s, k, 6) * 6.283, q = Math.sqrt(hash(s, k, 7)) * Math.sqrt(h.a) * 0.62, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q, v = hash(s, k, 8);
      if (!fits(px, py)) continue;
      const side: P = [-SOUTH[1], SOUTH[0]];
      if (v < (glass ? 0.1 : 0.62)) {
        box(px, py, side, 2.2, 1.5, top, top + 0.55, { roof: Roof.PANEL, rc: 0x27466b, wc: 0x9aa3a8 });
        box(px - SOUTH[0] * 1.05, py - SOUTH[1] * 1.05, side, 1.9, 0.6, top + 0.5, top + 1.25, { rc: 0xf6f7f5, wc: 0xc9ced0 });
      } else if (v < 0.75) add({ k: "lathe", x: px, y: py, prof: [[top, 0.75], [top + 1.5, 0.75], [top + 1.8, 0.3]], tex: Tex.PLAIN, c: pick([0xf2f2ee, 0x4e7fb0, 0xd9d4c8], v * 7 % 1), seed: k });
      else box(px, py, along, glass ? 3.2 : 1.2, glass ? 2.2 : 0.9, top, top + (glass ? 1.7 : 0.9), { rc: 0xd9dcdb, wc: 0xaab0b2 });
    }
  }

  function mosque(p: P[], base: number, low: number, seed: number) {
    const [x, y] = centroid(p), a = area(p), r = clamp(Math.sqrt(a) * 0.33, 2.2, 8.5), wall = base + clamp(Math.sqrt(a) * 0.42, 4.5, 9), stone = 0xe8d9bd;
    add({ k: "prism", pts: p, b: low - 1, t: wall, wall: Wall.STONE, roof: Roof.FLAT, wc: stone, rc: 0xb9b7b2, seed, slope: 0, floor: 4, shop: false });
    const dome: P[] = [[wall, r * 1.06], [wall + r * 0.32, r * 1.06]];
    for (let k = 0; k <= 12; k++) { const u = (k / 12) * 1.5708; dome.push([wall + r * 0.34 + Math.sin(u) * r * 0.86, Math.cos(u) * r]); }
    dome.push([wall + r * 1.2 + 1.3, 0.14]);
    add({ k: "lathe", x, y, prof: dome, tex: Tex.LEAD, c: 0x93a5ad, seed, lit: true });
    const corner = p.reduce((m, q) => (q[0] - q[1] * 0.4 > m[0] - m[1] * 0.4 ? q : m)), mx = corner[0] + (x - corner[0]) * 0.1, my = corner[1] + (y - corner[1]) * 0.1;
    minaret(mx, my, low - 0.5, base + clamp(15 + Math.sqrt(a) * 0.7, 18, 32), 0.95, stone, seed);
  }
  function minaret(x: number, y: number, b: number, t: number, r: number, c: number, seed: number) {
    const l = t - b;
    add({ k: "lathe", x, y, prof: [[b, r * 1.7], [b + l * 0.2, r * 1.6], [b + l * 0.25, r], [b + l * 0.66, r * 0.92], [b + l * 0.68, r * 1.6], [b + l * 0.72, r * 1.6], [b + l * 0.721, r * 0.75], [b + l * 0.82, r * 0.75]], tex: Tex.STONE, c, seed, lit: true });
    add({ k: "lathe", x, y, prof: [[b + l * 0.82, r * 1.05], [t, 0.12]], tex: Tex.LEAD, c: 0x7d8f98, seed, lit: true });
  }

  for (const w of tagged) if (w.tags!.barrier === "city_wall") for (const q of thick(line(w), 2.4, false)) {
    const p = area(q) < 0 ? q.reverse() : q, m = Math.max(...p.map(v => heightAt(v[0], v[1]))), l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
    if (l < 1) continue;
    add({ k: "prism", pts: p, b: Math.min(...p.map(v => heightAt(v[0], v[1]))) - 1, t: m + 5.5, wall: Wall.STONE, roof: Roof.PLAIN, wc: 0xcdb18a, rc: 0xc2ab8a, seed: w.id % 9973, slope: 0, floor: 3, shop: false });
    const u: P = [(p[1][0] - p[0][0]) / l, (p[1][1] - p[0][1]) / l];
    for (let k = 0.6; k < l; k += 1.9) for (const e of [0, 3]) {
      const s0 = p[e], s1 = p[e === 0 ? 1 : 2], sl = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]);
      box(s0[0] + ((s1[0] - s0[0]) * k) / l * (sl / l), s0[1] + ((s1[1] - s0[1]) * k) / l * (sl / l), u, 1, 0.5, m + 5.4, m + 6.5, { wall: Wall.STONE, wc: 0xcdb18a, rc: 0xdac39c });
    }
  }

  // footbridges over the main roads: a deck on piers, stairs folding down at both ends
  for (const w of tagged) if (w.tags!.highway === "footway" && w.id !== CIRNIK && !w.tags!.aeroway && w.tags!.bridge === "yes" && !line(w).some(q => avenue.zone(...q) || dum.zone(...q)) && (/Üst/.test(w.tags!.name ?? "") || lengthOf(line(w)) > 35) && line(w)[0][0] < 9000 && !(line(w)[0][0] < -4200 && line(w)[0][1] < -6200 && line(w)[0][1] > -6660)) {
    const p = line(w), a = p[0], z = p.at(-1)!, l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, u: P = [(z[0] - a[0]) / l, (z[1] - a[1]) / l], n: P = [-u[1], u[0]], ends = [heightAt(...a), heightAt(...z)], deck = Math.max(...ends) + 5.8;
    if (Math.abs(ends[0] - ends[1]) > 4) continue;   // from a slope: it needs no stairs, and the path is drawn on the ground
    box((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, u, l, 3, deck - 0.6, deck, { wc: 0x8d979c, rc: 0xc9c4ba, airy: true });
    for (const e of [-1.4, 1.4]) box((a[0] + z[0]) / 2 + n[0] * e, (a[1] + z[1]) / 2 + n[1] * e, u, l, 0.2, deck, deck + 1.2, { wc: 0xb5402f, rc: 0xd9563f, airy: true });
    [a, z].forEach((q, k) => {
      box(q[0], q[1], u, 0.8, 2.6, ends[k] - 0.5, deck - 0.5, { wc: 0xb9b4aa, rc: 0xc9c4ba });
      for (let i = 0; i < 12; i++) box(q[0] + n[0] * (1.8 + i * 0.75), q[1] + n[1] * (1.8 + i * 0.75), u, 2.2, 0.8, ends[k] - 0.4, deck - 0.45 * (i + 1), { wc: 0xb9b4aa, rc: i & 1 ? 0xd3cec4 : 0xbfbab0 });
    });
  }

  // parked cars: in bays on car parks, along the kerb elsewhere
  const parked = new Map<string, P[]>();
  const spot = (x: number, y: number) => Math.floor(x) * 1e6 + Math.floor(y), lap = new Set<number>();   // what one races over, to the metre: nothing stands there
  for (const r of roads) if (raced(r.w.id) && !isBoulevard(r.w.id)) { const h = r.width / 2, n = Math.ceil(h); walk(r.p, 1, 0, (x, y) => { for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (i * i + j * j <= h * h) lap.add(spot(x + i, y + j)); }); }
  const car = (x: number, y: number, u: P, seed: number, colour?: number, placed = false) => {
    if (lap.has(spot(x, y))) return;
    if (!placed && (beachpark(x, y) || aktur(x, y) || migros(x, y))) return;
    const cx = Math.floor(x / 3), cy = Math.floor(y / 3);
    if (!clear(x, y, 1.6) || decked(x, y)) return;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (parked.get(`${cx + i},${cy + j}`)?.some(q => (q[0] - x) ** 2 + (q[1] - y) ** 2 < 5.5)) return;
    const k = `${cx},${cy}`, l = parked.get(k);
    if (l) l.push([x, y]); else parked.set(k, [[x, y]]);
    carShapes(x, y, u, heightAt(x, y), colour ?? pick(PAINT, hash(seed, 11) ** 1.8), hash(seed, 12) < 0.12, seed).forEach(add);
  };
  for (const w of tagged) if (closed(w) && w.tags!.amenity === "parking" && !w.tags!.building && w.tags!.parking !== "underground" && !airportLot(w.id) && !LOTS.has(w.id) && !OTOGAR_LOTS.has(w.id) && !ERASTA_LOTS.has(w.id) && !DUDEN_LOTS.has(w.id) && !KULTUR_LOTS.has(w.id) && !AKVARYUM_LOTS.has(w.id) && !HASTANE_LOTS.has(w.id)) {
    const p = ring(w), u = longest(p), v: P = [-u[1], u[0]], [cx, cy] = centroid(p), rad = Math.max(...p.map(q => Math.hypot(q[0] - cx, q[1] - cy)));
    for (let row = -rad; row < rad; row += 11) for (const k of [0, 5]) for (let a = -rad; a < rad; a += 2.6) {
      const x = cx + u[0] * a + v[0] * (row + k), y = cy + u[1] * a + v[1] * (row + k);
      if (classAt(x, y) !== C.PARKING || classAt(x + v[0] * 2.3, y + v[1] * 2.3) !== C.PARKING || classAt(x - v[0] * 2.3, y - v[1] * 2.3) !== C.PARKING) continue;
      for (const e of [-1.3, 1.3]) for (const q of thick([[x + u[0] * e - v[0] * 2.4, y + u[1] * e - v[1] * 2.4], [x + u[0] * e + v[0] * 2.4, y + u[1] * e + v[1] * 2.4]], 0.18, false)) paint(q, C.LINE, o => o === C.PARKING);
      const s = Math.round(x * 31 + y * 57);
      if (hash(s, 13) < (x > 9000 ? 0.34 : 0.62)) car(x, y, hash(s, 14) < 0.5 ? v : [-v[0], -v[1]], s);
    }
  }
  // in Kepez nobody parks in the mouth of another street
  const mouthsOf = new Map<string, [number, number, (typeof roads)[number]][]>(), block = (x: number, y: number) => `${Math.floor(x / 12)},${Math.floor(y / 12)}`;
  for (const r of roads) if (inKepez(...r.p[0]) || r.p.some(q => measured(...q))) walk(r.p, 2, 0, (x, y) => { const k = block(x, y), l = mouthsOf.get(k); if (l) l.push([x, y, r]); else mouthsOf.set(k, [[x, y, r]]); });
  const inMouth = (x: number, y: number, own: (typeof roads)[number]) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (mouthsOf.get(block(x + i * 12, y + j * 12))?.some(q => q[2] !== own && Math.hypot(q[0] - x, q[1] - y) < q[2].width / 2 + 2)) return true; return false; };
  for (const r of roads) if (!r.old && r.rank >= 1 && r.rank <= 3 && r.p !== varyant && !noParking(r.w.id) && !raced(r.w.id) && !isDumlupinar(r.w.id) && !isGulluk(r.w.id) && !isIsiklar(r.w.id) && !r.w.tags!.highway!.endsWith("_link") && r.depth(0) + r.depth(lengthOf(r.p)) === 0) for (const side of r.rank === 1 ? [1] : divided.has(r) ? [-1] : SHARED_LANES.has(r.w.id) ? [] : [-1, 1]) walk(r.p, 5.3, 6, (x, y, dx, dy, at) => {
    if (inField(x, y) || raised(r.w.id, at)) return;   // stopping is forbidden on the airport's roads
    const s = (r.w.id % 100003) + Math.round(at) * 7 + side, o = side * (r.width / 2 - 1);
    if (hash(s, 15) > (r.far ? (lived(x, y) ? 0.05 : 0) : r.rank === 1 ? 0.42 : 0.3)) return;
    const px = x - dy * o, py = y + dx * o;
    if (classAt(px, py) !== C.ASPHALT || classAt(px - dy * side * 1.6, py + dx * side * 1.6) === C.ASPHALT || crossings.some(c => Math.hypot(c.x - px, c.y - py) < 7) || ((inKepez(px, py) || measured(px, py)) && inMouth(px, py, r))) return;
    if (!(r.rank === 1 && resort(px, py)) && !belediye(px, py) && !oteller(px, py) && !olbia(px, py) && !beachpark(px, py) && !bogacay(px, py) && !aktur(px, py) && !migros(px, py)) car(px, py, [dx, dy], s);
  });

  // boats on the harbour's pontoons and quay
  const moored: P[] = [];
  const boat = (x: number, y: number, u: P, l: number, seed: number, wooden?: boolean) => {
    const spine = [-0.4, -0.1, 0.2, 0.45].map((a): P => [x + u[0] * a * l, y + u[1] * a * l]);
    if (moored.some(m => spine.some(q => Math.hypot(q[0] - m[0], q[1] - m[1]) < l * 0.17 + (wooden === undefined ? 1.7 : 0.9)))) return false;
    if (hull(x, y, u, l).some(q => { const c = classAt(q[0], q[1]); return c !== C.SEA && c !== C.POND; })) return false;
    moored.push(...spine);
    boatShapes(x, y, u, l, seed, wooden).forEach(add);
    return true;
  };
  for (const w of tagged) if (closed(w) && w.tags!.man_made === "pier" && w.tags!.natural !== "coastline" && line(w)[0][0] < 9000 && line(w)[0][0] > -3500 && !MARINA.has(w.id)) {
    const p = ring(w), u = longest(p), n: P = [-u[1], u[0]], [cx, cy] = centroid(p);
    for (let a = -45; a < 45; a += 3.9) for (const side of [-1, 1]) {
      const s = Math.round(cx * 13 + a * 17 + side), l = 7 + hash(s, 24) * 5;
      if (hash(s, 25) < 0.85) boat(cx + u[0] * a + n[0] * side * (2 + l / 2), cy + u[1] * a + n[1] * side * (2 + l / 2), [n[0] * side, n[1] * side], l, s);
    }
  }
  if (ways.has(1274664808)) westShapes({ add, box, heightAt, paint, outline, tanks, boat, pontoons: [1474146820, 90057155, 90057139, 90057146, 1474146819].map(id => line(ways.get(id)!)) });
  // yachts and tour boats along both banks of the Aksu
  for (const w of tagged) if (closed(w) && natural(w) && area(ring(w)) > 20000 && ring(w).some(q => q[0] > 18150 && q[1] < 7600)) walk([...ring(w), ring(w)[0]], 13, 5, (x, y, dx, dy, at) => {
    const s = Math.round(at) + 9100, l = 8 + hash(s, 28) * 12;
    if (x > 18100 && x < 18700 && y < 8200 && hash(s, 29) < 0.62) boat(x - dy * (l * 0.16 + 2.2), y + dx * (l * 0.16 + 2.2), [dx, dy], l, s);
  });

  // ---- green -------------------------------------------------------------------------------------------
  const onDeck: P[] = []; for (const d of [...decks, ...acrossRivers]) walk(d.p, 2, 0, (x, y) => onDeck.push([x, y]));   // nothing grows on a viaduct or right against it
  const byDeck = (x: number, y: number) => onDeck.some(q => Math.hypot(q[0] - x, q[1] - y) < 10);
  const tree = (x: number, y: number, r: number, kind: Tree["kind"], seed: number) => {
    if (built(x, y) || byDeck(x, y) || inOpen(x, y) || avenue.zone(x, y) || mevlana(x, y) || belediye(x, y) || oteller(x, y) || olbia(x, y) || beachpark(x, y) || bogacay(x, y) || aktur(x, y) || migros(x, y) || measured(x, y)) return;
    if (x < -5900 && (kind === "leaf" || kind === "citrus") && heightAt(x, y) > 420 && hash(seed, 741) < 0.85) { kind = "pine"; if (alpine(x, y, heightAt(x, y)) && hash(seed, 742) < 0.8) return; }
    if (kind === "leaf" && classAt(x, y) === C.WOODS && x > 4300 && x < 8000 && y > 7400 && y < 11000) kind = "pine";   // the plantations along the D400
    if (r > 1.2 && classAt(x, y) !== C.SIDEWALK) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const g = classAt(x + i * r * 0.8, y + j * r * 0.8); if (g === C.ASPHALT || g === C.LINE || g === C.SETTS) { r = 1.2; break; } }   // not over the road
    if (x < -5900 && hash(seed, 1149) < 0.75) for (let up = 1; up < r * 2.2; up += 1.3) if (classAt(x, y + up) === C.RIVER) return;   // a brook in the forest shows between the crowns
    while (r > 0.8 && !clear(x, y, r * 0.5)) r *= 0.8;
    if (r <= 0.8 && kind !== "bush") return;
    const tall = kind === "cypress" ? 5.5 : kind === "pine" ? 2.3 : kind === "bush" ? 1.1 : 1.75;
    add({ k: "tree", x, y, b: heightAt(x, y), r, h: r * tall + (kind === "bush" ? 0 : 0.8), kind, seed });
  };
  const person = (x: number, y: number, k: number) => {
    const b = heightAt(x, y);
    add({ k: "lathe", x, y, prof: [[b, 0.2], [b + 0.8, 0.22]], tex: Tex.PLAIN, c: pick([0x2d3a4f, 0x4a5a78, 0x3a3230, 0xd9cbb0], hash(k, 46)), seed: k });
    add({ k: "lathe", x, y, prof: [[b + 0.8, 0.28], [b + 1.4, 0.24]], tex: Tex.PLAIN, c: pick([0xf4f2ea, 0xd9482f, 0x2f7fb0, 0xf0c33c, 0x4f9a6a, 0xe58fa8, 0x3a4350], hash(k, 47)), seed: k });
    add({ k: "lathe", x, y, prof: [[b + 1.4, 0.18], [b + 1.75, 0.16]], tex: Tex.PLAIN, c: hash(k, 48) < 0.25 ? 0xf0dfb4 : 0x5a3f2e, seed: k });
  };
  const palm = (x: number, y: number, seed: number) => { if (!(x < -5900 && rural(x, y) && (heightAt(x, y) > 160 || hash(seed, 743) < 0.7)) && clear(x, y, 1.1) && !byDeck(x, y) && !inOpen(x, y) && !avenue.zone(x, y) && !mevlana(x, y) && !belediye(x, y) && !oteller(x, y) && !olbia(x, y) && !beachpark(x, y) && !bogacay(x, y) && !aktur(x, y) && !migros(x, y) && !measured(x, y)) add({ k: "palm", x, y, b: heightAt(x, y), h: 6 + hash(seed, 30) * 5, r: 2.5 + hash(seed, 31) * 0.7, seed }); };
  nets({ add, box, heightAt, paint }, courts);
  kepezShapes({ add, box, heightAt, paint, clear, outline, classAt, tree });
  {
    const slabs = tagged.filter(w => w.tags!.man_made === "bridge" && closed(w) && waters.inBed(...centroid(ring(w)))).map(ring).filter(s => !roads.some(r => r.w.tags!.bridge === "yes" && inside(s, (r.p[0][0] + r.p.at(-1)![0]) / 2, (r.p[0][1] + r.p.at(-1)![1]) / 2))), wet = (p: P[]) => { let on = false; walk(p, 1, 0, (x, y) => { const c = classAt(x, y); on ||= c === C.RIVER || c === C.POND; }); return on; };
    const feet = tagged.filter(w => w.id !== CIRNIK && w.tags!.bridge === "yes" && /^(footway|path|cycleway|track|pedestrian)$/.test(w.tags!.highway ?? "")).map(w => ({ p: line(w), wide: w.tags!.highway === "track" ? 3.8 : 2.6 })).filter(({ p }) => { const [x, y] = p[p.length >> 1]; return !duden(x, y) && !slabs.some(s => inside(s, x, y)) && !(x > -5100 && x < -4200 && y < -6200) && wet(p); });
    waters.shapes({ add, box, heightAt, paint, classAt, clear, tree }, canals.map(w => ({ line: line(w), water: CANAL.water, bank: CANAL.bank })), feet, slabs);
    cirnikShapes({ add, box, heightAt, paint, tree }); selaleShapes({ add, box, heightAt, paint, tree, classAt });
  }
  shoreShapes({ add, box, heightAt, paint, tree, car, person, clear: (x, y, r) => !olbia(x, y) && !bogacay(x, y) && clear(x, y, r), classAt }, shore, tagged.filter(w => w.tags!.highway === "steps").map(line));
  avenueShapes({ add, box, heightAt, paint, classAt, clear, person, car }, avenue, (x, y) => inView([[x, y]], 4));
  mevlanaShapes({ add, box, heightAt, paint, classAt, clear, person }); belediyeShapes({ add, box, heightAt, paint, clear, person, car }); otellerShapes({ add, box, heightAt, paint, clear, person, car }); olbiaShapes({ add, box, heightAt, paint, clear, classAt, person, car }); beachparkShapes({ add, box, heightAt, paint, clear, classAt, person, car: (x, y, u, seed, colour) => car(x, y, u, seed, colour, true) }); bogacayShapes({ add, box, heightAt, paint, clear, classAt, person, car }); akturShapes({ add, box, heightAt, paint, clear, person, car: (x, y, u, seed, colour) => car(x, y, u, seed, colour, true) }); migrosShapes({ add, box, heightAt, paint, clear, person, car: (x, y, u, seed, colour) => car(x, y, u, seed, colour, true) });
  laraShapes({ add, box, heightAt, paint, classAt, coastAt, clear, person, car }, lara, tagged.filter(w => /^(footway|path)$/.test(w.tags!.highway ?? "") && w.tags!.footway !== "sidewalk" && w.tags!.footway !== "crossing").map(line));
  { const kit = { add, box, heightAt, paint, classAt, clear, person, car }; akvaryumShapes(kit, (x, y) => dum.zone(x, y) || beachpark(x, y) || olbia(x, y) || migros(x, y) || yediDrive(x, y)); yediShapes(kit, (x, y) => dum.zone(x, y) || beachpark(x, y) || akvaryum(x, y)); dumlupinarShapes(kit, dum, high, yediDrive); otogarShapes(kit, dum); hastaneShapes(kit, id => railLine.get(id)); nazimHikmetShapes(kit); kunduShapes(kit, outline); expo.shapes(kit, outline, s => { expoRoadShapes(s); plainTrees(s); }); tekelioglu.shapes(kit, outline); hayatpark.shapes(kit, outline); yapilar.shapes(kit, outline); kadriye.shapes(kit, outline, kadriyeTrees); erastaShapes(kit, dum); bulvarShapes(kit); gullukShapes(kit, homes, avenue.zone); isiklarShapes(kit, homes, avenue.zone); dudenShapes(kit); kulturShapes(kit, beachpark, id => { const w = ways.get(id); return w && line(w); }); }
  noxartShapes({ add, box, heightAt, paint, classAt, clear, person, car });
  if (inView([[-1000, -300]], 1400)) falezShapes({ add, box, heightAt, paint, car, person, palm, tree, clear, outline, line: id => line(ways.get(id)!) });
  if (inView([[-234, 160]], 90)) meydanShapes({ add, box, heightAt, paint });
  if (inView([[0, 0]], 700)) kaleiciShapes({ add, box, heightAt, paint, car, person, palm, tree, clear, boat, classAt });
  {
    const way = (test: (t: Record<string, string>) => boolean) => tagged.filter(w => test(w.tags!)), spot = (n: Node) => project(n.lon, n.lat), out = [...nodes.values()].filter(n => n.tags && project(n.lon, n.lat)[0] < -3500);
    await inlandShapes({
      add, box, heightAt, paint, outline, clear, inView, classAt, boat, basins, line: id => line(ways.get(id)!),
      lifts: way(t => /^(gondola|chair_lift|drag_lift)$/.test(t.aerialway ?? "")).map(w => ({ l: line(w), kind: w.tags!.aerialway, pylons: w.nodes.map(i => nodes.get(i)).filter(n => n?.tags?.aerialway === "pylon").map(n => spot(n!)) })),
      wires: way(t => t.power === "line").map(line),
      masts: out.filter(n => n.tags!.man_made === "mast" || (n.tags!.man_made === "tower" && n.tags!["tower:type"] === "communication")).map(n => ({ at: spot(n), h: parseFloat(n.tags!.height ?? "") || 26 })),
      ruins: [...out.filter(n => /^(ruins|archaeological_site)$/.test(n.tags!.historic ?? "")).map(n => ({ at: spot(n), r: 22 })), ...way(t => /^(ruins|archaeological_site)$/.test(t.historic ?? "") && !t.building).filter(w => closed(w) && rural(...line(w)[0])).map(w => ({ at: centroid(ring(w)), r: clamp(Math.sqrt(area(ring(w))) / 2, 5, 110) }))],
      camps: [...out.filter(n => n.tags!.tourism === "camp_site").map(spot), ...way(t => t.tourism === "camp_site").filter(closed).map(w => centroid(ring(w)))].filter(q => rural(...q)),
      pads: way(t => t.aeroway === "helipad").filter(closed).map(ring),
    });
  }
  if (inView([[-4800, -1400]], 2400)) campusShapes({
    add, box, heightAt, paint, clear, inView, classAt, car, tree, person, roads: roads.filter(r => !r.wide && inView(r.p)), paths: tagged.filter(w => /^(footway|pedestrian|path)$/.test(w.tags!.highway ?? "") && w.tags!.area !== "yes" && w.tags!.bridge !== "yes").map(line),
    stops: [...nodes.values()].filter(n => n.tags?.highway === "bus_stop").map(n => project(n.lon, n.lat)).filter(q => inside(CAMPUS, ...q)),
  });
  cityShapes({ add, box, heightAt, paint }); newSites({ add, box, heightAt, paint }, clear, classAt);
  if (byAirport()) {
    const hand = { add, box, heightAt, paint, clear, classAt, car, tree, palm, person, ring: (id: number) => (ways.has(id) ? ring(ways.get(id)!) : undefined) }, bridges = aero.filter(w => w.tags!.aeroway === "jet_bridge").map(w => ({ id: w.id, l: line(w) }));
    terminals(hand, field, bridges); airportShapes(hand, site, bridges);
  }
  tramShapes({ add, box, heightAt, paint, person, classAt }, tracks, platforms);
  if (varyant) varyantShapes({ add, box, heightAt, paint, road: varyant, palm, clear });
  boothShapes({ add, box, heightAt, paint, car, roads: new Map(roads.map(r => [r.w.id, r.p])) });
  for (const n of nodes.values()) if (n.tags?.natural === "tree") { const [x, y] = project(n.lon, n.lat); if (inView([[x, y]], -8) && !shore.zone(x, y)) tree(x, y, 3, "leaf", n.id % 9999); }
  for (const w of tagged) if (w.tags!.natural === "tree_row") walk(line(w), 7, 1, (x, y, _dx, _dy, at) => { if (!shore.zone(x, y)) palm(x, y, Math.round(at)); });
  for (const r of roads) if (!r.old && r.rank >= 2 && !r.wide && !airside(...r.p[r.p.length >> 1]) && !spans.some(s => s.p === r.p)) for (const side of [-1, 1]) walk(r.p, r.rank >= 4 ? 9.5 : 11, 5, (x, y, dx, dy, at) => {
    if (raised(r.w.id, at)) return;
    const s = (r.w.id % 99991) + Math.round(at) * 3 + side, o = side * (r.width / 2 + 1.1), px = x - dy * o, py = y + dx * o;
    if (x < -5000 && y < -7700 && (r.rank === 6 || r.w.tags!.highway!.endsWith("_link")) && hash(s, 540) < 0.92) return;   // the D400 and its slip roads are bare
    if (bareSquare(avenue, px, py)) return;
    if (Math.hypot(px + 4326, py + 6462) < 6) return;   // where Akdeniz Bulvarı runs onto the bridge
    if (classAt(px, py) !== C.SIDEWALK || shore.zone(px, py) || classAt(px - dy * side * 4, py + dx * side * 4) === C.YARD || classAt(px - dy * side * 4, py + dx * side * 4) === C.RUBBLE || hash(s, 32) < (x > 9000 ? 0.62 : 0.2)) return;
    if (r.rank >= 4 && hash(r.w.id % 997, 33) < 0.6) palm(px, py, s); else tree(px, py, divided.has(r) && side > 0 ? 1.3 + hash(s, 34) * 0.7 : 2.4 + hash(s, 34) * 1.7, "leaf", s);
  });
  // a cemetery: tall evergreens, and rows of marble graves in the clearings under them
  for (const p of cemeteries) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), u: P = [0.94, 0.342], n: P = [-0.342, 0.94];
    for (let gy = y0; gy < y1; gy += 6.2) for (let gx = x0; gx < x1; gx += 6.2) {
      const s = Math.round(gx * 10) * 7919 + Math.round(gy * 10) + 3, x = gx + (hash(s, 130) - 0.5) * 5, y = gy + (hash(s, 131) - 0.5) * 5, v = hash(s, 132), z = hash(s, 133);
      if (classAt(x, y) !== C.GRAVES || v > 0.25 + noise(x / 32, y / 32, 134) * 0.8) continue;
      if (z < 0.4) tree(x, y, 1.1 + hash(s, 135) * 0.6, "cypress", s); else tree(x, y, 2.4 + hash(s, 136) * 2.4, "pine", s);
    }
    const r = Math.hypot(x1 - x0, y1 - y0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    for (let a = -r; a < r; a += 2.5) for (let c = -r; c < r; c += 3.5) {
      const x = cx + u[0] * a + n[0] * c, y = cy + u[1] * a + n[1] * c, s = Math.round(x * 10) * 31 + Math.round(y * 10), v = hash(s, 137);
      if (x < GX || y < GY || x > GX + SPAN_X || y > GY + SPAN_Y || classAt(x, y) !== C.GRAVES || v > 0.72 || Math.abs(c % 28) < 2.4 || !clear(x, y, 0.7)) continue;
      const b = heightAt(x, y), stone = pick([0xf2f0ea, 0xe6e2da, 0xd6d2ca, 0xf6f4f0, 0xc9c6c2], hash(s, 138));
      box(x, y, n, 2.1, 1, b, b + 0.4, { wc: stone, rc: v < 0.4 ? 0x5b8a3c : stone });
      box(x + n[0] * 1.05, y + n[1] * 1.05, u, 0.9, 0.22, b, b + 1.25, { wc: stone, rc: 0xffffff });
    }
  }

  // picnic grounds: wooden tables with benches under the trees, a few of them in use
  for (const n of nodes.values()) if (n.tags?.tourism === "picnic_site") {
    const [cx, cy] = project(n.lon, n.lat);
    if (inView([[cx, cy]], -60)) for (let k = 0; k < 46; k++) {
      const a = k * 2.4, q = 5 + Math.sqrt(k) * 7.5, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q, u: P = [Math.cos(hash(k, 240) * 3.1), Math.sin(hash(k, 240) * 3.1)], b = heightAt(x, y);
      if (!soft.has(classAt(x, y)) || !clear(x, y, 1.8)) continue;
      box(x, y, u, 2.2, 0.9, b + 0.5, b + 0.8, { wc: 0x7a5236, rc: 0xb98a5c });
      for (const e of [-0.9, 0.9]) box(x - u[1] * e, y + u[0] * e, u, 2.2, 0.35, b, b + 0.45, { wc: 0x6e4a30, rc: 0xa9764c });
      if (hash(k, 241) < 0.5) for (const e of [-1.5, 1.4]) person(x - u[1] * e, y + u[0] * e, 7000 + k * 3 + Math.round(e));
      if (hash(k, 242) < 0.25) box(x + u[0] * 2.6, y + u[1] * 2.6, u, 0.8, 0.5, b, b + 0.9, { wc: 0x2d3238, rc: 0x8a3a2a });
    }
  }

  // playgrounds: a climbing tower with a slide, swings, things on springs
  for (const w of tagged) if (closed(w) && w.tags!.leisure === "playground" && !shore.zone(...centroid(ring(w)))) {
    const p = ring(w), [cx, cy] = centroid(p), rad = Math.sqrt(area(p)) * 0.4;
    if (area(p) < 60 || !inView([[cx, cy]], -40)) continue;
    for (let k = 0; k < Math.min(9, area(p) / 60); k++) {
      const s = (w.id % 9973) + k * 7, a = k * 2.4, q = Math.sqrt(k / 8) * rad, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q, b = heightAt(x, y), u: P = [Math.cos(hash(s, 250) * 6.28), Math.sin(hash(s, 250) * 6.28)], c = pick([0xd9482f, 0x2f6fae, 0xf0b23c, 0x4f9a4f], hash(s, 251)), d = pick([0xf0c33c, 0x2f8f9a, 0xd23b2e, 0x8a4fa8], hash(s, 252));
      if (!inside(p, x, y) || !clear(x, y, 1.6)) continue;
      if (k % 3 === 0) { box(x, y, u, 1.9, 1.9, b, b + 1.9, { wc: c, rc: 0xe0b880 }); box(x, y, u, 2.2, 2.2, b + 3.3, b + 3.5, { roof: Roof.HIP, slope: 0.7, wc: d, rc: d }); for (let i = 0; i < 6; i++) box(x + u[0] * (1.2 + i * 0.55), y + u[1] * (1.2 + i * 0.55), u, 0.7, 0.8, b, b + 1.8 - i * 0.3, { wc: d, rc: d }); }
      else if (k % 3 === 1) { box(x, y, u, 3.6, 0.2, b + 2.2, b + 2.45, { wc: c, rc: c }); for (const e of [-1.8, 1.8]) box(x + u[0] * e, y + u[1] * e, u, 0.2, 0.9, b, b + 2.3, { wc: c, rc: c }); for (const e of [-0.8, 0.8]) box(x + u[0] * e, y + u[1] * e, u, 0.6, 0.35, b + 0.5, b + 0.65, { wc: 0x2d3238, rc: 0x3a4350 }); }
      else for (const e of [-0.9, 0.9]) add({ k: "lathe", x: x + u[0] * e, y: y + u[1] * e, prof: [[b, 0.15], [b + 0.4, 0.45], [b + 0.8, 0.3]], tex: Tex.PLAIN, c: e < 0 ? c : d, seed: s });
    }
  }

  // Kapalı Yol: plane trees, palms and tall pines in the beds, benches, jets, carts and shoppers
  beds.forEach(({ x, y, u }, k) => {
    const s = 5000 + k * 17, b = heightAt(x, y);
    if (k % 3 === 1) { for (const e of [-2.1, 2.1]) add({ k: "palm", x: x + u[0] * e, y: y + u[1] * e, b, h: 9 + hash(s, e) * 3, r: 2.8, seed: s + e }); }
    else if (k % 3 === 2) { for (const e of [-1.9, 1.7]) add({ k: "tree", x: x + u[0] * e, y: y + u[1] * e, b, r: 1.5, h: 9.5, kind: "cypress", seed: s + e }); }
    else add({ k: "tree", x, y, b, r: 3.6, h: 8.5, kind: "leaf", seed: s });
    for (const e of [-3, -1, 1, 3]) add({ k: "tree", x: x + u[0] * e, y: y + u[1] * e, b, r: 0.7, h: 0.7, kind: "bush", seed: s + e });
    for (const side of [-1, 1]) box(x - u[1] * side * 2.3, y + u[0] * side * 2.3, u, 2.4, 0.6, b, b + 0.5, { wc: 0x6e4a30, rc: 0xa9764c });
  });
  for (const [x, y] of fountains) {
    const b = heightAt(x, y);
    for (let k = 0; k < 4; k++) { const a = k * 2.094, r = k ? 1.5 : 0; add({ k: "lathe", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, prof: [[b, 0.2], [b + (k ? 1.2 : 2.4), 0.24], [b + (k ? 1.5 : 2.9), 0.12]], tex: Tex.PLAIN, c: 0xe2f7fb, seed: k }); }
  }
  walk(bazaar, 8.5, 5, (x, y, dx, dy, at) => {
    const s = Math.round(at) * 3 + 77, side = hash(s, 1) < 0.5 ? -1 : 1, px = x - dy * side * 5.2, py = y + dx * side * 5.2, b = heightAt(px, py);
    if (classAt(px, py) !== C.GRANITE || !clear(px, py, 1.3)) return;
    if (hash(s, 2) < 0.7) {
      box(px, py, [dx, dy], 1.7, 0.9, b, b + 1, { wc: pick([0xc8372d, 0x7a3b2a, 0xe9e2d4, 0x2f6fae], hash(s, 3)), rc: 0xd9d4c8 });
      add({ k: "lathe", x: px, y: py, prof: [[b + 2.2, 1.7], [b + 2.45, 1.65], [b + 3, 0.12]], tex: Tex.PLAIN, c: pick([0xb23a34, 0xf6efe0, 0xc8372d, 0xe9b83c, 0xf6efe0], hash(s, 4)), seed: s });
    } else box(px, py, [dx, dy], 1.3, 0.35, b, b + 2.6, { wc: 0x2d3238, rc: 0x4b5258 });
  });
  for (let k = 0; k < 950; k++) {
    const i = Math.floor(hash(k, 110) * (bazaar.length - 1)), t = hash(k, 111), a = bazaar[i], z = bazaar[i + 1], l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, o = (hash(k, 112) - 0.5) * 14;
    const x = a[0] + (z[0] - a[0]) * t - ((z[1] - a[1]) / l) * o, y = a[1] + (z[1] - a[1]) * t + ((z[0] - a[0]) / l) * o;
    if (classAt(x, y) === C.GRANITE && clear(x, y, 0.5)) person(x, y, 90000 + k);
  }

  // orchards: the same tree over and over, in rows
  if (GX < -5900) { const known = orchards.map(ring); groves({ x0: GX, y0: GY, x1: GX + SPAN_X, y1: GY + SPAN_Y }, classAt, (x, y) => known.some(p => inside(p, x, y)), tree); }
  for (const w of orchards) {
    const p = ring(w), u = longest(p), n: P = [-u[1], u[0]], [cx, cy] = centroid(p), r = Math.max(...p.map(q => Math.hypot(q[0] - cx, q[1] - cy))), olive = hash(w.id % 9973, 370) < 0.25;
    for (let a = -Math.floor(r / 5.2) * 5.2; a < r; a += 5.2) for (let c = -Math.floor(r / 6.4) * 6.4; c < r; c += 6.4) {
      const x = cx + u[0] * a + n[0] * c, y = cy + u[1] * a + n[1] * c, s = Math.round(x * 10) * 31 + Math.round(y * 10);
      if (classAt(x, y) === C.ORCHARD && hash(s, 371) < 0.94) tree(x, y, 1.9 + hash(s, 372) * 0.5, olive ? "leaf" : "citrus", s);
    }
  }
  surveyShapes({ add, box, heightAt, paint });
  cliffside({ add, box, heightAt, paint, coast, classAt, person, lifts: [...nodes.values()].filter(n => n.tags?.highway === "elevator").map(n => project(n.lon, n.lat)) });
  seaside({ add, box, heightAt, coast, classAt, coastAt, paint, person, palm, shore, clear, resort });
  const inEast = tagged.filter(w => line(w)[0][0] > 9000), lineOf = (test: (t: Record<string, string>) => boolean) => inEast.filter(w => test(w.tags!)).map(w => ({ l: line(w), closed: closed(w) }));
  sands({ add, box, heightAt, paint, classAt, clear, person, pools: pools.filter(p => p[0][0] > 9000), piers: lineOf(t => t.man_made === "pier" && t.natural !== "coastline").filter(p => p.closed).map(p => p.l.slice(0, -1)), slideways: lineOf(t => t.attraction === "water_slide").map(p => p.l), waterParks: lineOf(t => t.leisure === "water_park").filter(p => p.closed).map(p => p.l.slice(0, -1)) });

  // yards are lived in: cars, vines on a frame, sheds, tables, vegetable beds, tanks
  for (const [gx, gy] of lattice(4.3)) {
    const s = Math.round(gx * 10) * 6151 + Math.round(gy * 10), x = gx + (hash(s, 120) - 0.5) * 2.6, y = gy + (hash(s, 121) - 0.5) * 2.6, c = classAt(x, y);
    if ((c < C.FLAGS || c > C.GARDEN) && c !== C.COURT && c !== C.PLOT) continue;
    if (c === C.COURT || c === C.PLOT) { if (hash(s, 122) < 0.3) tree(x, y, 1.8 + hash(s, 123) * 2, "leaf", s); continue; }   // nobody's yard: only trees
    const o = homes[owner[Math.floor((y - GY) * 3) * yards.w + Math.floor((x - GX) * 3)]], u: P = o ? longest(o.p) : [1, 0], old = inKaleici(x, y), v = old ? 0.32 + hash(s, 122) * 0.56 : hash(s, 122), z = hash(s, 123), b = heightAt(x, y), n: P = [-u[1], u[0]];
    if (measured(x, y)) { if (c === C.CONCRETE && !resort(x, y) && hash(s, 122) < (noxart(x, y) ? 0.1 : 0.32) && [[1.9, 1.9], [-1.9, 1.9], [1.9, -1.9], [-1.9, -1.9]].every(([m, q]) => classAt(x + m, y + q) === c)) car(x, y, z < 0.5 ? u : n, s); continue; }   // what grows there was measured
    if (v > 0.8 || ((v < 0.25 || (v > 0.52 && v < 0.57)) && o && x < -5900 && rural(x, y) && hash(s, 744) < 0.8)) continue;
    if (o && (o.known || o.park || o.school || o.a > 1500)) { if (hash(s, 122) < 0.12) tree(x, y, 1.8 + z * 2, "leaf", s); else if (o.a > 1500 && v < 0.24 && !o.school && c !== C.GARDEN) car(x, y, z < 0.5 ? u : [-u[1], u[0]], s); continue; }   // the grounds of something public
    const same = (r: number) => [[r, r], [-r, r], [r, -r], [-r, -r]].every(([m, q]) => { const k = classAt(x + u[0] * m + n[0] * q, y + u[1] * m + n[1] * q); return k === c; });
    if (!old && v < 0.25 && c !== C.GARDEN) { if (same(1.7)) car(x, y, z < 0.5 ? u : n, s); }
    else if (v > 0.3 && v < 0.36) { if (same(1.6) && clear(x, y, 2)) { const l = 3.4 + z * 2; box(x, y, u, l, 3, b + 2.2, b + 2.5, { roof: Roof.VINE, wc: 0x4a6f2c, rc: 0x5b9f2b }); for (const e of [-1, 1]) for (const f of [-1, 1]) box(x + u[0] * e * (l / 2 - 0.2) + n[0] * f * 1.3, y + u[1] * e * (l / 2 - 0.2) + n[1] * f * 1.3, u, 0.25, 0.25, b, b + 2.3, { wc: 0x7a5236, rc: 0x7a5236 }); } }
    else if (v > 0.36 && v < 0.48) { if (same(1.8) && clear(x, y, 2.1)) box(x, y, u, 3.2 + z * 2.4, 2.8 + hash(s, 124) * 1.4, b - 0.5, b + 2.3 + z, { wall: old ? Wall.OLD : Wall.PLAIN, wc: pick(OLD_WALLS, hash(s, 125)), rc: z < 0.35 ? pick(METALS, z * 2.8) : pick(z < 0.75 ? TILES : FLAT_ROOFS, hash(s, 126)), roof: z < 0.35 ? Roof.METAL : z < 0.75 ? Roof.HIP : Roof.FLAT, slope: 0.32, floor: 2.9 }); }
    else if (v > 0.52 && v < 0.57) { if (clear(x, y, 1.3)) { add({ k: "lathe", x, y, prof: [[b + 2.1, 1.4], [b + 2.3, 1.35], [b + 2.8, 0.12]], tex: Tex.PLAIN, c: pick([0xf6efe0, 0xefe3c8, 0xd9482f, 0xfaf6ec], z), seed: s }); for (const e of [-1, 1]) box(x + e * 0.9, y - 0.7, u, 0.7, 0.7, b, b + 0.75, { wc: 0x8a6242, rc: 0xe9dcc2 }); } }
    else if (v > 0.57 && v < 0.66) { if (c === C.GARDEN || c === C.PLOT) { if (same(1.6)) paint([[-1.9, -1.4], [1.9, -1.4], [1.9, 1.4], [-1.9, 1.4]].map(([m, q]): P => [x + u[0] * m + n[0] * q, y + u[1] * m + n[1] * q]), C.BEDS); } else if (clear(x, y, 0.9)) { box(x, y, u, 1.8, 0.8, b, b + 0.6, { wc: 0xb98a63, rc: 0x5b9636 }); add({ k: "tree", x, y, b: b + 0.4, r: 0.75, h: 0.9, kind: "bush", seed: s }); } }
    else if (v > 0.66 && clear(x, y, 0.8) && !inOpen(x, y)) add({ k: "tree", x, y, b, r: 1.5 + z * 1.6, h: 3.4 + z * 2.6, kind: z < 0.35 ? "citrus" : "leaf", seed: s });
  }

  for (const [gx, gy] of lattice(5.6)) {
    const s = Math.round(gx * 10) * 7919 + Math.round(gy * 10), x = gx + (hash(s, 35) - 0.5) * 5, y = gy + (hash(s, 36) - 0.5) * 5, c = classAt(x, y), v = hash(s, 37), z = hash(s, 38);
    if (shore.zone(x, y) || measured(x, y)) continue;   // planted by hand
    const slope = Math.hypot(heightAt(x + 1.5, y) - heightAt(x - 1.5, y), heightAt(x, y + 1.5) - heightAt(x, y - 1.5)) / 3;
    if (c === C.GRASS) {
      if (slope > 0.9) { if (v < 0.09) tree(x, y, 0.9 + z * 0.8, "bush", s); continue; }
      const dense = treesAt(x, y);
      if (dense > 0.5 && hash(s, 95) < 0.5 && classAt(x + 2.8, y + 2.8) === C.GRASS) tree(x + 2.8, y + 2.8, 2.2 + hash(s, 96) * 2, "leaf", s + 1);
      if (v > 0.07 + dense * 0.75) { if (v > 0.9) tree(x, y, 0.8 + z * 0.5, "bush", s); continue; }
      if (z < 0.08) palm(x, y, s); else if (z < 0.11) tree(x, y, 1.1, "cypress", s); else tree(x, y, 2.7 + hash(s, 39) * 2.8, z < 0.4 ? "pine" : "leaf", s);
    } else if (c === C.ROCK) {
      if (selale(x, y)) continue;
      if (v < 0.22) tree(x, y, 0.8 + z * 0.8, "bush", s); else if (v < 0.27) tree(x, y, 1.6 + z * 1.4, "pine", s);
    } else if (c === C.RESORT) {
      const dense = 0.12 + noise(x / 34, y / 34, 11) * 0.25 + treesAt(x, y) * 0.4;
      if (v < dense) { if (z < 0.42) palm(x, y, s); else tree(x, y, 2 + hash(s, 39) * 2.2, z < 0.72 ? "pine" : "leaf", s); } else if (v > 0.86) tree(x, y, 0.8 + z * 0.6, "bush", s);
    } else if (c === C.LAWN) {
      const dense = 0.03 + treesAt(x, y) * 0.5;
      if (v < dense) tree(x, y, 1.8 + z * 2.4, z < 0.3 ? "pine" : "leaf", s); else if (v < dense + 0.015) palm(x, y, s); else if (v > 0.95) tree(x, y, 0.7 + z * 0.4, "bush", s);
    } else if (c === C.FIELD) {
      if (v < 0.05 + treesAt(x, y) * 0.55) tree(x, y, 1.8 + z * 2.2, z < 0.25 ? "pine" : "leaf", s); else if (v > 0.9) tree(x, y, 0.8 + z * 0.5, "bush", s);
    } else if (c === C.WOODS) {
      if (v < 0.1 + treesAt(x, y) * 0.8 + noise(x / 30, y / 30, 8) * 0.12) tree(x, y, 2 + hash(s, 39) * 2.4, z < 0.72 ? "pine" : "leaf", s); else if (v < 0.95) tree(x, y, 0.9 + z * 0.6, "bush", s);
    } else if (c === C.GROVE) {
      if (v < 0.07 + treesAt(x, y) * 0.36) tree(x, y, 2.3 + hash(s, 39) * 2.4, z < 0.7 ? "pine" : "leaf", s); else if (v > 0.92) tree(x, y, 0.7 + z * 0.5, "bush", s);
    } else if (c === C.MAQUIS) {
      if (v < 0.03 + treesAt(x, y) * 0.65) tree(x, y, 1.5 + z * 1.9, z < 0.6 ? "pine" : "leaf", s); else if (v > 0.5) tree(x, y, 0.8 + z * 0.6, "bush", s);
    } else if (c === C.SCREE) {
      if (v < 0.006 + treesAt(x, y) * 0.5) tree(x, y, 1.4 + z * 1.2, "pine", s); else if (v > 0.93) tree(x, y, 0.6 + z * 0.4, "bush", s);
    } else if (c === C.DUNE) {
      if (v < 0.015 + treesAt(x, y) * 0.7) tree(x, y, 1.6 + z * 2, z < 0.5 ? "pine" : "leaf", s); else if (v > 0.8) tree(x, y, 0.7 + z * 0.5, "bush", s);
    } else if (c === C.GARDEN) {
      if (v < 0.08) palm(x, y, s); else if (v < 0.62) tree(x, y, 1.8 + z * 2, z < 0.35 ? "citrus" : "leaf", s); else if (v < 0.66) tree(x, y, 1, "cypress", s); else if (v < 0.86) tree(x, y, 0.8 + z * 0.5, "bush", s);
    } else if (c === C.FLAGS || c === C.CONCRETE || c === C.TERRACE || c === C.COURT) {
      if (v < 0.05) palm(x, y, s); else if (v < (inKaleici(x, y) ? 0.38 : 0.26)) tree(x, y, 1.6 + z * 2, z < 0.3 ? "citrus" : "leaf", s);
      else if (v > 0.8 && clear(x, y, 1.9)) { const b = heightAt(x, y), o = homes[owner[Math.floor((y - GY) * 3) * yards.w + Math.floor((x - GX) * 3)]]; if (o && (o.known || o.park || o.school || o.a > 1500)) continue; box(x, y, o ? longest(o.p) : [1, 0], 3 + hash(s, 92) * 3.4, 2.6 + hash(s, 93) * 1.6, b - 0.5, b + 2.2 + z * 0.7, { wc: pick(OLD_WALLS, z), rc: z < 0.42 ? pick(METALS, z * 2.3) : z < 0.6 ? pick(FLAT_ROOFS, hash(s, 94)) : pick(TILES, hash(s, 94)), roof: z < 0.42 ? Roof.METAL : z < 0.6 ? Roof.PLAIN : Roof.HIP, slope: 0.3 }); }
    } else if (c === C.PAVE && v < 0.13) { if (z < 0.4) palm(x, y, s); else tree(x, y, 1.6 + z, "leaf", s);
    } else if (c === C.PLOT && v < 0.34) { if (z < 0.1) palm(x, y, s); else tree(x, y, 1.4 + z * 1.6, z < 0.25 ? "citrus" : "leaf", s); }
  }

  // café umbrellas where OpenStreetMap has a restaurant, café or bar in the old town
  for (const n of nodes.values()) if (/^(restaurant|cafe|bar|pub)$/.test(n.tags?.amenity ?? "")) {
    const [x, y] = project(n.lon, n.lat), s = n.id % 99989;
    if (!inKaleici(x, y) && harbour(x, y) < 0.3) continue;
    const c = pick([0xf6efe0, 0xd9482f, 0xf6efe0, 0xefe3c8, 0xf0b23c, 0xfaf6ec, 0x2f7f8f], hash(s, 40));
    for (let k = 0, put = 0; k < 40 && put < 5; k++) {
      const a = hash(s, k, 41) * 6.283, q = 2 + hash(s, k, 42) * 11, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q, g = classAt(px, py);
      if ((g !== C.COURT && g !== C.QUAY && g !== C.PAVE && g !== C.FLAGS && g !== C.TERRACE) || !clear(px, py, 1.5)) continue;
      const b = heightAt(px, py); put++;
      add({ k: "lathe", x: px, y: py, prof: [[b, 0.12], [b + 2.1, 0.12]], tex: Tex.PLAIN, c: 0x6b4a33, seed: k });
      add({ k: "lathe", x: px, y: py, prof: [[b + 2.1, 1.55], [b + 2.35, 1.5], [b + 2.9, 0.12]], tex: Tex.PLAIN, c, seed: k });
    }
  }

  // people, where people walk
  for (const [gx, gy] of lattice(5.9)) {
    const k = Math.round(gx * 10) * 5167 + Math.round(gy * 10), x = gx + hash(k, 43) * 5.9, y = gy + hash(k, 44) * 5.9, c = classAt(x, y), v = hash(k, 45);
    if (v > (c === C.QUAY || c === C.PAVE || c === C.MARBLE ? 0.5 : c === C.COBBLE ? 0.35 : c === C.PATH || c === C.SAND || c === C.WOOD ? 0.25 : c === C.SHINGLE ? 0.07 : c === C.SIDEWALK ? 0.12 : 0) * (x < -5900 && rural(x, y) ? 0.03 : wild(x) && y < 10700 && (x < 21000 || !resort(x, y)) ? 0.02 : 1) || !clear(x, y, 0.6) || (c === C.SIDEWALK && Math.hypot(x + 5930, y + 8160) < 420)) continue;   // nobody walks round the junction
    person(x, y, k);
  }

  // street lamps
  for (const r of roads) if (r.rank >= 1 && !r.wide?.tracks && !isLara(r.w.id)) walk(r.p, r.old ? 17 : 24, 8, (x, y, dx, dy, at) => {
    if (r.far && r.rank < 5 && (!lived(x, y) || Math.round(at / 24) % 2)) return;   // in a village every other one
    const side = Math.round(at) % 2 ? 1 : -1, o = side * (r.width / 2 + (r.old ? -0.2 : 0.5)), px = x - dy * o, py = y + dx * o, c = classAt(px, py);
    if (c !== C.SEA && c !== C.SETTS && !(c === C.ASPHALT && (r.w.id === GATE || avenue.zone(px, py) || tourismRoad(px, py))) && !mevlana(px, py) && !olbia(px, py) && !beachpark(px, py) && !bogacay(px, py) && !aktur(px, py) && !migros(px, py) && c !== 255 && !built(px, py) && (lifted.has(r.w.id) || !below(px, py))) add({ k: "lamp", x: px, y: py, b: heightAt(px, py), h: r.old ? 3.6 : 7, warm: r.old || r.rank < 3 });
  });
  // the port and the free zone work through the night: lamps along their lanes, floodlights on masts over the yards
  for (const r of roads) if (r.rank === 0) walk(r.p, 26, 9, (x, y, dx, dy, at) => {
    const side = Math.round(at / 26) % 2 ? 1 : -1, px = x - dy * side * (r.width / 2 + 0.6), py = y + dx * side * (r.width / 2 + 0.6);
    if (classAt(px, py) === C.YARD && !built(px, py)) add({ k: "lamp", x: px, y: py, b: heightAt(px, py), h: 7, warm: false });
  });
  for (const [x, y] of hallLamps) add({ k: "lamp", x, y, b: heightAt(x, y), h: 5.6, warm: false });
  for (const [gx, gy] of lattice(64)) for (let k = 0; k < 9; k++) {
    const x = gx + Math.cos(k * 2.4) * k * 2.6, y = gy + Math.sin(k * 2.4) * k * 2.6;
    if (x > -3500 || classAt(x, y) !== C.YARD || !clear(x, y, 2.5)) continue;
    const b = heightAt(x, y);
    box(x, y, [1, 0], 0.7, 0.7, b, b + 21.5, { wc: 0xb9bec1, rc: 0xd9dcdb }); box(x, y, [1, 0], 3.4, 1, b + 21.2, b + 22, { wc: 0xe9ebea, rc: 0xf4f4f0 }); add({ k: "lamp", x, y, b, h: 22, warm: false });
    break;
  }
  for (const w of tagged) if (/^(footway|pedestrian)$/.test(w.tags!.highway ?? "") && !w.tags!.aeroway) walk(line(w), 21, 6, (x, y) => {
    if (!rural(x, y) && coastAt(x, y) > 0 && !built(x, y) && !avenue.zone(x, y) && !mevlana(x, y) && !belediye(x, y) && !oteller(x, y) && !olbia(x, y) && !beachpark(x, y) && !bogacay(x, y) && !aktur(x, y) && !migros(x, y) && !duden(x, y)) add({ k: "lamp", x, y, b: heightAt(x, y), h: 3.8, warm: true });
  });

  const courses: Course[] = [...bogacayCourses(), ...dudenCourses(), ...waters.courses().map(c => ({ ...c, line: c.line.filter(q => !dudenWater(...q)) })).filter(c => c.line.length > 1), ...canals.map(w => ({ line: line(w), half: CANAL.water / 2 + 1.5, speed: 0.9 }))];
  const still = waters.pooled;   // nothing runs in ponds and lakes
  for (const w of tagged) if (closed(w) && natural(w) && /^(pond|lake|reservoir|fishpond|lagoon)$/.test(w.tags!.water ?? "") && inView(line(w))) fillPoly(terra, ring(w), (iy, a, b) => still.fill(1, iy * TW + a, iy * TW + b + 1));
  const onward = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.PAVE, C.RAIL, C.BALLAST, C.SEA]);   // under it, or into it, water goes on
  const leads = (x: number, y: number) => x < GX || y < GY || x > GX + TW || y > GY + TH || coastAt(x, y) < 25 || [5, 10].some(r => [0, 1, 2, 3, 4, 5, 6, 7].some(k => onward.has(classAt(x + Math.cos(k * Math.PI / 4) * r, y + Math.sin(k * Math.PI / 4) * r))));

  raiseFences(cast, cls, ter, C.FENCE);   // last: nothing above should shy away from them

  // ---- where things move, and names ---------------------------------------------------------------------
  const lanes: { kind: "car" | "tram"; line: P[]; from: number; to: number; way: number; under?: boolean; over?(i: number, q: P): boolean }[] = [];   // over: is a point on a deck, or on the way up to one, so that no other deck hides it?
  const above = (id: number, long: number, back = false) => (i: number, q: P) => !roadLift.overhead(id, ...q) && (BRIDGES.has(id) || VIADUCTS.has(id) || raised(id, back ? long - i * 3 : i * 3) || (onViaduct(id) && over?.up(...q) === true) || (high?.carries(id) === true && high.up(...q)));
  const shift = (p: P[], by: number | ((at: number) => number)): P[] => { const out: P[] = []; walk(p, 3, 0, (x, y, dx, dy, at) => { const o = typeof by === "number" ? by : by(at); out.push([x + dy * o, y - dx * o]); }); return out; };
  for (const r of roads) if (!r.old && r.rank >= 1 && lengthOf(r.p) > 9) {
    const [a, b] = [r.w.nodes[0], r.w.nodes.at(-1)!];
    if (r.wide?.tracks) { for (const t of r.wide.tracks) lanes.push({ kind: "car", line: shift(t, 0), from: a, to: b, way: r.w.id, over: above(r.w.id, lengthOf(t)) }); continue; }
    // cars park on the left of a side street and on both sides of a wider one
    const long = lengthOf(r.p), past = r.wide?.lanes ?? lanesPast(r.w.id, r.p), [out, back] = past ? [past[0], (at: number) => past[1](long - at)] : r.oneway ? [r.rank === 1 ? 0.9 : 0, 0] : r.rank === 1 ? [1.95, 0] : r.rank <= 3 ? [0.95, 0.95] : [r.width * 0.23, r.width * 0.23];
    // where there are several lanes one way, cars keep to the middle of each
    const n = Math.round(r.width / 3.4), wide = r.width / n, across = divided.has(r) ? [[-2.35, 0], [0.45, 0]] : past || (r.oneway ? r.rank < 2 || n < 2 : r.rank < 4 || n < 4) ? [[out, back]] : r.oneway ? Array.from({ length: n }, (_, k) => [((n - 1) / 2 - k) * wide, 0]) : Array.from({ length: n >> 1 }, (_, k) => [r.width / 2 - (k + 0.5) * wide, r.width / 2 - (k + 0.5) * wide]);
    for (const [there, home] of across) {
      lanes.push({ kind: "car", line: shift(r.p, there), from: a, to: b, way: r.w.id, over: above(r.w.id, long) });
      if (!r.oneway) lanes.push({ kind: "car", line: shift([...r.p].reverse(), home), from: b, to: a, way: r.w.id, over: above(r.w.id, long, true) });
    }
  }
  for (const w of tunnels) { const p = line(w), [a, b] = [w.nodes[0], w.nodes.at(-1)!]; if (isAvenue(w.id)) { for (const t of avenueRoad(w.id, p, avenue).tracks!) lanes.push({ kind: "car", line: shift(t, 0), from: a, to: b, way: w.id, under: true }); continue; } const one = w.tags!.oneway === "yes", o = one ? 0 : 2; lanes.push({ kind: "car", line: shift(p, o), from: a, to: b, way: w.id, under: true }); if (!one) lanes.push({ kind: "car", line: shift(p.toReversed(), o), from: b, to: a, way: w.id, under: true }); }
  for (const w of rails) lanes.push({ kind: "tram", line: shift(railLine.get(w.id)!, 0), from: w.nodes[0], to: w.nodes.at(-1)!, way: w.id, over: above(w.id, 0) });

  const names = new Map<string, Place & { n: number }>();
  const kindOf = (t: Record<string, string>) => t.highway === "bus_stop" ? "Otobüs durağı" : t.landuse === "cemetery" ? "Mezarlık" : t.highway ? "Sokak" : t.building === "mosque" || t.amenity === "place_of_worship" ? "İbadet yeri" : t.leisure === "park" ? "Park" : t.tourism === "hotel" || t.tourism === "guest_house" || t.tourism === "hostel" ? "Konaklama"
    : /^(restaurant|cafe|bar|pub|fast_food)$/.test(t.amenity ?? "") ? "Yeme içme" : t.tourism === "museum" ? "Müze" : t.historic || t.tourism === "attraction" ? "Tarihi yer" : t.railway === "tram_stop" ? "Tramvay durağı" : t.place ? "Semt" : t.amenity === "school" ? "Okul" : t.shop === "mall" ? "Alışveriş merkezi" : "";
  const note = (name: string, t: Record<string, string>, x: number, y: number) => {
    if (duden(x, y)) name = DUDEN_NAMES[name] ?? name; else name = akvaryum(x, y) ? AKVARYUM_NAMES[name] ?? name : hastane(x, y) ? HASTANE_NAMES[name] ?? name : yedimehmet(x, y) || YEDI_NAMES[name] ? YEDI_NAMES[name] ?? name : kulturName(name, x, y);
    const kind = name && kindOf(t);
    const [px, py] = toPx(x, y, 40);
    if (!kind || px < 40 || py < 40 || px > W - 40 || py > H - 40 || beyond(x, y) > -60) return;
    const k = `${name}|${kind}`, was = names.get(k);
    if (!was) names.set(k, { name, kind, x, y, n: 1 }); else if (kind !== "Sokak") was.n++;
  };
  for (const n of nodes.values()) if (n.tags?.name) note(n.tags.name, n.tags, ...project(n.lon, n.lat));
  for (const w of mapped) if (w.tags!.name) { const p = line(w); note(w.tags!.name, w.tags!, ...(closed(w) ? centroid(ring(w)) : p[p.length >> 1])); }

  return { cls, ter, coastD, cast, rim, flow: currents(courses, still, leads, (x, y) => Math.max(waters.white(x, y), dudenWhite(x, y))), shapes, lanes, below, places: [...names.values()].map(({ n: _n, ...p }) => p), heightAt, stats: { buildings: homes.length, trees: shapes.filter(s => s.k === "tree" || s.k === "palm").length, cars: [...parked.values()].reduce((s, l) => s + l.length, 0) } };
}
