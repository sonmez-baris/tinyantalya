// Konyaaltı Belediyesi with its two squares, one above the other, and Sunis Blue beside it: a horseshoe of flats whose arms come
// down to the sea in terraces, round a pool, with a row of restaurants in front. Measured in local metres on satellite images;
// the fronts as they look from the street and in their architects' pictures.
import { builder, type Kit } from "./build.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { area, clamp, disc, hash, inside, lengthOf, offset, thick, walk } from "./grid.ts";
import { C, Roof, Wall, type Prism } from "./shapes.ts";

const HERE = () => GX < -3600 && GX + TW > -4000 && GY < -4480 && GY + TH > -4900;
const ccw = (p: P[]) => (area(p) < 0 ? [...p].reverse() : p), lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Buildings of OpenStreetMap that are drawn here instead. */
export const REPLACED_BELEDIYE = [465171604, 465171607, 1117629602];

// ---- the municipality's ground ----------------------------------------------------------------------------
const HIGH = 11.3, LOW = 6.95;
/** The square above, with the building on it; the hole in its middle; the garden between the building and the street. */
const UPPER: P[] = ccw([[-3783, -4542.4], [-3770, -4552.7], [-3778.2, -4570.4], [-3756.6, -4584.2], [-3772.4, -4622], [-3764.6, -4625.2], [-3771, -4640.4], [-3778.6, -4637.4], [-3787.5, -4632.3], [-3849.3, -4606.5], [-3843.4, -4590.8], [-3863, -4574.5], [-3863, -4569.6], [-3826, -4584], [-3815.5, -4588.6], [-3806.6, -4568], [-3795, -4570.5], [-3790.5, -4562]]);
const PIT: P[] = ccw([[-3783.9, -4584.6], [-3770.5, -4590], [-3776.6, -4603], [-3789.7, -4597.7]]), PIT_MID: P = [-3780.2, -4593.8];
const EAST: P[] = [[-3756.6, -4584.2], [-3772.4, -4622]], CASCADE: P[] = [[-3764.6, -4625.2], [-3771, -4640.4]];
const DRIVE: P[] = [[-3789.3, -4539.6], [-3783, -4542.3], [-3790.5, -4562], [-3795, -4570.5], [-3806.6, -4568], [-3803.4, -4562.7], [-3793.3, -4551]];
const GARDEN: P[] = [[-3851, -4608], [-3787.5, -4632.3], [-3796, -4637.4], [-3812.8, -4631.3], [-3862, -4610.8], [-3862, -4602]];
/** The square below, with its lawns, dark stone, and the round theatre at the sea end. */
const LOWER: P[] = [[-3756.6, -4584.2], [-3738.4, -4590.4], [-3723.6, -4596.8], [-3707, -4605], [-3684, -4610.5], [-3680.4, -4618.7], [-3684.6, -4630.9], [-3688, -4639.4], [-3694.3, -4653.7], [-3697.9, -4663], [-3705.7, -4661.6], [-3734, -4652.3], [-3750, -4645], [-3771, -4640.4], [-3764.6, -4625.2], [-3772.4, -4622]];
const LAWNS: P[][] = [
  [[-3751.8, -4592.4], [-3747.1, -4593.7], [-3751.1, -4603.4], [-3755.4, -4601.6]],
  [[-3760, -4613], [-3754.6, -4613.4], [-3757.5, -4622.3], [-3762.5, -4620.5]],
  [[-3735, -4600.3], [-3730.7, -4601.2], [-3735.2, -4610.3], [-3739.5, -4608.2]],
  [[-3743.6, -4617.8], [-3738.8, -4619.8], [-3749.6, -4645.5], [-3753.9, -4642.3]],
  [[-3727.9, -4624.6], [-3723.6, -4626.6], [-3734.5, -4650.9], [-3737.9, -4649.4]],
  [[-3719.6, -4605.9], [-3715.5, -4607.8], [-3719.4, -4617.1], [-3723.6, -4615.1]],
  [[-3696.4, -4609.2], [-3699.3, -4611.6], [-3703.6, -4613.4], [-3707.1, -4616.9], [-3710.1, -4621.6], [-3714.3, -4619.4], [-3710.7, -4614.8], [-3706.4, -4610.1], [-3701.4, -4607.4]],
  [[-3719.6, -4630.1], [-3713.9, -4630.3], [-3714.1, -4638], [-3712.9, -4643.7], [-3710.4, -4649.4], [-3707.5, -4654.8], [-3716.4, -4650.5], [-3718.6, -4644.4], [-3719.1, -4638]],
  [[-3759.1, -4630.3], [-3752.5, -4633], [-3753.2, -4635.3], [-3759.6, -4632.9]],
  [[-3742.5, -4637.3], [-3736.1, -4639.8], [-3736.8, -4642.3], [-3743.2, -4639.6]],
  [[-3728.2, -4643], [-3721.2, -4645.7], [-3722, -4648.4], [-3728.8, -4645.5]],
  [[-3712.9, -4605.1], [-3706.2, -4607.4], [-3706.9, -4609.4], [-3713.2, -4607.1]],
  [[-3726.4, -4599.8], [-3720.2, -4601.6], [-3720.9, -4603.2], [-3724.3, -4602.1]],
];
const DARK: P[][] = [
  [[-3733.9, -4608.7], [-3731.1, -4608], [-3727.5, -4619.1], [-3738, -4623.1], [-3739.3, -4619.9]],
  [[-3721.1, -4620.1], [-3713.9, -4617.1], [-3714.3, -4619.4], [-3718, -4628.6], [-3719.3, -4630.1], [-3722.3, -4623]],
  [[-3709.6, -4621.6], [-3707.4, -4627.9], [-3713.6, -4630]],
  [[-3757.1, -4604.6], [-3750.7, -4604.4], [-3747.5, -4610.1], [-3754.6, -4613.1], [-3760, -4608.7]],
  [[-3702.5, -4627.8], [-3695.7, -4630.1], [-3697.1, -4634.8], [-3704.4, -4631.9]],
  [[-3740.7, -4611.2], [-3742.9, -4612.6], [-3741.6, -4614.3]],
];
const STAGE: P = [-3689.3, -4633.7];
const TREES: number[][] = [[-3757.9, -4637.3, 2.6], [-3742.9, -4644.4, 3], [-3748.6, -4649.4, 2.6], [-3759.3, -4644.4, 2.6], [-3752.9, -4647.3, 2.8], [-3735.7, -4655.9, 2.8], [-3727.9, -4650.9, 2.6], [-3724.3, -4658.7, 2.8], [-3718.6, -4660.1, 2.8], [-3711.4, -4656.6, 2.6], [-3713.6, -4663, 2.6], [-3694.3, -4655.9, 2.4], [-3701.4, -4660.1, 2.4]];
const PALMS: P[] = [[-3746.4, -4634.4], [-3731.1, -4640.5], [-3713.6, -4604.8], [-3706.8, -4649.4], [-3686.8, -4633.7], [-3701.4, -4659.4], [-3688.6, -4608.7]];
/** The ramp that joins them, and the sloping lawn beside it. */
const RAMP: P[] = [[-3778.4, -4573], [-3757, -4580.6], [-3737.4, -4587.8], [-3722.5, -4594.4], [-3706, -4602.6]];
const NORTH_LAWN: P[] = [[-3770, -4553.4], [-3700, -4596.4], [-3684, -4605.6], [-3686, -4609.4], [-3704.4, -4600.6], [-3721, -4592], [-3736.6, -4585.6], [-3777.4, -4570.6]];
/** The street between the two, dug down past the building: how high it is at x. */
const STREET: P[] = [[-3905, -4596], [-3698.8, -4686.8]], FALLS: P[] = [[-3905, 14.4], [-3862, 12.2], [-3820, 9.4], [-3780, 7.7], [-3750, 7.2], [-3690, 7]];
const streetAt = (x: number) => { for (let i = 1; i < FALLS.length; i++) if (x < FALLS[i][0]) { const [a, b] = [FALLS[i - 1], FALLS[i]]; return a[1] + ((b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); } return 7; };
const VERGE: P[] = [[-3889, -4598.4], [-3862, -4610.6], [-3812.8, -4631.1], [-3796, -4637.8], [-3796, -4650], [-3889, -4609]];
const PARKING: P[] = [[-3797, -4637.6], [-3787.5, -4632.4], [-3778.6, -4637.4], [-3771, -4640.4], [-3750, -4645], [-3734, -4652.3], [-3705.7, -4661.6], [-3700, -4680], [-3796, -4644]];
const far = (x: number, y: number) => { const [a, b] = STREET, l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; return -(x - a[0]) * dy + (y - a[1]) * dx; };   // left of it is the municipality's side

// ---- Sunis Blue's -----------------------------------------------------------------------------------------
const SITE: P[] = [[-3810, -4650], [-3739.5, -4678], [-3716, -4690], [-3698, -4697], [-3722.5, -4756], [-3763, -4847], [-3774, -4846], [-3868.6, -4801], [-3872, -4793], [-3862, -4768]], LOT: P[] = [[-3906, -4609], [-3816, -4649], [-3843, -4712], [-3874, -4785], [-3886, -4740], [-3882, -4706], [-3915, -4697], [-3931, -4680]];
const WATER: P[][] = [
  [[-3794.1, -4710.9], [-3787.8, -4710.2], [-3782.8, -4710.9], [-3781.9, -4714.4], [-3783.8, -4718.6], [-3783.5, -4722.8], [-3787.8, -4725.2], [-3791.3, -4722.8], [-3794.8, -4716.5]],
  [[-3797.9, -4722.5], [-3793.8, -4722.8], [-3791.3, -4729.8], [-3793.4, -4733.3], [-3798.3, -4736.8], [-3800.1, -4743.8], [-3799.7, -4749.4], [-3803.2, -4752.5], [-3812.3, -4756.2], [-3810.2, -4748], [-3810.2, -4738.2], [-3807.4, -4729.8], [-3801.8, -4726.3]],
];
const [BASIN, TOTS]: P[] = [[-3807.4, -4762.8], [-3803.8, -4719.6]];
const DECKS: [P, number][] = [[[-3787.6, -4717.4], 13], [[-3807.4, -4763], 13.4], [[-3803.8, -4719.6], 7]];
const ISLETS: [P, number][] = [[[-3716.2, -4689.8], 5.5], [[-3775, -4833.6], 6]];
/** The restaurants' roofs, by colour. */
const ROOFS: [number, P[][]][] = [
  [0xe6d8c2, [[[-3751.4, -4705.5], [-3746.2, -4707.9], [-3751.4, -4720.7], [-3756.7, -4718.8]], [[-3761.4, -4720.2], [-3753.6, -4723.1], [-3772.4, -4767.7], [-3776.2, -4766], [-3763.3, -4732.1], [-3765.9, -4731]], [[-3784.3, -4782.1], [-3778.9, -4784.5], [-3784.3, -4798.3], [-3789.5, -4796.4], [-3788.6, -4786]]]],
  [0xf0ebe2, [[[-3746.2, -4707.9], [-3741.9, -4710.2], [-3746.7, -4723.1], [-3751, -4721]], [[-3752.7, -4724], [-3747.4, -4725.8], [-3766.2, -4770.4], [-3770.7, -4768.8]], [[-3769.3, -4737.1], [-3765.9, -4738.8], [-3768.6, -4746], [-3771.9, -4744.2]], [[-3776.2, -4754.3], [-3772.9, -4756], [-3775.7, -4762.9], [-3779.2, -4761.2]], [[-3778.6, -4785], [-3773.3, -4786], [-3780, -4800.2], [-3783.8, -4798.8]]]],
  [0xe7a93e, [[[-3745.5, -4727.7], [-3734, -4732.3], [-3736.2, -4737.4], [-3747.3, -4733.3]], [[-3748.6, -4736], [-3737.6, -4741], [-3739, -4745.8], [-3751, -4741.2]]]],
  [0xd0463a, [[[-3751.2, -4741.4], [-3745.2, -4743.8], [-3749.5, -4752.8], [-3755.2, -4750.7]], [[-3745, -4743.9], [-3739.5, -4746], [-3742.2, -4754.2], [-3747.8, -4752]], [[-3755.7, -4750.9], [-3749.7, -4753.1], [-3751.6, -4758.3], [-3757.3, -4756.2]], [[-3757.3, -4756.4], [-3751.7, -4758.8], [-3758.1, -4774], [-3763.8, -4772.1]], [[-3751.6, -4762.3], [-3747.4, -4766], [-3750.7, -4775.3], [-3756, -4773.1]]]],
  [0x8f867c, [[[-3781.7, -4767.7], [-3777.9, -4769.3], [-3782.4, -4781], [-3786.5, -4779.3]], [[-3777.9, -4769.3], [-3772.9, -4771.2], [-3777.1, -4782.1], [-3782.2, -4780.7]]]],
];
const SHADES: P[] = [[-3736, -4715.5], [-3730.5, -4717.9], [-3724.8, -4719.8], [-3736.7, -4724.5], [-3731.4, -4726.4], [-3725.7, -4727.4]], TAUPE: P[] = [[-3771, -4773.1], [-3772, -4776.6], [-3773, -4780.1], [-3774.1, -4783.7], [-3767.4, -4774.3], [-3768.5, -4777.9], [-3769.5, -4781.4], [-3770.6, -4784.9], [-3763.9, -4775.6], [-3765, -4779.1], [-3766, -4782.6], [-3767, -4786.1], [-3760.4, -4776.8], [-3761.4, -4780.3], [-3762.5, -4783.9], [-3763.5, -4787.4]], BLUSH: P[] = [[-3770.5, -4789.3], [-3772.1, -4792.7], [-3773.7, -4796.1], [-3775.3, -4799.6], [-3777, -4803], [-3767.6, -4790.5], [-3769.2, -4794], [-3770.9, -4797.4], [-3772.5, -4800.8], [-3774.1, -4804.2], [-3764.8, -4791.8], [-3766.4, -4795.2], [-3768, -4798.6], [-3769.6, -4802], [-3771.2, -4805.5]];
/** Whatever grows or stands here is drawn below. */
export const belediye = (x: number, y: number) => HERE() && x > -3932 && x < -3676 && y > -4850 && y < -4536 && (inside(UPPER, x, y) || inside(LOWER, x, y) || inside(NORTH_LAWN, x, y) || inside(DRIVE, x, y) || inside(GARDEN, x, y) || inside(SITE, x, y) || inside(LOT, x, y) || inside(PARKING, x, y));
/** Footprints left out: what satellites took for buildings here. */
export const CLEARED_BELEDIYE: P[][] = [UPPER, LOWER, NORTH_LAWN, DRIVE, SITE, LOT, [[-3806, -4550], [-3792, -4550], [-3792, -4567], [-3806, -4567]], disc(-3860, -4602, 8)];

export function belediyeGround(paint: Kit["paint"], ter: Float32Array) {
  if (!HERE()) return;
  // two levels and the street beside them
  const upper = offset(UPPER, -0.5), pit = offset(PIT, 0.5), long = lengthOf(RAMP), was = ter.slice();
  for (let y = -4850; y < -4536; y++) for (let x = -3910; x < -3676; x++) {
    const i = (y - GY) * TW + x - GX; if (x <= GX || y <= GY || x >= GX + TW - 1 || y >= GY + TH - 1) continue;
    const f = far(x, y);
    if (inside(pit, x, y)) ter[i] = LOW;
    else if (inside(upper, x, y)) ter[i] = x < -3815 && y > -4600 ? HIGH + (clamp(-3815 - x, 0, 47) / 47) * 1.6 : y > -4566 ? HIGH - (clamp(y + 4566, 0, 22) / 22) * 0.7 : HIGH;
    else if (inside(LOWER, x, y)) ter[i] = LOW;
    else if (inside(GARDEN, x, y)) ter[i] = Math.max(was[i], HIGH + 0.2);
    else if ((f > -4.6 && f < 4.6 && x < -3690) || inside(PARKING, x, y) || (f > 0 && inside(VERGE, x, y))) ter[i] = Math.min(was[i], streetAt(x));
  }
  walk(RAMP, 0.5, 0, (x, y, dx, dy, s) => { for (let o = -1.5; o <= 1.5; o += 0.5) { const ix = Math.round(x - dy * o - GX), iy = Math.round(y + dx * o - GY); if (ix > 0 && iy > 0 && ix < TW && iy < TH) ter[iy * TW + ix] = HIGH + (LOW - HIGH) * (s / long); } });

  const stroke = (l: P[], w: number, c: number, only?: (o: number) => boolean) => { for (const q of thick(l, w, false)) paint(q, c, only); }, ring = (l: P[], w: number, c: number, only?: (o: number) => boolean) => stroke([...l, l[0], l[1]], w, c, only), road = (o: number) => o === C.ASPHALT || o === C.LINE;
  paint(PARKING, C.PAVERS, o => !road(o)); paint(GARDEN, C.LAWN); paint([[-3860, -4566.8], [-3850.6, -4561], [-3836.9, -4564.4], [-3797, -4540], [-3790.6, -4543.6], [-3806.6, -4568], [-3815.5, -4588.6], [-3826, -4584]], C.LAWN, o => !road(o)); paint(NORTH_LAWN, C.LAWN, o => !road(o));
  // above: big pale slabs with dark joints, square to the building
  const u: P = [0.923, -0.385], joint = (o: number) => o === C.KORDON;
  paint(UPPER, C.KORDON); paint(DRIVE, C.TARTAN);
  for (let k = -24; k < 24; k++) for (const [d, e] of [[u, [-u[1], u[0]]], [[-u[1], u[0]], u]] as [P, P][]) stroke([[-3780 + e[0] * k * 4 - d[0] * 96, -4594 + e[1] * k * 4 - d[1] * 96], [-3780 + e[0] * k * 4 + d[0] * 96, -4594 + e[1] * k * 4 + d[1] * 96]], 0.36, C.PAVERS, joint);
  ring(PIT, 2.6, C.PAVERS); paint(PIT, C.SLATE);
  for (let k = 0; k < 4; k++) { const a = 0.8 + k * 1.571, q = (r: number, e: number): P => [PIT_MID[0] + Math.cos(a + e) * r, PIT_MID[1] + Math.sin(a + e) * r], leaf = [q(4, 0), q(5.6, -0.24), q(7.4, 0), q(5.6, 0.24)]; paint(leaf, C.LAWN); ring(leaf, 0.3, C.RIM); }
  for (let k = 0; k < 8; k++) { const a = 0.4 + k * 0.785, c: P = [PIT_MID[0] + Math.cos(a) * 3.4, PIT_MID[1] + Math.sin(a) * 3.4]; paint(disc(...c, 1.05, 14), C.RIM); paint(disc(...c, 0.72, 14), C.WATER); }
  paint(disc(...PIT_MID, 2, 18), C.RIM); paint(disc(...PIT_MID, 1.6, 18), C.PAVERS);
  for (const [x, y] of [[-3782, -4548], [-3786.6, -4558]] as P[]) { paint(disc(x, y, 3.4, 12), C.LAWN); for (let k = 0; k < 4; k++) paint(disc(x + Math.cos(0.4 + k * 1.571) * 2, y + Math.sin(0.4 + k * 1.571) * 2, 0.9, 10), C.CLAY); stroke([[x - 2.6, y - 1], [x + 2.6, y + 1]], 0.6, C.MARBLE); stroke([[x - 1, y + 2.6], [x + 1, y - 2.6]], 0.6, C.MARBLE); }
  stroke(RAMP, 3.4, C.PAVERS);
  // below
  paint(LOWER, C.KORDON); for (const p of LAWNS) paint(p, C.LAWN); for (const p of DARK) paint(p, C.TARTAN);
  for (const [r, w, c] of [[17.4, 0.5, C.PAVERS], [13.6, 0.4, C.PAVERS], [9.4, 0.4, C.RIM]]) ring(disc(...STAGE, r, 60), w, c, o => o === C.KORDON);
  for (let k = 0; k < 6; k++) { const a = 1.9 + k * 0.5; paint(disc(STAGE[0] + Math.cos(a) * 6.4, STAGE[1] + Math.sin(a) * 6.4, 1.8, 14), C.PLAZA, o => o === C.KORDON); }

  // Sunis Blue: earth under parked cars behind it, a drive along its back, lawns, the pool on its brick decks
  paint(LOT, C.DUNE); paint(SITE, C.LAWN, o => !road(o) && o !== C.SETTS); stroke([[-3812.6, -4648.6], [-3870.4, -4785]], 7, C.ASPHALT);
  paint([[-3796, -4703], [-3812, -4694], [-3817, -4712], [-3826, -4746], [-3838, -4760], [-3822, -4776], [-3790, -4778], [-3772, -4742], [-3766, -4712]], C.PAVE);
  for (const p of [[[-3812, -4690], [-3804, -4693], [-3799, -4702], [-3806, -4707], [-3815, -4705]], [[-3800, -4692.6], [-3765, -4706], [-3772, -4711], [-3790, -4703], [-3798, -4700]], [[-3834, -4748], [-3828, -4752], [-3830, -4764], [-3838, -4764]], [[-3835, -4772], [-3800, -4785], [-3792, -4789], [-3794, -4778], [-3806, -4779], [-3822, -4774]]] as P[][]) paint(p, C.LAWN);
  for (const [c, r] of DECKS) paint(disc(...c, r, 30), C.BRICKS);
  for (const p of [...WATER, disc(...BASIN, 7.4, 28), disc(...TOTS, 3.8, 20)]) paint(offset(ccw(p), 0.7), C.RIM); for (const p of [...WATER, disc(...BASIN, 7.4, 28), disc(...TOTS, 3.8, 20)]) paint(p, C.WATER);
  paint(disc(...BASIN, 1.7, 14), C.LAWN);
  for (const l of [[[-3786.6, -4731.4], [-3780, -4722]], [[-3812, -4757], [-3799, -4752]]] as P[][]) stroke(l, 1.8, C.WOOD);
  paint([[-3768, -4712], [-3762, -4722], [-3765, -4732], [-3772, -4748], [-3777, -4762], [-3781, -4782], [-3791, -4784], [-3788, -4764], [-3779, -4742]], C.PLAZA); for (let k = 0; k < 6; k++) { const x = -3770.6 - k * 2.9, y = -4730 - k * 8.4; ring(disc(x, y, 1.9, 16), 0.5, C.PAVERS, o => o === C.PLAZA); }
  stroke([[-3669.6, -4604], [-3701, -4686.6], [-3731, -4757.6], [-3768.4, -4844]], 7.6, C.PAVERS, o => !road(o) && o !== C.CYCLE && o !== C.SETTS);   // the promenade
  stroke([[-3676, -4609], [-3699, -4667]], 6, C.PAVERS, o => o === C.LAWN || o === C.GRASS || o === C.SIDEWALK);
  for (const [c, r] of ISLETS) { paint(disc(...c, r + 2.2, 26), C.PLAZA, o => !road(o)); paint(disc(...c, r * 0.5, 18), C.LAWN); ring(disc(...c, r * 0.5, 18), 0.5, C.RIM); }
  for (const l of [[[-3745.6, -4693], [-3752.8, -4707]], [[-3790.4, -4799], [-3797, -4815]]] as P[][]) stroke(l, 8.4, C.KORDON);
  for (const l of [[[-3751, -4726], [-3729, -4735.4]], [[-3748.6, -4737.4], [-3728.6, -4745.6]], [[-3764, -4776], [-3745, -4786]]] as P[][]) stroke(l, 1.7, C.PLAZA);
}

interface Hand extends Kit { clear(x: number, y: number, r: number): boolean; person(x: number, y: number, k: number): void; car(x: number, y: number, u: P, seed: number): void }
export function belediyeShapes(kit: Hand) {
  if (!HERE()) return;
  const { add, box, heightAt, clear, person, car } = kit, { prism, turn } = builder(kit);
  const rod = (a: P, h0: number, b: P, h1: number, r: number, c: number, r1 = r) => add({ k: "limb", from: [...a, h0], to: [...b, h1], r0: r, r1, c, airy: r < 0.2, dark: r < 0.2 });
  const tree = (x: number, y: number, r: number, h: number, kind: "leaf" | "pine" | "cypress" | "bush", b = heightAt(x, y)) => add({ k: "tree", x, y, b, r, h, kind, seed: Math.round(x * 7 + y * 3) });
  const palm = (x: number, y: number, h: number) => add({ k: "palm", x, y, b: heightAt(x, y), h, r: 2.6, seed: Math.round(x * 5 + y) });
  const u: P = [0.923, -0.385], n: P = [0.385, 0.923], at = (o: P, a: number, c: number): P => [o[0] + u[0] * a + n[0] * c, o[1] + u[1] * a + n[1] * c];
  const WHITE = 0xf5f3ed, GLASS = 0xbfe0e2;

  // ---- the edges of the two squares -------------------------------------------------------------------------
  /** The upper square's edge seen from below: a white slab on columns, dark behind them, a glass rail on it. */
  const gallery = (l: P[], out: number, top: number, low: number, columns: boolean) => walk(l, 2, 1, (x, y, dx, dy, s) => {
    const q = (o: number): P => [x + dy * out * o, y - dx * out * o];
    box(...q(-0.4), [dx, dy], 2.2, 1.3, low - 0.4, top - 1, { wc: Math.round(s) % 6 === 1 ? 0x59666e : 0x36424b, rc: 0x36424b });
    box(...q(0.15), [dx, dy], 2.2, 1.8, top - 1.1, top + 0.15, { wc: WHITE, rc: 0xf8f6f0 }); box(...q(0.9), [dx, dy], 2.1, 0.17, top + 0.15, top + 1.05, { wc: GLASS, rc: 0xe6f3f3, airy: true });
    if (columns && Math.round(s) % 4 === 1) turn(...q(0.95), [[low - 0.3, 0.42], [top - 1, 0.42]], WHITE);
  });
  gallery(EAST, 1, HIGH, LOW, true); gallery([[-3772.4, -4622], [-3764.6, -4625.2]], 1, HIGH, LOW, true);
  PIT.forEach((a, i) => gallery([a, PIT[(i + 1) % 4]], -1, HIGH, LOW, true));
  // at its southern corner a white wall leans out over a channel of water under brown beams
  walk(CASCADE, 2, 1, (x, y, dx, dy, s) => {
    const q = (o: number): P => [x + dy * o, y - dx * o];
    box(...q(-0.2), [dx, dy], 2.2, 1.6, LOW - 0.4, HIGH + 0.15, { wc: WHITE, rc: 0xf8f6f0 }); box(...q(-2.6), [dx, dy], 2.1, 1.7, HIGH - 0.2, HIGH + 0.3, { wc: 0x8fb9b4, rc: Math.round(s) % 4 === 1 ? 0xa9d3cc : 0x7fb5ae });
    box(...q(3), [dx, dy], 2.1, 3, LOW - 0.3, LOW + 0.35, { wc: 0xdcd6ca, rc: 0x4fb4cc }); rod(q(0.5), HIGH - 0.4, q(6), LOW + 1.4, 0.17, 0x5a4034); rod(q(6), LOW + 1.4, q(6.2), LOW - 0.2, 0.17, 0x5a4034);
  });
  gallery([[-3778.6, -4637.4], [-3771, -4640.4]], 1, HIGH, 7.6, false);
  /** A wall that holds up the higher of its two sides. */
  const hold = (l: P[], over: number, c: number, side = 2.4) => walk(l, 2, 1, (x, y, dx, dy) => { const a = heightAt(x - dy * side, y + dx * side), b = heightAt(x + dy * side, y - dx * side); if (Math.abs(a - b) > 0.25 || over > 0.7) box(x, y, [dx, dy], 2.2, 1.3, Math.min(a, b) - 0.6, Math.max(a, b) + over, { wc: c, rc: 0xf6f1e4 }); });
  hold([[-3889, -4598.6], [-3862, -4610.8], [-3812.8, -4631.3], [-3796, -4638]], 0.7, 0xefe5d0); hold([[-3796, -4638], [-3787, -4632.8], [-3778.6, -4637.4]], 0.4, WHITE); hold([[-3813, -4645.8], [-3738, -4678.8]], 1.1, 0xd9ccb4); hold([[-3778.2, -4570.6], [-3757, -4584]], 0.5, WHITE, 1.4); hold([[-3707, -4605], [-3684, -4610.8]], 0.4, WHITE);
  walk([[-3756.6, -4584.4], [-3738.4, -4590.4], [-3723.6, -4596.8], [-3707, -4605]], 2, 1, (x, y, dx, dy) => box(x - dy * 0.8, y + dx * 0.8, [dx, dy], 2.6, 3.2, LOW - 0.4, Math.max(LOW + 0.4, heightAt(x - dy * 2.6, y + dx * 2.6)), { wc: 0xe9e2d2, rc: 0xf0ece2 }));
  walk(RAMP, 2, 1, (x, y, dx, dy) => { const h = heightAt(x, y); for (const e of [-1.9, 1.9]) { const px = x - dy * e, py = y + dx * e, low = Math.min(h, heightAt(px - dy * e * 0.9, py + dx * e * 0.9)); box(px - dy * e * 0.12, py + dx * e * 0.12, [dx, dy], 2.1, 0.9, low - 0.5, h + 0.55, { wc: WHITE, rc: 0xf8f6f0 }); } });

  // ---- the building ------------------------------------------------------------------------------------------
  const O: P = [-3849.3, -4606.5], L = 67, F = 4.2, b = HIGH, quad = (a0: number, a1: number, c0: number, c1: number): P[] => [at(O, a0, c0), at(O, a1, c0), at(O, a1, c1), at(O, a0, c1)];
  // four storeys and, set back behind a terrace, a fifth; a white frame closes the terrace on the square's side
  prism([at(O, 0, 0), at(O, 25.6, 0), at(O, 25.6, 5.6), at(O, 39.4, 5.6), at(O, 39.4, 0), at(O, L, 0), at(O, L, 21.6), at(O, 3.2, 21.6), at(O, 3.2, 16.8), at(O, 0, 16.8)], b - 2, b + 4 * F, { bright: true, wall: Wall.SLOTS, wc: 0xf3ebdc, rc: 0xd3a98c, floor: F });
  prism([at(O, 0, 0), at(O, 25.6, 0), at(O, 25.6, 5.6), at(O, 39.4, 5.6), at(O, 39.4, 0), at(O, L, 0), at(O, L + 0.1, 16.6), at(O, 0, 16.6)].map((q, i) => (i < 6 ? at(q, 0, -0.12) : q)), b + 4 * F, b + 5 * F, { bright: true, wall: Wall.SLOTS, wc: 0xf3ebdc, rc: 0xcdc6b8, floor: F });
  prism(quad(25.6, 39.4, 0.2, 5.8), b - 2, b + 1.2 * F, { bright: true, wall: Wall.SLOTS, wc: 0xf3ebdc, rc: 0xcf9f80, floor: F });
  { const g = quad(26, 39, 5.1, 5.7); prism(g, b + 1.2 * F, b + 4.6 * F, { bright: true, wall: Wall.CURTAIN, wc: WHITE, rc: WHITE, floor: 0 }); for (const a of [29.6, 35.4]) turn(...at(O, a, 4.2), [[b + 1.2 * F, 0.5], [b + 4.7 * F, 0.5]], WHITE); prism(quad(25.4, 39.6, 0, 5.8), b + 4.7 * F, b + 5 * F, { wc: 0xf3ebdc, rc: 0xe3dccd }); }
  prism(quad(3.2, L, 20.8, 21.7), b + 5 * F - 0.9, b + 5 * F + 0.2, { wc: WHITE, rc: 0xf8f6f0, roof: Roof.PLAIN, airy: true }); for (let a = 3.6; a <= L; a += 6.3) { prism(quad(a - 0.3, a + 0.3, 20.8, 21.5), b + 4 * F, b + 5 * F - 0.8, { wc: WHITE, rc: WHITE, roof: Roof.PLAIN }); prism(quad(a - 0.25, a + 0.25, 16.4, 21.4), b + 5 * F - 0.6, b + 5 * F, { wc: WHITE, rc: 0xf8f6f0, roof: Roof.PLAIN, airy: true }); }
  prism(quad(1, 6, 1.2, 5), b + 5 * F, b + 5 * F + 2.6, { wc: 0xece4d4, rc: 0xd9d2c4 }); prism(quad(43, 51, 1.4, 5.4), b + 5 * F, b + 5 * F + 2.4, { wc: 0xece4d4, rc: 0xe3dccd });
  for (const [a0, a1, c] of [[4, 22, 14], [6, 22, 11.6], [41, 58, 12], [42, 58, 9.6]]) for (let a = a0; a < a1; a += 1.5) box(...at(O, a, c), u, 1, 1.6, b + 5 * F, b + 5 * F + 1.1, { wc: 0xb9bec1, rc: 0xdfe3e4 });   // the coolers, in rows
  // the end towards the sea: grey stone with the name, a strip of glass beside it, all in a white frame
  const end = (c0: number, c1: number, o: number): P[] => [at(O, L, c0), at(O, L + o, c0), at(O, L + o, c1), at(O, L, c1)], sign = (c: number, z: number, w: number, h: number, tone: number) => prism(end(c - w / 2, c + w / 2, 0.75), z - h / 2, z + h / 2, { wc: tone, rc: tone, roof: Roof.PLAIN, airy: true });
  prism(end(0, 21.7, 1.6), b + 5 * F - 0.8, b + 5 * F + 0.2, { wc: WHITE, rc: 0xf8f6f0, roof: Roof.PLAIN, airy: true }); prism(end(0, 1, 1.4), b - 1, b + 5 * F - 0.8, { wc: WHITE, rc: WHITE, roof: Roof.PLAIN, airy: true });
  prism(end(1, 5, 0.3), b - 1, b + 4.7 * F, { bright: true, wall: Wall.LOUVRES, wc: WHITE, rc: WHITE, floor: F, roof: Roof.PLAIN }); prism(end(5, 16, 0.55), b - 1, b + 4.8 * F, { bright: true, wall: Wall.STONE, wc: 0x858b91, rc: 0x9aa0a4, floor: 0, roof: Roof.PLAIN });
  for (const [dc, dz] of [[0, 1.1], [0.95, 0.55], [0.95, -0.55], [0, -1.1], [-0.95, -0.55], [-0.95, 0.55]]) sign(10.4 + dc, b + 15.6 + dz, 0.8, 0.8, 0xd23b36); for (let k = 0; k < 9; k++) sign(6.6 + k * 0.95, b + 12.6, 0.6, k === 4 ? 1.7 : 1.15, k === 4 ? 0xe9ebea : 0x3f6fa8); for (let k = 0; k < 6; k++) sign(8.4 + k * 0.8, b + 11.2, 0.45, 0.5, 0x3f6fa8);
  // the council's wing: lower, louvres and glass on the square, a dark gateway for its head, joined on under white beams
  const W: P[] = ccw([[-3806.6, -4568.4], [-3791.8, -4574.8], [-3800, -4594.6], [-3815, -4588.4]]), wing = 3 * F;
  prism(W, b - 2, b + wing, { bright: true, wall: Wall.LOUVRES, wc: WHITE, rc: 0x8f9396, floor: F });
  prism(ccw([[-3803.4, -4566.6], [-3795, -4570.2], [-3800, -4582.4], [-3808.4, -4578.8]]), b - 1, b + wing + 3.6, { wall: Wall.STONE, wc: 0x6d7278, rc: 0x7d8286, floor: 0 }); prism(ccw([[-3801.6, -4570], [-3797.6, -4571.8], [-3801.6, -4581.2], [-3805.6, -4579.4]]), b + wing + 3.6, b + wing + 4.3, { wc: 0x9aa0a4, rc: 0x6b8791 });
  prism(ccw([[-3813.4, -4589.4], [-3801.4, -4594.4], [-3804.6, -4602], [-3816.6, -4597]]), b - 1, b + 2 * F, { wall: Wall.CURTAIN, wc: WHITE, rc: 0x5f8f93, floor: 0 });
  for (let k = 0; k < 4; k++) { const a: P = [-3814.4 + k * 4.75, -4588.6 - k * 1.95], c = at(a, 0, -4.8); box(...c, n, 10.4, 0.8, b + 2 * F + 0.4, b + 2 * F + 1.5, { wc: WHITE, rc: 0xf8f6f0 }); }
  walk([[-3791, -4577.6], [-3798.6, -4596]], 4.4, 1, (x, y) => turn(x, y, [[b, 0.45], [b + 3.6, 0.45]], WHITE)); prism(ccw([[-3792.4, -4575.6], [-3789.8, -4576.7], [-3798.2, -4597], [-3800.6, -4596]]), b + 3.6, b + 4.3, { wc: WHITE, rc: 0xf0ece2, roof: Roof.PLAIN });
  for (const [k, [x, y]] of ([[-3787.4, -4566.6], [-3784.6, -4567.6]] as P[]).entries()) { const g = heightAt(x, y); turn(x, y, [[g, 0.13], [g + 9.6, 0.08]], 0xe9ebea); if (k === 0) add({ k: "flag", x, y, t: g + 9.4, g: 1.9 }); }

  // ---- the statue: a red figure of folded steel, standing on the lower floor and rising through the hole ------
  const RED = 0xd3202c, [sx, sy] = PIT_MID, fig = (a: number[], z: number[], r0: number, r1: number) => rod([sx + a[0], sy + a[1]], LOW + a[2], [sx + z[0], sy + z[1]], LOW + z[2], r0, RED, r1);
  fig([-0.7, 0, 0], [-0.9, 0, 4.4], 1.05, 0.95); fig([0.9, 0.2, 0], [0.7, 0.1, 4.6], 1.05, 0.9); fig([-0.9, 0, 4.2], [0.1, 0, 8.6], 0.95, 0.72); fig([0.7, 0.1, 4.4], [0.5, 0, 8.8], 0.9, 0.7);
  fig([0.2, 0, 8.4], [1.5, -0.1, 11], 0.72, 0.85); fig([1.5, -0.1, 11], [0.9, 0, 12.6], 0.85, 0.7); fig([1.3, 0, 12.4], [-2.7, 0.3, 13.9], 0.75, 0.62); fig([-2.7, 0.3, 13.9], [-3, 0.3, 12.9], 0.6, 0.35); fig([0.2, 0, 8.6], [-1.2, 0.1, 11.2], 0.62, 0.45); fig([-1.2, 0.1, 11.2], [0.7, 0, 12.4], 0.45, 0.55);

  // ---- life on the squares -----------------------------------------------------------------------------------
  for (let k = 0; k < 60; k++) { const x = -3850 + hash(k, 861) * 94, y = -4637 + hash(k, 862) * 90; if (inside(UPPER, x, y) && !inside(offset(PIT, 1.4), x, y) && clear(x, y, 0.6)) person(x, y, k); }
  for (let k = 0; k < 66; k++) { const x = -3768 + hash(k, 863) * 84, y = -4662 + hash(k, 864) * 74; if (inside(LOWER, x, y) && clear(x, y, 0.6)) person(x, y, k + 70); }
  for (const [x, y, r] of TREES) if (clear(x, y, 0.5)) tree(x, y, r, r + 2.4, "leaf"); for (const [k, [x, y]] of PALMS.entries()) if (clear(x, y, 0.5)) palm(x, y, 7 + hash(k, 865) * 3);
  // clipped ficus on either side of the theatre, storeys of leaves on a pale trunk
  for (const [x, y] of [[-3682.9, -4627.2], [-3688.8, -4642.6]] as P[]) { const g = heightAt(x, y); rod([x, y], g, [x, y], g + 2, 0.45, 0xcbbca4); for (const [z, r, dx] of [[1.6, 2.5, 0], [2.7, 2.1, 0.7], [3.7, 1.7, -0.4], [4.6, 1.2, 0.2]]) tree(x + dx, y, r, 1.3, "bush", g + z); }
  for (let k = 0; k < 24; k++) { const a = 1.72 + k * 0.118, x = STAGE[0] + Math.cos(a) * 17.4, y = STAGE[1] + Math.sin(a) * 17.4; if (inside(LOWER, x, y)) box(x, y, [Math.cos(a), Math.sin(a)], 0.7, 1.1, LOW, LOW + 0.7, { wc: 0x8a6f58, rc: 0x6b8f42 }); }
  for (const [r, a0, a1, h, w] of [[11, 1.75, 2.5, 0.55, 0.8], [11, 3.75, 4.5, 0.55, 0.8], [9.4, 2.1, 4.1, 0.45, 0.6]]) for (let a = a0; a < a1; a += 1.4 / r) box(STAGE[0] + Math.cos(a) * r, STAGE[1] + Math.sin(a) * r, [-Math.sin(a), Math.cos(a)], 1.6, w, LOW, LOW + h, { wc: WHITE, rc: r > 10 ? 0xf4f1e8 : 0xe0d6c2 });
  for (const a of [1.9, 2.15, 4, 4.3]) tree(STAGE[0] + Math.cos(a) * 12.4, STAGE[1] + Math.sin(a) * 12.4, 0.9, 1.2, "bush");
  for (let k = 0; k < 5; k++) box(-3681.4 - k * 1.05, -4630.6 - k * 2.5, [0.385, 0.923], 1.3, 0.8, LOW, LOW + 0.75, { wc: 0x6b4a38, rc: 0x8a6650 });
  for (const [x, y] of [[-3757.8, -4596.6], [-3734.3, -4602.2], [-3718.8, -4608.6], [-3750.8, -4642], [-3735.3, -4648.4], [-3704, -4646], [-3706, -4609], [-3780, -4577], [-3770, -4611], [-3790, -4604], [-3835, -4588], [-3850, -4581]] as P[]) if (clear(x, y, 0.3)) add({ k: "lamp", x, y, b: heightAt(x, y), h: 6, warm: true });
  for (const [x, y] of [[-3757.6, -4596.4], [-3734.6, -4602], [-3718.6, -4608.8]] as P[]) { const g = heightAt(x + 1.4, y - 1); box(x + 1.4, y - 1, u, 1.6, 1.6, g, g + 0.6, { wc: WHITE, rc: 0xe6e1d6 }); turn(x + 1.4, y - 1, [[g + 0.6, 0.55], [g + 1.3, 0.75], [g + 2, 0.5], [g + 2.6, 0.12]], 0x7d858a); }
  for (let k = 0; k < 9; k++) tree(-3859 + k * 4.2, -4567.6 - k * 1.75, 2.1 + hash(k, 866) * 0.6, 4.4, "leaf"); for (let k = 0; k < 8; k++) tree(-3853 + k * 7.6, -4611.6 - k * 3.1, 1.5 + hash(k, 867) * 0.6, 3.2, "leaf");
  for (const [x, y, r] of [[-3826.6, -4571.6, 1.1], [-3816.6, -4562, 1.3], [-3796.6, -4542.6, 1.2], [-3747, -4575.8, 1.2], [-3745.4, -4577.4, 1.1], [-3719, -4591.4, 1.3], [-3768.4, -4560, 1.2], [-3769.4, -4564.4, 1.4], [-3772, -4569, 1.7]]) tree(x, y, r, 1.6, "bush");
  for (let k = 0; k < 17; k++) { const x = -3761.8 + k * 2.88, y = -4650 - k * 1.05; if (hash(k, 868) < 0.86) car(x, y, [-0.385, -0.923], k + 3); } for (let k = 0; k < 5; k++) car(-3795 + k * 3.1, -4639.4 - k * 1, [-0.385, -0.923], k + 40);

  for (const [x, y, l] of [[-3859.6, -4599.4, 5.4], [-3855.6, -4603, 5.4], [-3882, -4593.4, 4]]) { const g = heightAt(x, y); box(x, y, n, l, 2.8, g - 0.4, g + 2.6, { wc: 0xe9e4da, rc: 0xf0ece2 }); }   // huts behind a green screen
  walk([[-3866, -4600], [-3853, -4608.6]], 2, 1, (x, y, dx, dy) => { const g = heightAt(x, y); box(x, y, [dx, dy], 2.1, 0.4, g - 0.3, g + 2.2, { wc: 0x3f7a30, rc: 0x5b9f3a }); });

  sunis(kit, { tree, palm, rod, hold });
}

type Tools = { tree(x: number, y: number, r: number, h: number, kind: "leaf" | "pine" | "cypress" | "bush", b?: number): void; palm(x: number, y: number, h: number): void; rod(a: P, h0: number, b: P, h1: number, r: number, c: number, r1?: number): void; hold(l: P[], over: number, c: number): void };
function sunis(kit: Hand, { tree, palm, rod, hold }: Tools) {
  const { add, box, heightAt, clear, person, car } = kit, { prism, turn } = builder(kit), B = 8.3, H = 3.15, TAN = 0xc09a82, PALE = 0xefeae0, DARK_EAVE = 0x70767c;
  const wall = (o: Partial<Prism> = {}): Partial<Prism> => ({ bright: true, wall: Wall.TERRACED, wc: PALE, rc: TAN, floor: H, ...o });
  /** A block whose every floor has a white balcony running round it. */
  const banded = (p: P[], floors: number, out: number, o: Partial<Prism> = {}) => { const q = ccw(p); prism(q, B - 2, B + floors * H, wall(o)); const rim = offset(q, out); for (let f = 1; f < floors; f++) prism(rim, B + f * H - 0.25, B + f * H + 0.95, { wc: 0xf8f6f0, rc: 0xe9e2d6, roof: Roof.PLAIN }); };

  // ---- the two arms: twelve storeys at the back, four at the sea, each floor in between ending in a zigzag of terraces -----
  const ZIG: P[] = [[0, -0.02], [0.22, 0.045], [0.5, -0.03], [0.78, 0.045], [1, -0.02]], END = 4, TOP = 12, reach = (f: number) => (f < END ? 1 : 0.9 - (f - END) * 0.102);
  const arm = (s0: P, s1: P, n0: P, n1: P, balconies: [number, number][]) => {
    const spot = (t: number, w: number): P => lerp(lerp(s0, s1, t), lerp(n0, n1, t), w), front = (f: number, more = 0) => ZIG.map(([w, z]) => spot(reach(f) + (f < END ? 0 : z) + more, w));
    for (let f = END - 1; f < TOP; f++) {
      const low = f === END - 1 ? B - 2 : B + f * H - 0.1, top = B + (f + 1) * H;
      prism(offset(ccw([s0, ...front(f), n0]), 0.07 * (f - END + 1)), low, top, wall({ seed: 31 + f }));
      if (f < END) continue;
      // dark eaves over the terrace, part solid, part slats
      const e = front(f, 0.042), a = front(f, -0.012);
      for (const k of [0, 1, 2, 3]) {
        if ((k + f) % 3) prism(ccw([a[k], e[k], e[k + 1], a[k + 1]]), top + 0.75, top + 1.05, { wc: 0x3f454b, rc: DARK_EAVE, roof: Roof.PLAIN, airy: true });
        else for (let j = 0; j < 6; j++) prism(ccw([lerp(a[k], a[k + 1], j / 6), lerp(e[k], e[k + 1], j / 6), lerp(e[k], e[k + 1], (j + 0.5) / 6), lerp(a[k], a[k + 1], (j + 0.5) / 6)]), top + 0.75, top + 1, { wc: 0x3f454b, rc: 0x5a6067, roof: Roof.PLAIN, airy: true });
      }
      // green at the edge of the terrace below it
      const g = front(f - 1, -0.022), r = B + f * H; for (let j = 0; j < 7; j++) { const k = Math.min(3, Math.floor((j / 7) * 4)), q = lerp(g[k], g[k + 1], ((j / 7) * 4) % 1); if (hash(f * 9 + j, 871) < 0.72) tree(...q, 0.55 + hash(j, f, 872) * 0.35, 0.9, "bush", r + 0.3); }
      if (f % 2 === 0) add({ k: "palm", ...{ x: spot(reach(f) + 0.055, 0.12)[0], y: spot(reach(f) + 0.055, 0.12)[1] }, b: r, h: 2.6, r: 1.5, seed: f });
    }
    // white balconies that swell out from both sides
    for (const [t, w] of balconies) for (let f = 1; f < TOP; f++) {
      if (t + 0.09 > reach(f)) break;
      const a = spot(t, w), d = spot(t + 0.02, w), l = Math.hypot(d[0] - a[0], d[1] - a[1]), e: P = [(d[0] - a[0]) / l, (d[1] - a[1]) / l], o: P = w ? [-e[1], e[0]] : [e[1], -e[0]], half = 3.9, p = Array.from({ length: 9 }, (_, k): P => { const s = -1 + k / 4, h = Math.sqrt(Math.max(0, 1 - s * s)) * 1.7 + 0.15; return [a[0] + e[0] * s * half + o[0] * h, a[1] + e[1] * s * half + o[1] * h]; });
      prism(ccw([[a[0] - e[0] * half - o[0] * 0.3, a[1] - e[1] * half - o[1] * 0.3], ...p, [a[0] + e[0] * half - o[0] * 0.3, a[1] + e[1] * half - o[1] * 0.3]]), B + f * H - 0.3, B + f * H + 0.95, { wc: 0xf8f6f0, rc: 0xd9c7b4, roof: Roof.PLAIN, airy: true, bright: true });
    }
    // boxes of rust-coloured panels round the windows, as at the end towards the sea
    for (const [w0, w1, f0, f1] of [[0.16, 0.46, 2, 3.6]]) { const p = [spot(1, w0), spot(1.022, w0), spot(1.022, w1), spot(1, w1)]; prism(ccw(p), B + f0 * H - 0.4, B + f1 * H, { bright: true, wall: Wall.CUBES, wc: 0xb9562e, rc: 0xc4673c, floor: H }); }
    for (const t of [0.34, 0.66]) { const f = Math.floor(END + (0.9 - t) / 0.102) - 1, p = [spot(t, -0.022), spot(t + 0.1, -0.022), spot(t + 0.1, 0.03), spot(t, 0.03)]; prism(ccw(p), B + H, B + f * H, { bright: true, wall: Wall.CUBES, wc: 0xb9562e, rc: 0xc4673c, floor: H }); }
  };
  arm([-3802.7, -4690.3], [-3752.4, -4706.6], [-3793, -4666.5], [-3747.3, -4688.6], [[0.2, 0], [0.52, 0], [0.86, 0], [0.12, 1], [0.4, 1], [0.7, 1]]);
  arm([-3840.6, -4794], [-3796.6, -4810.6], [-3837.4, -4771.8], [-3789.4, -4793.4], [[0.12, 0], [0.5, 0], [0.84, 0], [0.24, 1], [0.6, 1]]);
  // their roots: the tallest blocks, with a pale penthouse and a tower of glass for the lifts
  const NORTH: P[] = [[-3811.3, -4658], [-3802, -4663.7], [-3791.6, -4666.6], [-3788, -4674], [-3789.3, -4682.7], [-3799.3, -4691.4], [-3817.5, -4685], [-3823.5, -4683], [-3820, -4672.3], [-3817, -4672]], SOUTH: P[] = [[-3861.7, -4765.3], [-3853.3, -4764.7], [-3848, -4767], [-3841.3, -4772.7], [-3836, -4772], [-3832.7, -4784.7], [-3837.3, -4795], [-3854.7, -4791.3], [-3865, -4787], [-3861.7, -4778]];
  for (const [p, s] of [[NORTH, 5], [SOUTH, 6]] as [P[], number][]) prism(ccw(p), B - 2, B + TOP * H + 1, wall({ rc: 0xd8cbc2, seed: s }));
  for (const [p, t] of [[[[-3816.6, -4676.4], [-3810.6, -4673.6], [-3802.8, -4676.6], [-3804.6, -4682], [-3813.4, -4684.6], [-3818.6, -4681.6]], 2.9], [[[-3855.4, -4769.4], [-3850, -4768.6], [-3845, -4775.4], [-3847, -4779.8], [-3854.6, -4776.6]], 2.9], [[[-3846, -4775.6], [-3839.4, -4778.2], [-3841.4, -4783.6], [-3846.6, -4781.4]], 2.4], [[[-3853.4, -4783.4], [-3847, -4785.4], [-3849, -4790.8], [-3854.6, -4788.8]], 2.2], [[[-3845, -4785.6], [-3840, -4787.4], [-3841.4, -4792], [-3846.4, -4790.4]], 2.2]] as [P[], number][]) prism(ccw(p), B + TOP * H + 1, B + TOP * H + 1 + t, { wc: 0xf4f0e6, rc: 0xf1ece0, wall: Wall.RIBBON, floor: 3 });
  for (const p of [[[-3813.5, -4685.4], [-3806.2, -4682.3], [-3804.2, -4686], [-3811.5, -4689.2]], [[-3847.6, -4766.4], [-3843.4, -4765.6], [-3840.4, -4772.4], [-3844.4, -4774.4]]] as P[][]) prism(ccw(p), B - 2, B + TOP * H + 2.6, { wall: Wall.CURTAIN, wc: 0xc9dfe3, rc: 0xf4f1e8, floor: 0 });

  // ---- the back of the horseshoe: two blocks of eleven storeys and a lower one between them, bent round the pool -----------
  banded([[-3818.5, -4683.5], [-3811.6, -4687.6], [-3814.6, -4697], [-3820, -4708.6], [-3828.5, -4707.7]], 11, 0.9, { rc: 0xefe6d4, seed: 11 });
  banded([[-3842.3, -4740.4], [-3834.6, -4745.8], [-3837, -4755], [-3843.4, -4764.6], [-3850.8, -4760.4]], 11, 0.9, { rc: 0xefe6d4, seed: 12 });
  for (const [k, p] of ([[[-3828.5, -4707.7], [-3820, -4708.6], [-3818.6, -4714], [-3828, -4720], [-3834, -4718]], [[-3838.6, -4728], [-3830, -4731.6], [-3831.6, -4741], [-3834.6, -4745.8], [-3842.3, -4740.4]]] as P[][]).entries()) for (let f = 0; f < 3; f++) { const c: P = k ? [-3841, -4742] : [-3829, -4707.6], q = p.map(v => lerp(v, c, f * 0.27)); prism(ccw(q), B + (f ? (6 + f) * H : -2), B + (7 + f) * H, wall({ seed: 20 + f + k })); prism(ccw(q.map(v => lerp(v, c, -0.08))), B + (7 + f) * H + 0.8, B + (7 + f) * H + 1, { wc: 0x3f454b, rc: DARK_EAVE, roof: Roof.PLAIN, airy: true }); }
  const LOWBLOCK: P[] = [[-3835.4, -4718.8], [-3838.5, -4726.5], [-3829.6, -4731.5], [-3832, -4739], [-3827, -4744.2], [-3823.8, -4740], [-3825.4, -4732], [-3822.3, -4725], [-3815.4, -4720], [-3815, -4714], [-3821, -4711.6]];
  banded(LOWBLOCK, 6, 0.8, { seed: 14 });
  for (const [a, z] of [[[-3817.6, -4712.6], [-3813.6, -4714.4]], [[-3824, -4744.8], [-3822.4, -4740.6]]] as [P, P][]) { const l = Math.hypot(z[0] - a[0], z[1] - a[1]); box((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, [(z[0] - a[0]) / l, (z[1] - a[1]) / l], l + 1, 2, B - 1, B + 6.6 * H, { bright: true, wall: Wall.CUBES, wc: 0xb9562e, rc: 0xc4673c, floor: H }); }
  for (const [x, y] of [[-3820, -4716.6], [-3826, -4723], [-3829, -4729], [-3827, -4737], [-3829, -4742]] as P[]) tree(x, y, 0.9, 1.6, "bush", B + 6 * H + 0.3); add({ k: "palm", x: -3823, y: -4719, b: B + 6 * H, h: 3.4, r: 1.8, seed: 4 }); add({ k: "palm", x: -3830.6, y: -4734.6, b: B + 6 * H, h: 3.4, r: 1.8, seed: 5 });

  // ---- round the pool ------------------------------------------------------------------------------------------
  const shade = (x: number, y: number, r: number, c: number, h = 2.5) => { const g = heightAt(x, y); turn(x, y, [[g, 0.07], [g + h - 0.3, 0.07]], 0xd9d2c4); turn(x, y, [[g + h - 0.35, r], [g + h + 0.35, 0.12]], c); }, bed = (x: number, y: number, d: P) => { const g = heightAt(x, y); box(x, y, d, 1.9, 0.7, g + 0.1, g + 0.4, { wc: 0xe9e4da, rc: 0xf8f8f5 }); };
  for (const [c, r] of DECKS.slice(0, 2)) for (let k = 0; k < 18; k++) { const a = k * 0.349 + 0.1, q: P = [c[0] + Math.cos(a) * (r - 1.6), c[1] + Math.sin(a) * (r - 1.6)]; if (kitClear(q)) { bed(q[0], q[1], [Math.cos(a), Math.sin(a)]); if (k % 2) shade(q[0] + Math.sin(a) * 1.1, q[1] - Math.cos(a) * 1.1, 1.3, 0xf6f3ea); } }
  function kitClear(q: P) { return !WATER.some(p => inside(offset(ccw(p), 1), ...q)) && Math.hypot(q[0] - BASIN[0], q[1] - BASIN[1]) > 8.6 && Math.hypot(q[0] - TOTS[0], q[1] - TOTS[1]) > 5; }
  for (const [x, y, h] of [[-3814, -4722, 7], [-3817, -4730, 8], [-3819, -4736, 7], [-3815, -4742, 8.4], [-3818, -4748, 7], [-3812, -4746, 7.6], [-3820, -4754, 8], [-3815, -4734, 6.4], [-3794, -4711, 7], [-3799, -4709, 8], [-3792, -4706.6, 6.4], [-3784, -4737, 7.4], [-3785, -4748, 7], [-3807.4, -4762.8, 5], [-3796, -4771, 6.6], [-3817, -4770, 6]]) if (clear(x, y, 0.5)) palm(x, y, h);
  for (let k = 0; k < 16; k++) { const x = -3772 - k * 1.35 + (hash(k, 873) - 0.5) * 2, y = -4722 - k * 3.6; tree(x, y, 1.3 + hash(k, 874) * 0.9, 2.4 + hash(k, 875) * 1.4, "leaf"); }
  for (let k = 0; k < 16; k++) { const x = -3822 + hash(k, 876) * 54, y = -4782 + hash(k, 877) * 84; if (kitClear([x, y]) && clear(x, y, 0.7)) person(x, y, k + 200); }

  // ---- the restaurants ------------------------------------------------------------------------------------------
  const v: P = [-0.385, -0.923], w: P = [0.923, -0.385];
  const table = (x: number, y: number, c: number) => { const g = heightAt(x, y); box(x, y, w, 1, 1, g + 0.6, g + 0.75, { wc: 0x8a6a4c, rc: 0xc6a075 }); for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) box(x + w[0] * a + v[0] * d, y + w[1] * a + v[1] * d, w, 0.5, 0.5, g, g + 0.75, { wc: c, rc: c }); };
  for (const [tone, list] of ROOFS) for (const [k, p] of list.entries()) {
    const q = ccw(p), g = Math.max(...q.map(c => heightAt(...c))), open = tone === 0xd0463a || tone === 0xe7a93e, top = g + (open ? 3.3 : 4 - (k % 3) * 0.3);
    if (!open) { prism(offset(q, -0.7), g - 1.5, top - 0.3, { wall: Wall.MALL, wc: 0x6b5f56, rc: tone, floor: 3.6, roof: Roof.PLAIN }); prism(q, top - 0.35, top, { wc: 0x4f4a46, rc: tone, roof: Roof.METAL }); continue; }
    // awnings on a frame: strips of cloth with the tables showing between them
    const sides = [[q[0], q[1], q[2], q[3]], [q[1], q[2], q[3], q[0]]].sort((a, b) => Math.hypot(b[0][0] - b[3][0], b[0][1] - b[3][1]) - Math.hypot(a[0][0] - a[3][0], a[0][1] - a[3][1]))[0], strips = Math.max(3, Math.round(Math.hypot(sides[0][0] - sides[3][0], sides[0][1] - sides[3][1]) / 1.9));
    for (let j = 0; j < strips; j++) { const [t0, t1] = [j / strips, (j + (tone === 0xd0463a ? 0.72 : 0.94)) / strips]; prism(ccw([lerp(sides[0], sides[3], t0), lerp(sides[1], sides[2], t0), lerp(sides[1], sides[2], t1), lerp(sides[0], sides[3], t1)]), top - 0.12, top, { wc: tone, rc: j & 1 ? tone : tone === 0xd0463a ? 0xdd5a49 : 0xf0bb55, roof: Roof.PLAIN, airy: true }); }
    for (const c of q) rod(c, g - 0.4, c, top, 0.1, 0x3a3f44); for (let i = 0; i < 4; i++) rod(q[i], top - 0.1, q[(i + 1) % 4], top - 0.1, 0.09, 0x3a3f44);
    for (let j = 0; j < 4; j++) { const c = lerp(lerp(q[0], q[1], 0.28 + (j & 1) * 0.44), lerp(q[3], q[2], 0.28 + (j & 1) * 0.44), 0.25 + (j >> 1) * 0.5); table(c[0], c[1], j & 1 ? 0x3a3f44 : 0xd9b48c); }
  }
  const tent = (x: number, y: number, s: number, c: number, h: number) => { const g = heightAt(x, y), o = s / 2, q = [[-o, -o], [o, -o], [o, o], [-o, o]].map(([a, d]): P => [x + w[0] * a - v[0] * d, y + w[1] * a - v[1] * d]); prism(ccw(q), g + h, g + h + 0.15, { wc: c, rc: c, roof: Roof.HIP, slope: 0.34 }); rod([x, y], g, [x, y], g + h, 0.08, 0x8a7a66); };
  for (const [x, y] of SHADES) tent(x, y, 4.9, 0xf6f4ee, 2.9); for (const [x, y] of TAUPE) tent(x, y, 3.9, 0xb0a090, 2.8); for (const [k, [x, y]] of BLUSH.entries()) tent(x, y, 3.3, k % 3 ? 0xe9d3c4 : 0xe3bfb2, 2.8);
  // hedges, planting and tables in front of them, and their totems
  const front: P[] = [[-3722.6, -4722], [-3727.6, -4731], [-3734, -4748], [-3739, -4764], [-3745.6, -4781], [-3750.5, -4793]];
  walk(front, 1.5, 0, (x, y, dx, dy, s) => { if (s % 24 > 3) { const g = heightAt(x, y); box(x, y, [dx, dy], 1.7, 1, g, g + 1.1, { wc: 0x3f7a30, rc: 0x5b9f3a }); } });
  for (let k = 0; k < 18; k++) { const q = lerp([-3726, -4737], [-3748, -4790], k / 17), x = q[0] - 3.4 - hash(k, 878) * 4, y = q[1] + 1.2; if (!clear(x, y, 1)) continue; if (k % 3 === 0) palm(x, y, 6 + hash(k, 879) * 3); else if (k % 3 === 1) tree(x, y, 1.6 + hash(k, 880), 3.8, "leaf"); else table(x, y, [0xd23b36, 0x3a3f44, 0xf0ece2][k % 9 % 3]); }
  for (const [x, y, c, l, h] of [[-3741.6, -4771, 0x26292d, 0xf6f6f2, 9], [-3735.6, -4753.4, 0xc8322c, 0xf6f6f2, 7.6], [-3729, -4738.4, 0xf4f4f0, 0x26292d, 7], [-3723.4, -4722.4, 0x4a7fb0, 0xf6f6f2, 6.4]]) { const g = heightAt(x, y), d: P = [0.55, -0.835]; for (const e of [-0.8, 0.8]) rod([x + d[0] * e, y + d[1] * e], g, [x + d[0] * e, y + d[1] * e], g + h - 2.8, 0.12, 0x3a3f44); box(x, y, d, 2.8, 0.5, g + h - 2.9, g + h, { wc: c, rc: c }); for (let k = 0; k < 4; k++) box(x + d[0] * ((k & 1) * 1.1 - 0.55) - 0.25, y + d[1] * ((k & 1) * 1.1 - 0.55) - 0.3, d, 0.7, 0.1, g + h - 2.3 + (k >> 1) * 1.2, g + h - 1.6 + (k >> 1) * 1.2, { wc: l, rc: l, airy: true }); }
  for (let k = 0; k < 30; k++) { const q = lerp([-3712, -4712], [-3752, -4812], hash(k, 881)), x = q[0] + (hash(k, 882) - 0.5) * 3, y = q[1]; if (clear(x, y, 0.6)) person(x, y, k + 240); }
  // the lawns towards the road and the trees along the lane
  for (const [x, y, r] of [[-3734, -4697, 1.9], [-3726, -4706, 2.1], [-3738, -4708, 2.4], [-3731, -4712, 2.2], [-3742, -4686, 1.8], [-3712, -4702, 1.8], [-3719, -4710, 2], [-3761, -4812, 2.2], [-3768, -4808, 2], [-3757, -4822, 2], [-3766, -4822, 2.2], [-3753, -4806, 1.8]]) if (clear(x, y, 0.6)) tree(x, y, r, r + 2, "leaf");
  for (let k = 0; k < 24; k++) { const x = -3862 + k * 3.7, y = -4802 - k * 1.55 + (hash(k, 883) - 0.5) * 4; if (clear(x, y, 0.7)) tree(x, y, 2.6 + hash(k, 884) * 1.3, 6.5 + hash(k, 885) * 3, "pine"); }
  for (let k = 0; k < 30; k++) tree(-3806 + k * 2.2, -4650.4 - k * 0.97, 1 + hash(k, 886) * 0.3, 1.6, "bush");
  for (const [c] of ISLETS) palm(c[0], c[1], 8);
  hold([[-3868.6, -4800.6], [-3774, -4845.4]], 1, 0xd9ccb4);

  // ---- the open lot behind: rows of parked cars on bare earth, trees round it, a few huts --------------------------------
  const back: P = [-0.394, -0.919], side: P = [-0.919, 0.394];
  for (const off of [6.6, 12.4, 24, 34]) for (let k = 0; k < 24; k++) { const x = -3817 + back[0] * k * 5.4 + side[0] * off, y = -4652 + back[1] * k * 5.4 + side[1] * off; if (inside(LOT, x, y) && hash(k, off, 887) < (off < 13 ? 0.72 : 0.4)) car(x, y, off < 13 && k % 5 ? back : side, k + Math.round(off) * 9); }
  for (const [x, y, r] of [[-3886.6, -4614, 3.6], [-3904, -4650, 3.8], [-3908, -4636, 2.6], [-3911, -4624, 2.2], [-3920, -4664, 3], [-3926, -4678, 3], [-3844, -4636, 2.6], [-3890, -4704, 3.4], [-3897, -4698, 2.8], [-3886, -4716, 3], [-3880, -4722, 2.8], [-3878, -4752, 3.4], [-3872, -4768, 3]]) if (clear(x, y, 0.8)) tree(x, y, r, r + 3, "leaf");
  for (const [x, y] of [[-3922.6, -4674], [-3868, -4680], [-3900, -4692.6]] as P[]) { const g = heightAt(x, y); box(x, y, w, 4.4, 2.6, g - 0.4, g + 2.5, { wc: 0xe9e4da, rc: 0xf0ece2 }); }
}
