// Downloads the raw data for the drawing into data/raw. Finished files are kept: delete one to refresh it.
import { access, mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { DuckDBInstance } from "@duckdb/node-api";
import { BBOX, PPM, project, W, X0 } from "./geo.ts";
import { beyond } from "./region.ts";

const RAW = "data/raw";
const UA = { "User-Agent": "tinyantalya/0.1 (non-commercial map)" };
await mkdir(RAW, { recursive: true });
const have = (f: string) => access(`${RAW}/${f}`).then(() => true, () => false);

// OpenStreetMap: the API's map call in small boxes (it refuses more than 50,000 nodes at a time)
if (!(await have("osm.json"))) {
  const COLS = 105, ROWS = 40, all = new Map<string, unknown>();
  const dx = (BBOX.e - BBOX.w) / COLS, dy = (BBOX.n - BBOX.s) / ROWS;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    // the drawing is turned: a box none of whose points come near it isn't needed
    const near = [0, 0.5, 1].some(i => [0, 0.5, 1].some(j => { const [x, y] = project(BBOX.w + (c + i) * dx, BBOX.s + (r + j) * dy); return x > -X0 - 60 && x < W / PPM - X0 + 60 && y > (x < -2500 ? -31500 : Math.max(-3000, (x - 8300) * 0.69 - 900)) && beyond(x, y) < 160; }));
    if (!near) continue;
    const box = [BBOX.w + c * dx, BBOX.s + r * dy, BBOX.w + (c + 1) * dx, BBOX.s + (r + 1) * dy].map(v => v.toFixed(5));
    const res = await fetch(`https://api.openstreetmap.org/api/0.6/map.json?bbox=${box}`, { headers: UA });
    if (!res.ok) throw new Error(`OSM ${res.status} for ${box}: ${await res.text()}`);
    for (const el of ((await res.json()) as { elements: { type: string; id: number }[] }).elements) all.set(el.type + el.id, el);
  }
  // the outline of a beach or a river runs far past the edge of the boxes
  for (const r of [...all.values()] as { type: string; id: number; tags?: Record<string, string> }[]) if (r.type === "relation" && (r.tags?.natural === "beach" || r.tags?.water === "river")) {
    const res = await fetch(`https://api.openstreetmap.org/api/0.6/relation/${r.id}/full.json`, { headers: UA });
    if (!res.ok) throw new Error(`OSM ${res.status} for relation ${r.id}`);
    for (const el of ((await res.json()) as { elements: { type: string; id: number }[] }).elements) all.set(el.type + el.id, el);
  }
  await writeFile(`${RAW}/osm.json`, JSON.stringify([...all.values()]));
  console.log(`osm.json: ${all.size} elements`);
}

// Overture: the footprints OpenStreetMap doesn't have (Microsoft's, traced from imagery)
if (!(await have("extra-buildings.json"))) {
  const index = await (await fetch("https://overturemaps-us-west-2.s3.amazonaws.com/?prefix=release/&delimiter=/")).text();
  const release = [...index.matchAll(/release\/(\d{4}-\d\d-\d\d\.\d+)\//g)].map(m => m[1]).sort().at(-1);
  const db = await (await DuckDBInstance.create()).connect();
  await db.run("install httpfs; load httpfs; install spatial; load spatial; set s3_region='us-west-2'");
  const rows = await db.runAndReadAll(`select ST_AsGeoJSON(geometry) g
    from read_parquet('s3://overturemaps-us-west-2/release/${release}/theme=buildings/type=building/*', hive_partitioning=1)
    where bbox.xmin between ${BBOX.w} and ${BBOX.e} and bbox.ymin between ${BBOX.s} and ${BBOX.n} and sources[1].dataset <> 'OpenStreetMap'`);
  const polys = rows.getRows().map(r => JSON.parse(String(r[0])));
  await writeFile(`${RAW}/extra-buildings.json`, JSON.stringify(polys));
  console.log(`extra-buildings.json: ${polys.length} footprints (Overture ${release})`);
}

// What covers the ground: ESA WorldCover 2021, 10 m to a cell; one of its 3-degree sheets (86 MB) cut down to the drawing
if (!(await have("landcover.png"))) {
  const res = await fetch("https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N36E030_Map.tif");
  if (!res.ok) throw new Error(`land cover ${res.status}`);
  const KEY = new Map([[0x006400, 10], [0xffbb22, 20], [0xffff4c, 30], [0xf096ff, 40], [0xfa0000, 50], [0xb4b4b4, 60], [0x0064c8, 80], [0x0096a0, 90]]);   // the sheet is drawn in colours
  const { data, info } = await sharp(Buffer.from(await res.arrayBuffer()), { limitInputPixels: false }).extract({ left: Math.round((BBOX.w - 30) * 12000), top: Math.round((39 - BBOX.n) * 12000), width: Math.ceil((BBOX.e - BBOX.w) * 12000), height: Math.ceil((BBOX.n - BBOX.s) * 12000) }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  await sharp(Buffer.from(Array.from({ length: info.width * info.height }, (_, i) => KEY.get((data[i * 3] << 16) | (data[i * 3 + 1] << 8) | data[i * 3 + 2]) ?? 0)), { raw: { width: info.width, height: info.height, channels: 1 } }).png().toFile(`${RAW}/landcover.png`);
  console.log(`landcover.png: ${info.width} x ${info.height}`);
}

// Terrain: Terrarium elevation tiles, zoom 14 (about 7.6 m per pixel here)
const Z = 14, n = 2 ** Z;
const tx = (lon: number) => Math.floor(((lon + 180) / 360) * n);
const ty = (lat: number) => Math.floor(((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n);
for (let x = tx(BBOX.w); x <= tx(BBOX.e); x++) for (let y = ty(BBOX.n); y <= ty(BBOX.s); y++) {
  const f = `dem_${Z}_${x}_${y}.png`;
  if (await have(f)) continue;
  const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`);
  if (!res.ok) throw new Error(`terrain ${res.status} for ${f}`);
  await writeFile(`${RAW}/${f}`, Buffer.from(await res.arrayBuffer()));
  console.log(f);
}
