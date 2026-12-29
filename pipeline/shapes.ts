// What the map is made of: ground classes, kinds of wall and roof, and the shapes that stand on the ground.
import type { P } from "./geo.ts";
import { smooth } from "./grid.ts";
import type { Sign } from "./signs.ts";

export const C = {
  SEA: 0, PLOT: 1, COURT: 2, SIDEWALK: 3, ASPHALT: 4, COBBLE: 5, PAVE: 6, GRASS: 7, PATH: 8, LINE: 9, SAND: 10, QUAY: 11,
  WATER: 12, RIM: 13, BALLAST: 14, RAIL: 15, STEPS: 16, PITCH: 17, WOOD: 18, ROCK: 19, PARKING: 20,
  FLAGS: 21, CONCRETE: 22, TERRACE: 23, GARDEN: 24, FENCE: 25, MARBLE: 26, GRANITE: 27, BEDS: 28, GRAVES: 29, SHINGLE: 30, SOIL: 31, WOODS: 32, FIELD: 33, CLAY: 34, RETAIN: 35, PORTAL: 36, SQUARE: 37, POND: 38, LAWN: 39, BRICKS: 40, RIVER: 41, CROPS: 42, RESORT: 43, DUNE: 44, ORCHARD: 45, RUBBLE: 46, YARD: 47, GROVE: 48, REEDS: 49, SETTS: 50, HARD: 51, ACRYLIC: 52, PAVERS: 53, KORDON: 54, CYCLE: 55, TARTAN: 56, SLATE: 57, DECK: 58, RUBBER: 59, AZURE: 60, COBALT: 61, PLAZA: 62, AMBER: 63, UMBER: 64, SLABS: 65, SCREE: 66, GRAVEL: 67, MAQUIS: 68, APRON: 69, RUNWAY: 70, RUT: 71, AIRFIELD: 72, TARMAC: 73, SIGNAL: 74, SHOULDER: 75, MOWN: 76, LOOSE: 77, KERB: 78, OLBIA: 79, RUSSET: 80, BOARDS: 81, OCHRE: 82, ROSE: 83, BARK: 84, BASALT: 85, WEED: 86, FAIR: 87, EARTH: 88, SPRING: 89, SOWN: 90, TILLED: 91, FALLOW: 92, STRIPES: 93, ANDESITE: 94, GREEN: 95,
} as const;
export const Wall = { FLATS: 0, OLD: 1, STONE: 2, PLAIN: 3, GLASS: 4, CAR: 5, ARCHES: 6, CLOCK: 7, MALL: 8, PATCHWORK: 9, TOWER: 10, BALCONY: 11, RIBBON: 12, STADIUM: 13, AQUA: 14, CUBES: 15, BRICK: 16, PALACE: 17, CURTAIN: 18, FINS: 19, DECKS: 20, SCHOOL: 21, BANDS: 22, LOUVRES: 23, SLOTS: 24, TERRACED: 25, AWNINGS: 26, OGIVE: 27, MIGROS: 28, WARD: 29, PIERS: 30, CITY: 31, LOGGIA: 32, TRAVERTINE: 33 } as const;
export const Roof = { FLAT: 0, HIP: 1, METAL: 2, PLAIN: 3, PANEL: 4, VINE: 5, PYRAMID: 6, FAN: 7, VAULT: 8, GLASSHOUSE: 9, SLAB: 10, SOLAR: 11, TENT: 12, SEAM: 13 } as const;
export const Tex = { PLAIN: 0, FLUTES: 1, STONE: 2, LEAD: 3, TILES: 4, SWIRL: 5 } as const;

