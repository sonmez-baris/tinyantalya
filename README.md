<p align="center">
  <a href="https://tinyantalya.com"><img src="src/banners/share.jpg" alt="The name tinyantalya built of red-roofed houses, standing in the sea off Antalya's old harbour, with a seaplane looping above it" width="100%"></a>
</p>

<h1 align="center">tinyantalya</h1>

<p align="center">
  Antalya, Türkiye as one enormous isometric pixel map, drawn entirely in code.<br>
  Wander its streets, fly over it, race through it, or start a dogfight above the old harbour.
</p>

<p align="center">
  <a href="https://tinyantalya.com"><b>Open the map → tinyantalya.com</b></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-d8643c" alt="Code: MIT"></a>
  <img src="https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/PixiJS-8-e72264" alt="PixiJS 8">
</p>

| Day | Night |
| --- | --- |
| ![Kaleiçi and its marina by day](docs/day.webp) | ![The same view at night, with lit windows and street lamps](docs/night.webp) |

## What it is

The map runs from the Beydağları mountains in the west to the resort hotels of Kundu and Belek and The Land of Legends in the east. At full size it is **331,776 × 258,048 pixels**, six pixels to the metre.

- **Real places.** Streets, building footprints and the positions of landmarks come from open map data. 360 landmarks are marked, and about 7,500 streets and places can be searched.
- **Drawn by code.** A TypeScript renderer paints every wall, roof, tree and wave. No image AI was used.
- **Landmarks built by hand.** Kaleiçi, the Düden falls, the Expo grounds, the hotels of Kundu and Belek, The Land of Legends and many others each have code of their own, measured against satellite images and photographs.
- **Rules fill the gaps.** Where the data is silent, seeded rules decide most storeys, roofs, trees, cars and people, so the city comes out the same every time.
- **It moves.** Cars, trams, boats and gulls, breaking waves, running rivers, waterfalls and a turning Ferris wheel.
- **Day and night**, a tilt-shift blur as strong as one likes, a minimap, touch controls, and an interface in Turkish and English.

## Games

| Fly | Race | Dogfight |
| --- | --- | --- |
| ![A seaplane over the marina](src/banners/fly.webp) | ![A car on the circuit](src/banners/race.webp) | ![Two fighters in a dogfight](src/banners/duel.webp) |
| Take a seaplane, biplane, jet or airliner over the city. | Drive laps against the clock, and your own ghost, on two circuits. | Fight an AI pilot with cannon, missiles and flares in a Kaan, F-16 or F-35. |

Planes cast their shadows on roofs and hillsides, and pass behind whatever is taller than they are.

<details>
<summary><b>Keyboard controls</b></summary>

| Where | Keys |
| --- | --- |
| Map | arrows move, `+` `-` zoom, `/` search, `N` night, `M` minimap, `D` tilt-shift, `P` landmarks, `H` back to Kaleiçi |
| Start a game | `F` fly, `R` race, `G` dogfight |
| Flying | `←` `→` turn, `↑` `↓` climb and dive, `W` `S` speed, `Q` `E` roll, `Space` loop, `C` next plane, `V` sound |
| Racing | `↑` gas, `↓` brake and reverse, `←` `→` steer, `Space` handbrake, `R` restart, `T` circuits, `C` next car |
| Dogfight | `←` `→` turn, `↑` `↓` climb and dive, `Space` fire, `F` missile, `X` flares, `W` `S` speed, `Q` `E` roll, `C` next plane |

</details>

## How it works

```mermaid
flowchart LR
  A[Open map data] -->|npm run fetch| B[data/raw]
  B --> C[Scene: terrain, ground, shapes]
  H[Hand-made landmarks] --> C
  C -->|npm run render| D[Tiles, heights, traffic lanes]
  D --> E[PixiJS viewer]
  D -->|waves, falls, wheel, race| F[Data for what moves]
  F --> E
```

1. **Fetch.** `pipeline/fetch.ts` downloads streets, footprints, land cover and terrain.
2. **Build the scene.** `pipeline/scene.ts` turns them into ground, shadows and a list of simple shapes, and adds the hand-made places.
3. **Paint.** `pipeline/render.ts` paints the map in 1024-pixel tiles by day and by night, section by section because the whole city does not fit in memory, then joins them into a ten-level image pyramid.
4. **View.** The site in `src/` loads only the tiles on screen. It also gets the height of every pixel, which is how planes and cars know what they fly into or hide behind.

