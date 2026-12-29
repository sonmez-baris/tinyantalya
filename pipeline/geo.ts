// Lon/lat to local metres (x right, y away from the viewer, already turned to the map's heading) and on to map pixels.
export const BBOX = { w: 30.2850, s: 36.6650, e: 31.0600, n: 37.01635 };   // data area, wider than the drawing
export const CENTER = { lon: 30.7045, lat: 36.8842 };                   // Kaleiçi, above the old harbour
export const HEADING = 30;                                              // degrees clockwise from north that point up the screen
export const PITCH = 57;                                                // camera elevation: steep, roofs first, as in tinygyn
export const PPM = 6;                                                   // map pixels per metre across the screen

const R = Math.PI / 180;
const MX = 111320 * Math.cos(CENTER.lat * R), MY = 110980;
const ch = Math.cos(HEADING * R), sh = Math.sin(HEADING * R);
export const SP = Math.sin(PITCH * R), CP = Math.cos(PITCH * R);

export type P = [number, number];
export function project(lon: number, lat: number): P {
  const e = (lon - CENTER.lon) * MX, n = (lat - CENTER.lat) * MY;
  return [e * ch - n * sh, e * sh + n * ch];
}
export function unproject(x: number, y: number): P {
  const e = x * ch + y * sh, n = -x * sh + y * ch;
  return [CENTER.lon + e / MX, CENTER.lat + n / MY];
}

// The drawing: map pixel (0, 0) is local x = -X0, screen height Y0 (metres up the screen). To take in more of the
// city, add whole tiles: a column on the left adds TILE / PPM to X0, a row on top adds it to Y0.
export const TILE = 1024;
export const COLS = 324, ROWS = 252;
export const W = COLS * TILE, H = ROWS * TILE;
export const X0 = 4096 / PPM + (170 * TILE) / PPM, Y0 = 695 + (83 * TILE) / PPM;
export const toPx = (x: number, y: number, h: number): P => [(x + X0) * PPM, (Y0 - (y * SP + h * CP)) * PPM];

