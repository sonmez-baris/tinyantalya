// The yard between TRT's camp and Lara Barut, most likely the works end of TRT's Lara studios: a many-armed low house under grey roofs, a tiled
// hall, a field of striped white frames, three long sheds, garden plots and pine wood. Read off satellite images of 2026 and an older one.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { inside, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, type Resort } from "./resort.ts";
import { ZONES } from "./zones.ts";

const CREAM = 0xebe5d6, TRIM = 0xf6f4ec, ASBESTOS = 0x9b9a93, TILE = 0xc2744f, DARKTILE = 0x8a5443, SHED = 0xcfc9ba;
const poly = (s: string): P[] => ccw(s.split(" ").map(t => t.split(",").map(Number) as P));
/** The striped frames: their ground, the way the rows run and the way from row to row. */
const GARDEN = poly("13317,3776 13329,3789 13343,3770 13331,3760");
const FRAMES = poly("13250,3796 13286,3831 13319,3802 13270,3767"), ALONG: P = [0.79, 0.613], ACROSS: P = [-0.613, 0.79];

export const depot: Resort = {
  name: "depot", zone: ZONES.depot,
  lots: [{ l: [[13262, 3806], [13271, 3814]], full: 0.5 }, { l: [[13212, 3754], [13221, 3743]], full: 0.6 }],
  edges: [
    { l: [[13279, 3673.5], [13171, 3800], [13122, 3864]], kind: "fence", h: 1.8 }, { l: [[13122, 3866], [13175, 3908]], kind: "fence", h: 1.8 },
    { l: [[13229, 3727], [13204, 3759], [13178, 3794]], kind: "hedge", h: 3, w: 3.4 },
  ],
  tree: (x, y, r, k) => (inside(FRAMES, x, y) || inside(GARDEN, x, y) ? null : k < 0.66 ? "pine" : "leaf"),

  ground({ paint, way }) {
    // bare ground under the trees, the concrete yards, the lanes round about
    paint(poly("13178,3800 13232,3728 13256,3700 13270,3684 13346,3748 13318,3812 13268,3870 13236,3874 13200,3838 13180,3828"), C.DUNE);
    paint(poly("13243,3722 13262,3701 13271,3687 13338,3740 13322,3756 13300,3771 13262,3742 13250,3736"), C.CONCRETE);
    paint(poly("13206,3819 13232,3848 13250,3832 13266,3814 13256,3796 13252,3776 13268,3766 13256,3752 13230,3742 13206,3750 13210,3766 13226,3790 13214,3806"), C.CONCRETE);
    way([[13275, 3677], [13235, 3726], [13174, 3804]], 4.4, C.CONCRETE); way([[13174, 3804], [13180, 3828], [13200, 3837], [13234, 3873], [13247, 3878], [13272, 3870]], 3.6, C.CONCRETE);
    way([[13254, 3756], [13300, 3792]], 3, C.CONCRETE); way([[13330, 3750], [13345, 3742]], 4, C.DUNE);
    // the garden plots beside the ring, in their rows
    paint(GARDEN, C.SOIL); for (let k = 0; k < 6; k++) way([[13320 + k * 1.9, 3777 + k * 2], [13331 + k * 1.9, 3763 + k * 2]], 1, k % 3 === 2 ? C.BEDS : C.LAWN);
    paint(FRAMES, C.SOIL);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, canopy, outline, heightAt, on, plain, car } = s;
    const level = (p: P[]) => p.reduce((t, q) => t + heightAt(...q), 0) / p.length;

    // ---- the low house of five arms: cream walls with rows of windows, a grey pitched roof to each arm, white joints between them
    { const p = outline(1369928522), z = level(p); prism(p, z - 1.2, z + 3.4, { wall: Wall.RIBBON, wc: CREAM, rc: 0xd9d4c8, floor: 3.4 });
      for (const q of ["13183.5,3822.5 13199,3820.5 13198,3813.5 13182.5,3815", "13188,3793.5 13207.5,3809 13217,3803.5 13197,3785", "13206,3826.5 13231,3845.5 13238,3839.5 13213.5,3820", "13239.5,3866.5 13247,3865.5 13245,3851.5 13238.5,3852.5", "13243.5,3838 13266,3855 13272.5,3846.5 13250,3829"]) prism(poly(q), z + 3.4, z + 3.8, { roof: Roof.HIP, slope: 0.34, wc: TRIM, rc: ASBESTOS });
      prism(poly("13199,3821 13207,3826 13213,3820 13209,3808 13199,3813"), z + 3.4, z + 4, plain(TRIM, 0xf4f2ea)); prism(poly("13237,3841 13239,3852 13245,3851 13246,3839"), z + 3.4, z + 4, plain(TRIM, 0xd9d4c8));
      for (const q of [[13215, 3815], [13218, 3818], [13221, 3820.5]] as P[]) box(...q, ALONG, 1.6, 1.2, z, z + 1.4, plain(0xd9dcdb, 0xf4f4f0)); }

    // ---- the tiled hall: two floors, its roof in bands of light and dark tile round a little well, lower wings before it
    { const p = outline(1369928521), z = level(p); prism(p, z - 1.2, z + 6.4, { wall: Wall.RIBBON, wc: CREAM, rc: TILE });
      for (const [q, h, c] of [["13212.5,3769.5 13235,3788 13239.5,3782.5 13217,3764", 6.4, DARKTILE], ["13217,3764 13239.5,3782.5 13246,3774.5 13223.5,3756", 6.9, TILE], ["13223.5,3756 13246,3774.5 13251.5,3768 13229,3749", 6.4, DARKTILE]] as [string, number, number][]) prism(poly(q), z + h, z + h + 0.4, { roof: Roof.HIP, slope: 0.22, wc: TRIM, rc: c });
      box(13229.5, 3770, ALONG, 3, 3, z + 6.9, z + 8.4, plain(CREAM, 0x3c3f44));
      block(poly("13229,3749 13240,3758 13248,3749 13237,3740"), 3.6, CREAM, TILE, { roof: Roof.HIP, slope: 0.3, wall: Wall.RIBBON }); block(poly("13209,3759 13218,3766 13225,3757 13216,3750"), 3, CREAM, ASBESTOS, { roof: Roof.HIP, slope: 0.2 }); }
    // the white canopies between hall and house, cream huts and roofs toward the sheds
    canopy(poly("13232,3800 13241,3804.5 13247,3796.5 13237,3792"), 3.4, 0xf7f5ee, { roof: Roof.TENT, slope: 0.12 }); canopy(poly("13237,3792 13246.7,3796.5 13252,3788 13243,3783"), 3.1, 0xf1eee4);
    block(poly("13250,3764 13259,3771 13266,3762 13257,3755"), 3, TRIM, 0xeae4d2); block(poly("13257,3755 13263,3760 13269,3753 13263,3748"), 2.4, CREAM, 0xd9d2bf);
    block(poly("13241,3742 13248,3747 13253,3741 13246,3736"), 3, CREAM, ASBESTOS); block(poly("13262,3752 13266,3755 13272,3748 13268,3745"), 2.4, 0xf4f4f0, 0xfaf9f6);

    // ---- the striped frames: row on row of white sheeting on posts, a run of dark squares along each
    { const c: P = [13285, 3798];
      for (let j = -8; j <= 8; j++) for (let t = -34; t <= 34; t += 1.3) {
        const x = c[0] + ALONG[0] * t + ACROSS[0] * j * 3.3, y = c[1] + ALONG[1] * t + ACROSS[1] * j * 3.3, k = Math.round((t + 34) / 1.3);
        if (!on([x, y]) || k % 9 === 8 || !inside(FRAMES, x, y)) continue;
        const z = heightAt(x, y);
        box(x, y, ALONG, 1.34, 1.9, z + 2.1, z + 2.3, plain(0xd6d4cd, k % 2 ? 0xeceae4 : 0xe2e0d9, { airy: true }));
        const dx = x - ACROSS[0] * 1.45, dy = y - ACROSS[1] * 1.45; if (inside(FRAMES, dx, dy)) box(dx, dy, ALONG, 0.9, 0.95, z + 1.9, z + 2.05, plain(0x6a4038, k % 11 === 5 ? 0x55684a : 0x5d3d38, { airy: true }));
        if (k % 4 === 0) rod([x, y], z, [x, y], z + 2.1, 0.08, 0x8d8a82);
      } }

    // ---- the three long sheds, pale sheet roofs with a ridge down each; the narrow range along the road, a fourth roof behind
    for (const [id, h] of [[1369928520, 4.6], [1369928519, 4.6], [1369928518, 3]] as const) { const p = outline(id), z = level(p); prism(p, z - 1.2, z + h, { wall: Wall.SLOTS, wc: CREAM, rc: SHED });
      prism(p, z + h, z + h + 0.3, { roof: Roof.HIP, slope: 0.2, wc: 0xb9b4a6, rc: SHED }); }
    block(poly("13243.5,3723.5 13275,3748 13278,3744 13246.5,3719.5"), 3, CREAM, ASBESTOS, { roof: Roof.HIP, slope: 0.18 });

    // ---- the iron ring on its posts with a beam across, the little tiled house, the metal roofed store and its flat neighbours
    { const c: P = [13322.5, 3763], z = heightAt(...c); if (on(c)) { const p = arc(c, 5.2, 0, 360, 20); for (let i = 0; i < 20; i++) { rod(p[i], z + 3, p[i + 1], z + 3, 0.34, 0x5a4038); if (i % 4 === 0) rod(p[i], z, p[i], z + 3, 0.2, 0x8a8478); } rod([c[0] - 3.4, c[1] + 4], z + 3.2, [c[0] + 3.4, c[1] - 4], z + 3.2, 0.45, 0xb9b0a0); turn(...c, [[z, 2.6], [z + 0.3, 2.6]], 0xd9d2bf); } }
    block(poly("13312.4,3773 13317,3776.5 13319.8,3772.5 13315,3769.4"), 3, CREAM, TILE, { roof: Roof.HIP, slope: 0.45 });
    block(outline(1369928517), 3.6, CREAM, 0xbfc4c6, { roof: Roof.METAL }); block(poly("13329,3759 13334,3764 13340,3756 13335,3752"), 3, CREAM, 0xd9d0bb); block(poly("13334,3765 13338,3769 13342,3764 13338,3760"), 2.6, CREAM, 0xcfc6b0);
    // drums and stacked timber in the yard, a van at the shed's end
    for (const [x, y, w] of [[13306, 3752, 3], [13309, 3756, 2], [13314, 3743, 2.4], [13250, 3731, 2], [13296, 3766, 2.6]]) if (on([x, y])) box(x, y, ALONG, w, 1.2, heightAt(x, y), heightAt(x, y) + 1, plain(0x8a6a4a, 0xb99a6c));
    for (const [x, y] of [[13318, 3752], [13319.5, 3750.5], [13321, 3753]]) if (on([x, y])) turn(x, y, [[heightAt(x, y), 0.5], [heightAt(x, y) + 1.1, 0.5]], 0x2f6fae);
    car(13330, 3743, [0.79, 0.613], 5401);
    walk([[13240, 3790], [13258, 3776]], 4, 1, (x, y) => { if (on([x, y])) { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 4, 0.08, 0x6d6a62); } });
  },
};