/** Walls round a counter-clockwise outline and a roof on it. */
export interface Prism { k: "prism"; pts: P[]; b: number; t: number; wall: number; roof: number; wc: number; rc: number; seed: number; slope: number; floor: number; shop: boolean; car?: boolean; airy?: boolean; bright?: boolean; plane?: [number, number, number]; neon?: number; sign?: Sign; accent?: number }   // airy: too open to cast a shadow; bright: its walls take none, for those the sun only grazes; plane: a SLAB's or a SEAM's top is at height [0] x + [1] y + [2], at most t; neon: the colour it shines in at night, here and below; accent: the second colour of a CITY's or a LOGGIA's walls
/** A solid of revolution: [height, radius] from the bottom up. */
export interface Lathe { k: "lathe"; x: number; y: number; prof: P[]; tex: number; c: number; seed: number; lit?: boolean; gores?: number[]; neon?: number }   // gores: the colours of the strips it is sewn from, going round
export interface Tree { k: "tree"; x: number; y: number; b: number; r: number; h: number; kind: "leaf" | "citrus" | "pine" | "cypress" | "bush"; seed: number }
export interface Palm { k: "palm"; x: number; y: number; b: number; h: number; r: number; seed: number }
export interface Lamp { k: "lamp"; x: number; y: number; b: number; h: number; warm: boolean }
/** Water going over a cliff: from (x, y) at height t it lands `out` metres away along the unit vector (dx, dy), in an arc or by a `path` of its own: x, y, height, how wide.
 * `low`: how high the water lies that it falls into, 0 for the sea; `wash`: how wide the sheet of foam it makes begins, 0 where a neighbour's covers it; `drift`: which way that goes. */
export interface Fall { k: "fall"; x: number; y: number; dx: number; dy: number; w: number; t: number; out: number; seed: number; path?: [number, number, number, number][]; wash?: number; drift?: P; low?: number }
/** A part of a statue or a mast, or a stretch of cable: a rod from one point to another, r0 thick where it starts and r1 where it ends. */
export interface Limb { k: "limb"; from: [number, number, number]; to: [number, number, number]; r0: number; r1: number; c: number; airy?: boolean; dark?: boolean; neon?: number }   // dark: not floodlit at night, as statues are
/** The Turkish flag, flying to the right of a pole at (x, y): its top at height t, g metres high. */
export interface Flag { k: "flag"; x: number; y: number; t: number; g: number }
export type Shape = Prism | Lathe | Tree | Palm | Lamp | Fall | Limb | Flag;
/** What is known about a building whose shape is just its outline. */
export type Known = { floors: number } & Pick<Prism, "wall" | "roof" | "wc" | "rc"> & Partial<Pick<Prism, "slope" | "floor" | "accent">>;

export interface Route { kind: "car" | "tram"; pts: number[]; next: number[]; old: boolean; busy: boolean; halts: [number, number][] }   // halts: how far along it a light holds the cars back, and which one; busy: a main road's lane; pts: x, y, light (0 shade, 1 sun, 2 under ground) triplets in map pixels
/** `zoom`: how close to fly in, for places too big for the usual distance. */
export interface Place { name: string; kind: string; x: number; y: number; zoom?: number }

/** 1 round the port's basins: quays instead of beach or cliff. */
export const port = (x: number, y: number) => (x < -3800 ? smooth(-9800, -9760, y) * (1 - smooth(-8200, -8165, y)) : 0);
const between = (a: number, b: number, v: number) => smooth(a - 60, a, v) * (1 - smooth(b, b + 60, v));
/** 1 along the beaches of Konyaaltı and Lara, and the two small ones at Karpuzkaldıran: the land comes down to the water without a cliff; south of Sarısu the mountains do, but for Topçam with the marina, and Büyük Çaltıcak. */
export const beachy = (x: number, y: number) => (x > 0 ? smooth(8745, 8800, x) : y < -12000 ? Math.max(between(-13960, -12330, y), between(-15620, -15020, y)) : (1 - smooth(-1182, -1160, y)) * smooth(-11900, -11700, y) * (1 - smooth(-1925, -1885, x)) * (1 - port(x, y)));
/** Between the Aksu and Belek's hotels the turtles have the sand to themselves. */
export const wild = (x: number) => (x > 18700 && x < 21310) || (x > 21700 && x < 21980);
/** The two breakwaters at the mouth of the Aksu, and the marina south of Topçam. */
export const jetty = (x: number, y: number) => (x > 18330 && x < 18640 && y < 6668 + (x - 18330) * 0.42) || (x < -4600 && y > -13765 && y < -13180);
