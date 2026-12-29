// Kepez's government house (Hükümet Konağı, the Kaymakamlık) on Sakarya Bulvarı: four storeys of cream stone and green glass
// round two courts, a barrel of metal over the middle axis that ends in the tall tiled portal with the red name board, the
// south-western wing with its glass pyramid, the angled bays and white frame at the south-eastern corner, the paved
// forecourt with its long planted basin, lawns, the iron fence with stone posts and the car parks round it.
// Plan off satellite images of 2026; looks from news photographs of March 2026 and a visitor's street views of December 2022.
import { ccw } from "../craft.ts";
import { type P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { arc, rect, type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const STONE = 0xe6d8c0, PALE = 0xf2ebdc, TAN = 0xc9ac88, GLASS = 0x2f5752, ROOF = 0xbcb0a6, IRON = 0x33383c, RED = 0xd23a2a;
const zone = ccw([[-3888, 2354], [-3772, 2367], [-3776, 2420], [-3793, 2482], [-3905, 2469], [-3906, 2376], [-3900, 2372], [-3898, 2362]]);
/** The two courts the wings stand round. */
const COURTS: P[][] = [ccw([[-3868, 2425], [-3851, 2426], [-3852, 2443], [-3869, 2442]]), ccw([[-3838, 2429], [-3820, 2431], [-3822, 2448], [-3839, 2446]])];
/** The building, strip by strip. */
const NORTH: P[] = ccw([[-3886, 2443], [-3820, 2448], [-3820, 2465], [-3886, 2456]]);
const WEST: P[] = ccw([[-3883, 2425], [-3867, 2425], [-3869, 2444], [-3885, 2443]]);
const SOUTHWEST: P[] = ccw([[-3882, 2413], [-3849, 2415], [-3850, 2426], [-3883, 2425]]);
const SOUTHEAST: P[] = ccw([[-3838, 2417], [-3819, 2419], [-3820, 2431], [-3838, 2429]]);
const EAST: P[] = ccw([[-3820, 2419], [-3799, 2405], [-3803, 2466], [-3820, 2465]]);
const MIDDLE: P[] = ccw([[-3852, 2415], [-3836, 2414], [-3839, 2462], [-3854, 2461]]);
const WING: P[] = ccw([[-3885, 2381], [-3861, 2383], [-3863, 2414], [-3886, 2412]]);

export const kepezKaymakamlik: Resort = {
  name: "Kepez Hukumet Konagi", zone,
  decks: [{ p: zone, out: 5 }],
  lots: [
    { l: [[-3898.5, 2384], [-3898.5, 2464]], full: 0.55 }, { l: [[-3890, 2396], [-3890, 2458]], full: 0.7 },
    { l: [[-3790.5, 2414], [-3793, 2470]], full: 0.45 }, { l: [[-3880, 2474], [-3802, 2478]], full: 0.6 },
  ],
  palms: [[-3846, 2372], [-3828, 2373]],
  lamps: [[[-3860, 2378], [-3858, 2411]], [[-3822, 2380], [-3820, 2412]], [[-3884, 2361], [-3790, 2372]]],
  tree: (x, y, r, k) => ((x > -3888 && x < -3797 && y > 2380 && y < 2468) || (x > -3861 && x < -3820 && y > 2368) || y < 2362 ? null : x > -3805 && y < 2402 ? (k < 0.5 ? "pine" : "leaf") : r < 1.2 ? "bush" : k < 0.25 ? "cypress" : "leaf"),

  ground({ paint, way, ring }) {
    paint(zone, C.PAVE);
    for (const l of [[[-3894, 2378], [-3894, 2466]], [[-3791, 2410], [-3795, 2474]]] as P[][]) way(l, 12, C.ASPHALT);
    way([[-3898, 2474], [-3796, 2478]], 9, C.ASPHALT);
    // the forecourt: pale stone, the basin down its middle, a half round at its foot
    paint(ccw([[-3861, 2371], [-3819, 2373], [-3817, 2418], [-3862, 2413]]), C.PLAZA);
    way([[-3839.5, 2352], [-3839.5, 2372]], 7, C.PLAZA);
    for (const p of [[[-3884, 2357], [-3864, 2359], [-3864, 2380], [-3884, 2379]], [[-3861, 2359], [-3846, 2360], [-3848, 2378], [-3861, 2377]], [[-3852, 2357], [-3824, 2360], [-3824, 2372], [-3852, 2371]], [[-3819, 2361], [-3803, 2363], [-3810, 2376], [-3819, 2375]], [[-3815, 2380], [-3774, 2372], [-3778, 2402], [-3815, 2404]], [[-3819, 2392], [-3814, 2392], [-3812, 2418], [-3818, 2418]]] as P[][]) paint(ccw(p), C.LAWN);
    paint(arc([-3838, 2378], 11, 180, 360, 20), C.PLAZA); ring(arc([-3838, 2378], 11, 180, 360, 20), 0.6, C.KORDON);
    way([[-3870, 2379], [-3858, 2368], [-3852, 2357]], 2.6, C.PLAZA); way([[-3814, 2388], [-3800, 2368]], 3, C.SIDEWALK);
    for (const q of COURTS) paint(q, C.SLATE);
  },

  shapes(s) {
    const { prism, box, turn, rod, heightAt, bush, palm, crowd, car, board } = s, g = heightAt(-3845, 2420), H = 15.2, FLOOR = 3.6;
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A point `t` metres along a wall and `d` out of it. */
    const facade = (a: P, b: P) => { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { u, l, q: (t: number, d: number): P => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d] }; };
    /** Green glass in a row under a pale band, storey by storey, on a wall that faces the reader. */
    const ribbons = (a: P, b: P, from = 0, storeys = 4) => {
      const { u, l, q } = facade(a, b); if (u[0] < 0.05 || l < 3) return;
      for (let f = from; f < storeys; f++) {
        const z = g + 0.9 + f * FLOOR, h = f ? 2.1 : 3;
        box(...q(l / 2, 0.14), u, l - 1, 0.18, z, z + h, flat(GLASS, PALE, { airy: true }));
        for (let t = 0.5; t < l - 1.2; t += 2.2) { const lit = hash(Math.round(a[0] + t), f, 3101); if (lit < 0.3) box(...q(t + 1.1, 0.2), u, 1.7, 0.14, z + 0.1, z + h - 0.1, flat(0x3c6a62, 0x3c6a62, { airy: true, neon: lit < 0.14 ? 0xffd48a : undefined })); box(...q(t, 0.24), u, 0.16, 0.14, z, z + h, flat(0x9fb8b0, PALE, { airy: true })); }
        box(...q(l / 2, 0.3), u, l, 0.5, z + h, z + h + 0.3, flat(PALE, PALE, { airy: true }));
      }
    };
    /** A block of stone with a low rim round its roof. */
    const wing = (p: P[], h: number, wc = STONE) => {
      prism(p, g - 2, g + h, flat(wc, ROOF));
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], f = facade(a, b); box(...f.q(f.l / 2, -0.25), f.u, f.l, 0.5, g + h, g + h + 0.6, flat(PALE)); ribbons(a, b); }
    };
    for (const p of [NORTH, WEST, SOUTHWEST, SOUTHEAST]) wing(p, H);
    wing(EAST, H + 0.4);
    prism(MIDDLE, g - 2, g + H + 0.8, flat(STONE, ROOF));
    wing(WING, H - 0.6);

    // ---- the top floor's grey sunshade over the windows either side of the portal
    for (const [a, b] of [[[-3882, 2413], [-3852, 2415]], [[-3836, 2416.6], [-3820, 2418.6]]] as [P, P][]) { const f = facade(a, b); box(...f.q(f.l / 2, 0.8), f.u, f.l, 1.7, g + H - 0.9, g + H - 0.5, flat(0xb9bdbd, 0xaeb3b4, { airy: true })); for (let t = 0.6; t < f.l; t += 1.4) box(...f.q(t, 0.8), f.u, 0.18, 1.7, g + H - 0.5, g + H - 0.4, flat(0x8d9294, 0x8d9294, { airy: true })); }
    // ---- the barrel of metal down the middle, and the plant behind it
    prism(ccw([[-3850.5, 2414], [-3837.5, 2413.6], [-3840, 2447], [-3853, 2446.6]]), g + H + 0.8, g + H + 2, { wall: Wall.PLAIN, roof: Roof.VAULT, slope: 0.36, wc: PALE, rc: 0x8d9ba8 });
    for (let k = 0; k < 3; k++) box(-3849 + k * 2.2, 2452, [0.07, 1], 6, 1.6, g + H + 0.8, g + H + 2.2, flat(0x6d757b, 0xc3cacd));
    box(-3848.5, 2459, [1, 0.07], 4, 3.4, g + H + 0.8, g + H + 2.6, flat(PALE, 0x8d8a84));
    // ---- the roof's lift and stair heads, air handlers, joints
    for (const [x, y, l, w, h] of [[-3882, 2448, 7, 6, 3], [-3878.5, 2418, 7, 11, 2.2], [-3809.5, 2457.5, 7, 7, 3], [-3805, 2427, 7, 12, 1.6], [-3834, 2430, 6, 6, 2.6]]) box(x, y, [1, 0.07], l, w, g + H + 0.4, g + H + 0.4 + h, flat(PALE, ROOF));
    for (let k = 0; k < 7; k++) box(-3809 + k * 0.1, 2435.5 + k * 1.7, [1, 0.07], 3.6, 1.1, g + H + 0.4, g + H + 1.3, flat(0x5f666b, 0x80878b));
    for (const [x, y] of [[-3876, 2434], [-3876, 2421], [-3860, 2452], [-3830, 2457], [-3812, 2448]]) box(x, y, [1, 0.07], 2.4, 1.6, g + H, g + H + 1, flat(0xc3cacd, 0xe9ebea));
    for (const [a, b] of [[[-3872, 2448], [-3855, 2449]], [[-3873, 2416], [-3873, 2452]], [[-3836, 2454], [-3812, 2455.6]], [[-3815, 2425], [-3816, 2460]]] as [P, P][]) { const f = facade(a, b); box(...f.q(f.l / 2, 0), f.u, f.l, 0.4, g + H, g + H + 0.55, flat(0x9a8f86)); }
    // ---- the south-western wing: a stone frame round tall glass on its front, the glass pyramid on its roof
    {
      const f = facade([-3885, 2381], [-3861, 2383]);
      box(...f.q(12, 0.45), f.u, 15, 0.4, g + 0.6, g + 12.6, flat(GLASS, PALE, { airy: true }));
      for (let t = 4.5; t <= 19.5; t += 2.5) box(...f.q(t, 0.7), f.u, 0.22, 0.2, g + 0.6, g + 12.6, flat(0x9fb8b0, PALE, { airy: true }));
      for (const z of [4.6, 8.4]) box(...f.q(12, 0.75), f.u, 15, 0.2, g + z, g + z + 0.3, flat(STONE, PALE, { airy: true }));
      for (const t of [3.5, 20.5]) box(...f.q(t, 0.7), f.u, 2.2, 1.4, g - 1, g + 13.6, flat(STONE, PALE));
      box(...f.q(12, 0.7), f.u, 19.2, 1.4, g + 12.6, g + 14, flat(STONE, PALE, { airy: true }));
    }
    box(-3882, 2399.5, [1, 0.07], 6, 12, g + H - 0.6, g + H + 2, flat(PALE, ROOF));
    prism(rect([-3873, 2401], [1, 0.07], 8.4, 8.4), g + H - 0.6, g + H + 0.2, { wall: Wall.PLAIN, roof: Roof.PYRAMID, slope: 0.6, wc: PALE, rc: 0x8fa9b8 });

    // ---- the portal: a tall frame of stone, panels of blue lattice, a pointed window, the red board with the name
    {
      const f = facade([-3851, 2413.4], [-3837, 2413]), mid = f.l / 2;
      box(...f.q(mid, 0.4), f.u, 13.4, 2, g - 1, g + 18, flat(PALE, ROOF, { bright: true }));
      for (const e of [-1, 1]) for (let i = 0; i < 4; i++) for (let k = 0; k < 24; k++) box(...f.q(mid + e * (3.4 + i * 0.62), 1.46), f.u, 0.62, 0.1, g + 4.4 + k * 0.55, g + 4.95 + k * 0.55, flat((i + k) % 2 ? 0x6e8794 : 0xc9d2d4, PALE, { airy: true, bright: true }));
      for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) box(...f.q(mid - 2.48 + i * 0.62, 1.46), f.u, 0.62, 0.1, g + 15.4 + k * 0.55, g + 15.95 + k * 0.55, flat((i + k) % 2 ? 0x6e8794 : 0xc9d2d4, PALE, { airy: true, bright: true }));
      for (let k = 0; k < 6; k++) box(...f.q(mid, 1.52), f.u, k < 3 ? 5.6 : 5.6 - (k - 2) * 1.35, 0.12, g + 4.4 + k * 1.75, g + 6.15 + k * 1.75, flat(k % 2 ? 0x356a60 : GLASS, PALE, { airy: true, bright: true }));
      for (const t of [-1.4, 0, 1.4]) box(...f.q(mid + t, 1.6), f.u, 0.16, 0.1, g + 4.4, g + 12.6, flat(0x9fb8b0, PALE, { airy: true }));
      // the doors behind a flat canopy
      box(...f.q(mid, 1.5), f.u, 8, 0.2, g, g + 3.2, flat(0x243c3a, PALE, { airy: true, neon: 0x8a6a3a }));
      box(...f.q(mid, 2.8), f.u, 11, 3, g + 3.6, g + 4.1, flat(PALE, 0xd9d3c6, { airy: true }));
      for (const t of [-5, 5]) box(...f.q(mid + t, 4), f.u, 0.5, 0.5, g - 1, g + 3.6, flat(PALE));
      for (const [text, up] of [["T.C.", 20.3], ["KEPEZ KAYMAKAMLIGI", 18.3]] as [string, number][]) { const cell = 1.05 / 6; box(...f.q(mid, 1.4), f.u, 14.2, 0.4, g + up - 0.3, g + up + 1.9, flat(RED, RED, { airy: true, bright: true, sign: { text, colours: [0xfff4e0], cell, rise: 0.32, left: (14.2 - breadth(text) * cell) / 2, up: 0.3 } })); }
    }

    // ---- the south-eastern corner: glass bays thrust out at an angle, the white frame that reaches the ground
    {
      const f = facade([-3820, 2419], [-3799, 2405]);
      for (const [t, z, l] of [[5, 4.4, 7], [8, 8, 9], [6, 11.6, 8]]) { prism(ccw([f.q(t - l / 2, 0), f.q(t + 1.5, 3.2), f.q(t + l / 2, 0)]), g + z, g + z + 3, flat(GLASS, PALE, { airy: true })); for (const zz of [z - 0.35, z + 3]) prism(ccw([f.q(t - l / 2 - 0.4, 0), f.q(t + 1.5, 3.7), f.q(t + l / 2 + 0.4, 0)]), g + zz, g + zz + 0.35, flat(PALE, ROOF, { airy: true })); }
      for (let k = 0; k < 4; k++) box(...f.q(f.l / 2, 0.1), f.u, f.l, 0.2, g + 3.6 + k * FLOOR, g + 4 + k * FLOOR, flat(TAN, PALE, { airy: true }));
      const pier: P = f.q(f.l + 2.2, 4);
      box(...pier, f.u, 2.2, 1.4, g - 1, g + 19, flat(PALE, PALE, { bright: true }));
      box(...f.q(f.l - 4, 4), f.u, 13, 1.2, g + 18, g + 19, flat(PALE, PALE, { airy: true, bright: true }));
      box(...f.q(f.l - 4, 4), f.u, 13, 0.9, g + 10.4, g + 11.1, flat(PALE, PALE, { airy: true, bright: true }));
      for (let t = f.l - 10; t < f.l + 2; t += 1.6) box(...f.q(t, 2), f.u, 0.35, 4.4, g + 18.4, g + 18.8, flat(PALE, PALE, { airy: true }));
    }

    // ---- the forecourt's basin: a long rim of blue tiles, shrubs and water in it, flags before the portal
    {
      const u = unit([-3836.4, 2378], [-3838.6, 2405]), at = (t: number, d: number): P => [-3836.4 + u[0] * t - u[1] * d, 2378 + u[1] * t + u[0] * d], z = heightAt(-3837.5, 2392);
      for (const d of [-3.4, 3.4]) box(...at(13.5, d), u, 27, 0.6, z, z + 0.8, flat(0x3f5f86, 0xe9e4da));
      for (const t of [0, 27]) box(...at(t, 0), [-u[1], u[0]], 7.4, 0.6, z, z + 0.8, flat(0x3f5f86, 0xe9e4da));
      box(...at(13.5, 0), u, 26.4, 6.2, z, z + 0.3, flat(0x8a6a48, 0x6f8f4a));
      for (let t = 2; t < 26; t += 2.6) bush(...at(t, (hash(t, 31) - 0.5) * 3), 0.7 + hash(t, 32) * 0.6, 3200 + t, z + 0.3);
      for (let t = 1.5; t < 27; t += 3) for (const d of [-4.6, 4.6]) box(...at(t, d), u, 0.3, 0.3, z, z + 0.9, flat(IRON, 0xd9dcdb, { airy: true }));
    }
    s.flags([[-3858, 2408], [-3853, 2409]], 2, [0xd23a2a]); s.flags([[-3834, 2408], [-3829, 2409]], 2, [0xd23a2a]);
    // ---- the gazebo and the wooden pergola in the eastern garden, the gate's hut
    for (const [x, y, l, w] of [[-3808.5, 2383.5, 6, 9], [-3787, 2392, 8, 5]]) { const z = heightAt(x, y); for (const e of [-1, 1]) for (const f of [-1, 1]) rod([x + e * (l / 2 - 0.4), y + f * (w / 2 - 0.4)], z, [x + e * (l / 2 - 0.4), y + f * (w / 2 - 0.4)], z + 2.8, 0.15, 0x6b4a34); box(x, y, [1, 0.15], l, w, z + 2.8, z + 3.1, { roof: Roof.HIP, slope: 0.4, wc: 0x6b4a34, rc: 0x7a5440 }); }
    { const z = heightAt(-3849, 2360); box(-3849, 2360, [1, 0.12], 4, 3.4, z - 0.5, z + 3, { wall: Wall.GLASS, wc: 0x6f8f9a, rc: PALE, floor: 3 }); box(-3849, 2360, [1, 0.12], 5, 4.4, z + 3, z + 3.3, flat(PALE, TAN)); }
    // ---- the fence along the boulevard and Şelale Caddesi: white wall, white posts, black iron between them; gates by the middle
    for (const l of [[[-3886, 2354.6], [-3845, 2359]], [[-3833, 2360], [-3774, 2367], [-3778, 2420]]] as P[][]) walk(l, 4, 0, (x, y, dx, dy) => {
      const z = heightAt(x, y), u: P = [dx, dy];
      box(x + dx * 2, y + dy * 2, u, 4, 0.4, z - 0.5, z + 0.7, flat(PALE)); box(x, y, u, 0.6, 0.6, z, z + 2.4, flat(0xf6f4ee));
      for (let t = 0.6; t < 4; t += 0.55) rod([x + dx * t, y + dy * t], z + 0.7, [x + dx * t, y + dy * t], z + 2, 0.045, IRON);
      rod([x, y], z + 1.9, [x + dx * 4, y + dy * 4], z + 1.9, 0.05, IRON);
    });
    for (const x of [-3845, -3833]) { const z = heightAt(x, 2360); box(x, 2359.6 + (x + 3845) * 0.1, [1, 0.1], 1.4, 1.4, z, z + 3.4, flat(PALE, TAN)); }
    board(-3853, 2356.5, heightAt(-3853, 2356) + 0.6, "KAYMAKAMLIK", 1, PALE, 0x8a2a22, true);
    // ---- young trees in rows in the front lawns, shrubs, a few people and cars at the east door
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = -3881 + i * 4.6 + (j % 2) * 1.5, y = 2361.5 + j * 4.8; if (x < -3847) s.tree([x, y], 0.9 + hash(i, j, 33) * 0.5, "leaf", 3300 + i * 7 + j); }
    for (const [x, y] of [[-3815, 2366], [-3808, 2367], [-3796, 2376], [-3790, 2383], [-3801, 2396], [-3793, 2399]]) s.tree([x, y], 2 + hash(x, 34), "pine", 3400 + x);
    for (const [x, y] of [[-3808, 2401], [-3801, 2400], [-3794, 2396], [-3784, 2390], [-3781, 2381]]) s.tree([x, y], 2.6, "leaf", 3500 + x);
    for (const [x, y] of [[-3818, 2396], [-3817, 2402], [-3816, 2409], [-3879, 2376], [-3871, 2375], [-3864, 2375]]) palm([x, y], 5.5, x, 1.8);
    crowd(ccw([[-3860, 2372], [-3821, 2374], [-3820, 2411], [-3860, 2410]]), 22, 3600);
    car(-3806, 2398, [1, -0.6], 3701); car(-3812, 2403, [1, -0.6], 3702);
    turn(-3839.5, 2374, [[g - 0.2, 1.4], [g + 0.6, 1.4]], PALE); turn(-3839.5, 2374, [[g + 0.6, 0.3], [g + 3, 0.2]], 0x6d757b);
  },
};
