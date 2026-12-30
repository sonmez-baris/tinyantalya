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
  <a href="LICENSE"><img src="https://img.shields.io/badge/viewer_%26_games-MIT-d8643c" alt="Viewer and games: MIT"></a>
  <img src="https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/PixiJS-8-e72264" alt="PixiJS 8">
</p>

| Day | Night |
| --- | --- |
| ![Kaleiçi and its marina by day](docs/day.webp) | ![The same view at night, with lit windows and street lamps](docs/night.webp) |

> [!NOTE]
> This repository holds the **viewer and the games**, open source under the MIT License. The engine that draws the map is not open source.

## What it is

The map runs from the Beydağları mountains in the west to the resort hotels of Kundu and Belek and The Land of Legends in the east. At full size it is **331,776 × 258,048 pixels**, six pixels to the metre.

- **Real places.** Streets, building footprints and the positions of landmarks come from open map data. 360 landmarks are marked, and about 7,500 streets and places can be searched.
- **Drawn by code.** A TypeScript renderer paints every wall, roof, tree and wave. No image AI was used.
- **Landmarks built by hand.** Kaleiçi, the Düden falls, the Expo grounds, the hotels of Kundu and Belek, The Land of Legends and many others each have code of their own, measured against satellite images and photographs.
- **Rules fill the gaps.** Where the data is silent, seeded rules decide most storeys, roofs, trees, cars and people, so the city comes out the same every time.
- **It moves.** Cars, trams, boats and gulls, breaking waves, running rivers, waterfalls, fountains, a turning Ferris wheel, and the coasters, carousels, gondolas and wave pools of The Land of Legends.
- **Day and night**, a tilt-shift blur as strong as one likes, a minimap, touch controls, and an interface in Turkish and English.

## Games

| Fly | Race | Dogfight |
| --- | --- | --- |
| ![A seaplane over the marina](src/banners/fly.webp) | ![A car on the circuit](src/banners/race.webp) | ![Two fighters in a dogfight](src/banners/duel.webp) |
| Take a seaplane, biplane, jet or airliner over the city. | Drive laps against the clock, and your own ghost, on two circuits. | Fight one AI pilot at a time, or up to five at once, with cannon, missiles and flares in a Kaan, F-16 or F-35. |

Planes cast their shadows on roofs and hillsides, and pass behind whatever is taller than they are.

<details>
<summary><b>Keyboard controls</b></summary>

| Where | Keys |
| --- | --- |
| Map | arrows move, `+` `-` zoom, `/` search, `N` night, `M` minimap, `D` tilt-shift, `P` landmarks, `H` back to Kaleiçi |
| Start a game | `F` fly, `R` race, `G` dogfight |
| Flying | `A` `D` turn, `W` `S` speed, `↑` `↓` climb and dive, `←` `→` roll, `Space` loop, `C` next plane, `V` sound |
| Racing | `↑` gas, `↓` brake and reverse, `←` `→` steer, `Space` handbrake, `R` restart, `T` circuits, `C` next car |
| Dogfight | `A` `D` turn, `W` `S` speed, `↑` `↓` climb and dive, `←` `→` roll, `Space` fire, `E` missile, `Q` flares, `C` next plane |
| Manoeuvres | hold `←` or `→` with `↑` for a barrel roll; let go on your side and `↑` turns hard; let go on your back and `↑` is a split-S, if you are high enough |

</details>

## What is in this repository

The map arrives as image tiles by day and by night, with the height of every pixel beside them. The code here does the rest:

- **Viewer.** Loads only the tiles on screen, with PixiJS, and lays clouds, waves, rivers, traffic and the blur over them.
- **Depth.** From the heights, planes and cars know what they fly into and what they pass behind.
- **Games.** Flying, racing and the dogfight, with their planes, cars, sounds and AI pilots.
- **Words.** The cards of the landmarks and the interface, in Turkish and English.

| Path | What is there |
| --- | --- |
| `src/` | The viewer and the games |
| `src/texts/` | What the cards say |
| `index.html` | The page |

Not here: the engine that draws the map, and the map itself. Comments that mention `pipeline/` mean that engine. The viewer reads its map from `public/data/`, so `npm run dev` and `npm run build` need one there; `npm run check` works without.

## License and data

The **code in this repository** is released under the [MIT License](LICENSE). The published map is not part of it, and keeps the terms of its sources:

| Source | Used for | Terms |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Streets, buildings, places | © OpenStreetMap contributors, ODbL |
| [Overture Maps](https://docs.overturemaps.org/attribution/) | Footprints OpenStreetMap lacks | ODbL |
| [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas), TU Munich | Building heights, and footprints in Kepez; adapted | CC BY-NC 4.0 |
| [ESA WorldCover 2021](https://esa-worldcover.org) | Land cover | © ESA WorldCover project, contains modified Copernicus Sentinel data (2021), CC BY 4.0 |
| [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Elevation | [Attribution of its sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| [Geist](https://github.com/vercel/geist-font) | Typeface | [SIL Open Font License 1.1](src/fonts/OFL.txt) |

> [!NOTE]
> GlobalBuildingAtlas data is for **non-commercial use only**, and so is the map drawn with it.

Names and designs of the hotels, cars and aircraft shown belong to their owners. This project is not affiliated with any of them.

## Credits

Made by [Barış Sönmez](https://barissonmez.com.tr). The steep, roofs-first camera follows [tinygyn](https://tinygyn.com).