| Path | What is there |
| --- | --- |
| `pipeline/` | Downloading, the renderer, and one file or folder for each hand-made place |
| `src/` | The viewer and the games |
| `data/raw/` | What the pipeline downloads, and a few extracted files that come with the repository |
| `public/data/` | The finished map (generated, not in the repository) |

## Draw your own city

The repository is here for the technique, not for making a second Antalya. The finished map is not included, nor are the files that were measured on satellite images, because those pictures are not ours to pass on.

There is no single setting that switches cities: Antalya's own places are wired into the scene. The renderer and the viewer underneath them are general.

**Take over almost unchanged**

| File | What it gives you |
| --- | --- |
| `pipeline/paint.ts`, `render.ts` | The painter, by day and night, and the tile pyramid |
| `pipeline/shapes.ts`, `props.ts`, `build.ts` | The few shapes everything is made of, and a kit for building landmarks: domes, towers, terraces, courtyards |
| `pipeline/grid.ts`, `dem.ts`, `cover.ts` | Geometry, noise, terrain and land cover |
| `src/` | The viewer, the traffic and the games |

A few Antalya coordinates are left in them: the beaches and piers in `shapes.ts`, two river mouths and the waterfalls in `paint.ts`, and the routes of boats and gulls in `src/life.ts`.

**Change for your city**

1. `pipeline/geo.ts`: the area, the centre, which way is up, the size in tiles, and the sections it is painted in.
2. `pipeline/fetch.ts`: the ESA WorldCover sheet, which is named after its corner (`N36E030`), and the two offsets that go with it.
3. `pipeline/region.ts`: the outline where the map ends and the clouds begin.
4. `pipeline/scene.ts`: keep the general rules for streets, buildings and trees, and take out the calls to Antalya's places. Each of those lives in a file of its own, such as `kaleici.ts` or `kundu/`, and shows how to build one by hand.
5. `data/raw/`: delete `extra-buildings.json` so that it is downloaded for your area. Empty `heights.json` and `boulevard-storeys.json` to `{}`.
6. `pipeline/places.ts`, `src/texts/` and `src/english.ts`: the landmarks, what their cards say, and their English names. `pipeline/circuit.ts` and `src/routes.ts`: the race circuits.

**Then draw it.** You need [Bun](https://bun.sh) to install the packages, and a recent Node.js that runs TypeScript files directly (22.18 or newer; developed on 26).

```sh
bun install
npm run fetch                     # download the open data
node pipeline/render.ts 174_87    # paint one tile, by column and row, for a quick look
npm run map                       # draw everything
npm run dev                       # open the viewer on your map
```

> [!TIP]
> Start with a small area. Antalya's finished map takes about **17 GB**. The renderer works on two sections at a time, and each can take up to 3 GB of memory.

**Publish it.** The site runs on Cloudflare Workers, and the tiles are served from a storage bucket of their own.

- Put your own domain in `cloudflare.config.ts`.
- Put your account in a file `.env`, as `CLOUDFLARE_ACCOUNT_ID=...`. Git ignores that file.
- Replace the map's address, `map.tinyantalya.com`, in `src/data.ts`, `vite.config.ts` and `index.html`.
- Run `npm run deploy`.

## License and data

The **code** is released under the [MIT License](LICENSE). The data, and pictures made from it, keep the terms of their sources:

| Source | Used for | Terms |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Streets, buildings, places | © OpenStreetMap contributors, ODbL |
| [Overture Maps](https://docs.overturemaps.org/attribution/) | Footprints OpenStreetMap lacks (`extra-buildings.json`) | ODbL |
| [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas), TU Munich | Building heights (`heights.json`); in the published map also footprints in Kepez; adapted | CC BY-NC 4.0 |
| [ESA WorldCover 2021](https://esa-worldcover.org) | Land cover | © ESA WorldCover project, contains modified Copernicus Sentinel data (2021), CC BY 4.0 |
| [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Elevation | [Attribution of its sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| [Geist](https://github.com/vercel/geist-font) | Typeface | [SIL Open Font License 1.1](src/fonts/OFL.txt) |

> [!NOTE]
> GlobalBuildingAtlas data is for **non-commercial use only**, and so is a map drawn with it. Your own city, drawn without `heights.json`, is free of that limit.

Names and designs of the hotels, cars and aircraft shown belong to their owners. This project is not affiliated with any of them.

## Credits

Made by [Barış Sönmez](https://barissonmez.com.tr). The steep, roofs-first camera follows [tinygyn](https://tinygyn.com).
