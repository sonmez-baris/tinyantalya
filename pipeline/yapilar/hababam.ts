// The long white house of DokumaPark beside Namık Kemal Boulevard: the Hababam Sınıfı museum in its tall middle block and the pensioners' club (Emekliler
// Lokali) in the north wing, joined round a small court under a flat dark red roof; a low open-sided pavilion with a red roof to the north. Outlines from
// the satellite picture of 2026 and OpenStreetMap; the white walls, two rows of windows in the middle block and the picket fence from Street View (May
// 2019); eaves, terrace and garden chairs from photographs of the club (2025) and a drone picture of the park (2022).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

const WHITE = 0xf2efe6, TILE = 0xb56a52, RED = 0x8e4a44;
const MIDDLE: P[] = ccw([[-3826.3, 1553.1], [-3808.8, 1543.4], [-3788.5, 1532.2], [-3797.8, 1515.6], [-3818, 1526.9], [-3835.6, 1536.6], [-3832, 1542.9]]);
const NORTH: P[] = ccw([[-3840.1, 1560.8], [-3835.5, 1569.1], [-3804.1, 1551.7], [-3808.8, 1543.4], [-3826.3, 1553.1]]);
const WEST: P[] = ccw([[-3818, 1526.9], [-3821.4, 1520.9], [-3852.7, 1538.3], [-3845.8, 1550.6], [-3832, 1542.9], [-3835.6, 1536.6]]);
const COURT: P[] = ccw([[-3845.8, 1550.6], [-3832, 1542.9], [-3826.3, 1553.1], [-3840.1, 1560.8]]);
const PAVILION: P[] = ccw([[-3829.5, 1580], [-3814, 1571.4], [-3810.8, 1577.2], [-3826.3, 1585.8]]);
const ZONE: P[] = ccw([[-3858, 1528], [-3848, 1562], [-3842, 1575], [-3830, 1589], [-3809, 1580], [-3794, 1558], [-3783, 1536], [-3790, 1506], [-3810, 1502], [-3830, 1508]]);

/** A wing: white walls on a grey plinth under a tiled hipped roof with a dark eaves board. */
function wing(s: Stage, p: P[], z: number, h: number, slope: number) {
  s.prism(p, z - 1, z + h, { wall: Wall.PLAIN, roof: Roof.HIP, slope, wc: WHITE, rc: TILE });
  s.prism(offset(p, 0.55), z + h - 0.28, z + h, s.plain(0x6e5248, TILE, { airy: true }));
  s.prism(offset(p, 0.06), z - 1, z + 0.55, s.plain(0xbdb6a8));
}