// East of Muratpaşa only a band along the coast is drawn: turned to this heading, the shore climbs the screen as it runs
// east. Inland it ends in mist at this line (region.ts has the edge as a whole, with the districts that reach past it); out at sea every tile beyond the
// coloured shallows is the same one.
export const INLAND: P[] = [[-3500, 1330], [7400, 1330], [9000, 1750], [10000, 2560], [12000, 4060], [13000, 4760], [14500, 5460], [16000, 6560], [17500, 7420], [19200, 8300]];
export function inland(x: number): number {
  const i = Math.max(1, INLAND.findIndex(p => p[0] > x)), [a, b] = [INLAND[i - 1], INLAND[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
}

// The drawing is made in sections, some columns and rows of tiles each, because its plan grids wouldn't fit in memory at
// once: from column, to column, from row, to row, and the highest ground that shows on its tiles. A section's grids reach
// past its tiles, so that what stands or casts a shadow near a seam is on both sides, and further down than up, for the
// mountains whose tops rise into view there.
export const SECTIONS = [
  [107, 113, 75, 78, 400], [113, 117, 74, 78, 350], [82, 97, 83, 94, 500], [97, 113, 78, 94, 400], [113, 119, 78, 94, 300],
  [129, 145, 78, 94, 150], [145, 161, 75, 94, 200], [65, 81, 95, 110, 1350], [81, 97, 94, 110, 850], [97, 113, 94, 110, 250],
  [113, 129, 94, 110, 200], [129, 145, 94, 110, 150], [145, 161, 94, 110, 150], [30, 33, 125, 126, 900], [33, 49, 113, 126, 1650],
  [49, 65, 111, 126, 1600], [65, 81, 110, 126, 1300], [81, 97, 110, 126, 550], [97, 113, 110, 126, 250], [113, 129, 110, 126, 400],
  [129, 145, 110, 126, 450], [145, 158, 110, 126, 150], [15, 17, 135, 142, 1000], [17, 33, 126, 142, 1300], [33, 49, 126, 142, 1500],
  [49, 65, 126, 142, 1450], [65, 81, 126, 142, 900], [81, 97, 126, 142, 650], [97, 113, 126, 142, 350], [113, 129, 126, 142, 800],
  [129, 145, 126, 142, 700], [145, 156, 126, 142, 150], [7, 17, 142, 158, 1600], [17, 33, 142, 158, 1600], [33, 49, 142, 158, 1650],
  [49, 65, 142, 158, 2100], [65, 81, 142, 158, 1900], [81, 97, 142, 158, 1850], [97, 113, 142, 158, 900], [113, 129, 142, 158, 1000],
  [129, 145, 142, 158, 1000], [145, 154, 142, 158, 150], [3, 17, 158, 174, 2050], [17, 33, 158, 174, 1900], [33, 49, 158, 174, 2400],
  [49, 65, 158, 174, 2450], [65, 81, 158, 174, 2000], [81, 97, 158, 174, 1750], [97, 113, 158, 174, 1150], [113, 129, 158, 174, 1700],
  [129, 145, 158, 174, 1400], [145, 159, 158, 174, 550], [0, 1, 177, 184, 2050], [1, 17, 174, 188, 2250], [17, 33, 174, 190, 2650],
  [33, 49, 174, 190, 2550], [49, 65, 174, 190, 2700], [65, 81, 174, 190, 2250], [81, 97, 174, 190, 1350], [97, 113, 174, 190, 1400],
  [113, 129, 174, 190, 1750], [129, 141, 174, 183, 1350], [154, 160, 174, 177, 100], [28, 33, 190, 194, 2650], [33, 49, 190, 206, 2600],
  [49, 65, 190, 206, 2750], [65, 81, 190, 206, 2400], [81, 97, 190, 206, 1200], [97, 113, 190, 206, 1600], [113, 129, 190, 206, 1900],
  [129, 136, 195, 205, 1750], [49, 65, 206, 222, 1900], [65, 81, 206, 222, 1850], [81, 97, 206, 222, 1350], [97, 113, 206, 222, 1700],
  [113, 129, 206, 222, 1800], [129, 130, 207, 213, 1200], [65, 81, 222, 238, 1850], [81, 97, 222, 238, 1550], [97, 113, 222, 238, 1550],
  [113, 127, 222, 238, 1750], [74, 81, 238, 241, 1500], [81, 97, 238, 247, 1600], [97, 113, 238, 248, 1600], [113, 118, 238, 241, 1400],
  [161, 177, 84, 102, 100], [177, 193, 82, 98, 100], [193, 209, 84, 98, 100], [209, 225, 80, 98, 100], [225, 241, 71, 89, 100],
  [241, 257, 68, 82, 100], [257, 273, 51, 72, 100], [273, 285, 46, 63, 100], [161, 177, 31, 49, 130], [161, 177, 49, 67, 130],
  [161, 177, 67, 84, 130], [177, 193, 20, 36, 130], [177, 193, 36, 52, 130], [177, 193, 52, 67, 130], [177, 193, 67, 82, 130],
  [193, 209, 18, 35, 130], [193, 209, 35, 51, 130], [193, 209, 51, 67, 130], [193, 209, 67, 84, 130], [209, 225, 18, 34, 130],
  [209, 225, 34, 49, 130], [209, 225, 49, 65, 130], [209, 225, 65, 80, 130], [225, 241, 21, 39, 130], [225, 241, 39, 55, 130],
  [225, 241, 55, 71, 130], [241, 257, 33, 52, 130], [241, 257, 52, 68, 130], [119, 129, 86, 94, 150],
  [161, 173, 25, 31, 130], [145, 161, 25, 40, 240], [129, 145, 25, 40, 240], [145, 161, 40, 58, 240], [129, 145, 40, 58, 330], [145, 161, 58, 75, 290],
  [129, 145, 58, 78, 330], [117, 129, 61, 78, 330], [119, 129, 78, 86, 290], [111, 117, 54, 74, 330], [117, 129, 46, 61, 330],
  [215, 225, 2, 18, 130], [225, 241, 2, 21, 160], [241, 255, 2, 18, 130], [241, 255, 18, 33, 130],
  [274, 295, 37, 46, 130], [284, 297, 30, 37, 130], [297, 316, 30, 37, 130], [297, 304, 17, 30, 130], [304, 316, 15, 30, 130], [316, 324, 18, 34, 130], [285, 297, 46, 60, 130],
  [295, 308, 37, 46, 130], [297, 308, 46, 53, 130], [308, 324, 37, 46, 130], [316, 324, 34, 37, 130], [277, 284, 31, 37, 130], [284, 297, 25, 30, 130],
];
export const [COL0, COL1, ROW0, ROW1, PEAK] = SECTIONS[Number(process.env.SECTION ?? 0)];
/** The section a tile belongs to, or -1 where there is only sea or mist. */
export const sectionOf = (x: number, y: number) => SECTIONS.findIndex(([a, b, c, d]) => x >= a && x < b && y >= c && y < d);
const edge = (col: number, reach: number) => 2 * Math.floor(((col * TILE) / PPM - X0 + (col === 0 || col === COLS ? Math.sign(reach) * 12 : reach)) / 2);

// Plan grids share one corner. G: ground classes, O: what casts shadows, T: terrain and distances to the coast.
export const GX = edge(COL0, -264), GY = 2 * Math.floor(((Y0 - (ROW1 * TILE) / PPM - PEAK * CP) / SP - 264) / 2), SPAN_X = edge(COL1, 264) - GX, SPAN_Y = 2 * Math.ceil(((Y0 - (ROW0 * TILE) / PPM) / SP + 264) / 2) - GY;
export const G = PPM, GW = SPAN_X * G, GH = SPAN_Y * G;
export const O = 4, OW = SPAN_X * O, OH = SPAN_Y * O, CM = PEAK > 600 ? 24 : 100;   // O holds heights in this many steps to the metre, up to 65535 of them
export const TW = SPAN_X + 1, TH = SPAN_Y + 1;

// The sun, from the right and a little in front: a unit vector on the ground, and its rise per metre.
export const SUN: P = [0.916, -0.401];
export const SUN_RISE = 1.15;