export const hababam: Resort = {
  name: "Hababam Sınıfı Müzesi ve Emekliler Lokali",
  zone: ZONE,
  decks: [{ p: ZONE, out: 5 }],
  ground(g) {
    g.paint(ZONE, C.LAWN);
    g.paint(offset(ccw([...WEST.slice(0, 1), [-3854, 1538], [-3847, 1563], [-3835, 1572], [-3800, 1553], [-3786, 1533], [-3797, 1513], [-3821, 1518]]), 0), C.PAVE);
    g.paint(ccw([[-3849, 1555], [-3840.5, 1571.5], [-3836, 1569], [-3844, 1552.5]]), C.TERRACE);
    g.way([[-3852, 1533], [-3822, 1516], [-3798, 1511]], 2.6, C.PAVERS);
  },
  edges: [{ l: [[-3853, 1532], [-3822, 1515], [-3800, 1509.5]], kind: "fence", h: 0.9, c: 0xf1ead8 }, { l: [[-3840, 1578], [-3830, 1588], [-3810, 1578.5], [-3797, 1560]], kind: "wall", h: 0.9, c: 0xa89c8a }],
  shapes(s) {
    const z = s.heightAt(-3818, 1540);
    wing(s, MIDDLE, z, 7, 0.34);
    wing(s, NORTH, z, 4.6, 0.36);
    wing(s, WEST, z, 4.4, 0.36);
    s.prism(COURT, z - 1, z + 3.4, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: WHITE, rc: RED });
    for (const p of [MIDDLE, NORTH, WEST]) s.prism(offset(p, 0.05), z + 3.55, z + 3.75, s.plain(0xe4ded0, TILE, { airy: true }));
    const covered = (x: number, y: number) => [MIDDLE, NORTH, WEST, COURT].some(p => inside(p, x, y));
    windows(s, MIDDLE, z, { sill: 1, h: 2, w: 1.5, step: 2.9 }, covered);
    windows(s, MIDDLE, z, { sill: 4.25, h: 1.5, w: 1.4, step: 2.9 }, covered);
    windows(s, WEST, z, { sill: 1, h: 1.9, w: 1.4, step: 3.4 }, covered);
    windows(s, NORTH, z, { sill: 0.7, h: 2.4, w: 1.6, step: 3 }, covered);
    // the glazed porch in the middle of the south-western front, under its own lean-to
    const u: P = [0.874, -0.486], q: P = [-3836.4, 1528.9];
    s.box(...q, u, 7.6, 0.25, z, z + 2.8, s.plain(0x26343f, 0x26343f, { airy: true, neon: 0xc99a5a }));
    for (let k = -3; k <= 3; k++) s.box(q[0] + u[0] * k * 1.25 + u[1] * 0.2, q[1] + u[1] * k * 1.25 - u[0] * 0.2, u, 0.18, 0.18, z, z + 2.8, s.plain(0x57504a));
    s.box(q[0] + u[1] * 0.9, q[1] - u[0] * 0.9, u, 8.6, 2, z + 2.95, z + 3.2, s.plain(0x6e5248, TILE));
    // the chimney on the big roof, the grey duct between the court and the middle block
    s.box(-3823.5, 1547.5, [0.874, -0.486], 1.5, 0.9, z + 7, z + 10.6, s.plain(0xd9d2c4, 0x5a4a44));
    s.box(-3823.5, 1547.5, [0.874, -0.486], 1.8, 1.2, z + 10.6, z + 10.8, s.plain(0x6e5248));
    s.box(-3832.4, 1548.2, [0.486, 0.874], 9.5, 2.2, z + 3.4, z + 4.5, s.plain(0x8d9498, 0xc3c9cc));
    // the open pavilion to the north
    for (const q2 of [...PAVILION, [-3821.7, 1575.7], [-3818.6, 1581.5]] as P[]) s.rod(q2, z - 0.2, q2, z + 2.7, 0.14, 0x6e4c34);
    s.prism(PAVILION, z + 2.7, z + 2.9, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.4, wc: 0x6e4c34, rc: RED, airy: true });
    // the club's terrace at the north-western end, and black iron chairs in the north garden
    for (const [i, q2] of ([[-3847, 1557], [-3844.5, 1562], [-3842, 1567]] as P[]).entries()) { s.table(q2, 0xc9c4ba, 1.05, 0x8d9096); if (i < 2) s.person(q2[0] - 1.3, q2[1], 5710 + i); }
    for (const [i, q2] of ([[-3804, 1561], [-3798, 1553], [-3810, 1567]] as P[]).entries()) { s.table(q2, 0x2b2e33, i, 0x2b2e33); }
    // people along the picket fence
    for (let i = 0; i < 7; i++) s.person(-3848 + i * 7 + hash(i, 5, 57) * 2, 1529 - i * 3.6, 5730 + i);
    for (const q2 of [[-3851, 1532], [-3833, 1524], [-3815, 1514], [-3799, 1512], [-3791, 1540], [-3800, 1556], [-3846, 1570]] as P[]) s.lamp(q2, 3.6);
    for (const [i, [x, y, r]] of ([[-3851, 1568, 2.2], [-3843, 1580, 2.4], [-3797, 1566, 2.6], [-3790, 1553, 3], [-3786, 1541, 2.4], [-3787, 1522, 2.6], [-3792, 1515, 2.2]] as const).entries()) s.tree([x, y], r, i % 2 ? "cypress" : "pine", 5740 + i);
    s.palm([-3790.5, 1529], 8, 5750);
  },
  // the pines stand thick round the house; none right before its south-western front, so that it is seen
  tree: (x, y, r) => ([MIDDLE, NORTH, WEST, COURT, PAVILION].some(p => [0, 4, 8, 11].some(d => inside(p, x, y + d)) || inside(p, x + r, y) || inside(p, x - r, y)) ? null : "pine"),
};
