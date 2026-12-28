// The city's own big buildings: what is known about them from photographs and the street, by OpenStreetMap way.
import type { P } from "./geo.ts";
import { builder, type Kit } from "./build.ts";
import { centroid, disc, inside, offset, thick } from "./grid.ts";
import { C, Roof, Wall, type Known, type Prism } from "./shapes.ts";

/** Storeys and looks for buildings whose shape is just their outline. */
export const KNOWN: Record<number, Known> = {
  // the pavilions on both sides of Kültür Parkı's promenade, brown-tiled
  ...Object.fromEntries([431525963, 431526020, 431526022, 431526032, 431526033, 431526035].map((id): [number, Known] => [id, { floors: 1, wall: Wall.FLATS, wc: 0xd9c4a8, rc: 0x8f6a5a, roof: Roof.HIP, slope: 0.4, floor: 4 }])),
  435948615: { floors: 4, wall: Wall.FLATS, wc: 0xe3cdb0, rc: 0xb8704e, roof: Roof.HIP, slope: 0.3 },     // Falez Uygulama Oteli
  435948610: { floors: 3, wall: Wall.FLATS, wc: 0xe3cdb0, rc: 0xb8704e, roof: Roof.HIP, slope: 0.22 },
  431536148: { floors: 8, wall: Wall.RIBBON, wc: 0xeef0ee, rc: 0xd9d6d0, roof: Roof.FLAT },           // Eğitim ve Araştırma Hastanesi, the new block
  1023699957: { floors: 7, wall: Wall.RIBBON, wc: 0xe3d6c0, rc: 0xcdbfb0, roof: Roof.FLAT },          // and the old one
  425188378: { floors: 5, wall: Wall.RIBBON, wc: 0xe6d6b8, rc: 0xc4604a, roof: Roof.HIP, slope: 0.16 },   // Adalet Sarayı: stone, red roofs
  965344965: { floors: 7, wall: Wall.RIBBON, wc: 0xd9cdb8, rc: 0xcdbfb0, roof: Roof.FLAT },           // Bölge Adliye Mahkemesi
  431538511: { floors: 7, wall: Wall.CUBES, wc: 0xece8e0, rc: 0xcfc8be, roof: Roof.FLAT },            // Vergi Dairesi
  220938566: { floors: 2, wall: Wall.MALL, wc: 0xe9e6e0, rc: 0xcfcac2, roof: Roof.FLAT, floor: 4 },   // Selekler Çarşısı
  220938565: { floors: 4, wall: Wall.DECKS, wc: 0xf6f6f2, rc: 0xb9b6b0, roof: Roof.FLAT, floor: 3.2 },  // the multi-storey car park beside it
  1090877688: { floors: 3, wall: Wall.GLASS, wc: 0xf4f4f0, rc: 0xf0eeea, roof: Roof.METAL },          // Doğu Garajı's market hall
  1457198587: { floors: 2, wall: Wall.PLAIN, wc: 0xe9e4da, rc: 0xe3e3de, roof: Roof.METAL },          // ATİK sports centre
  858974296: { floors: 3, wall: Wall.PLAIN, wc: 0xf4f4f0, rc: 0xf6f4ee, roof: Roof.PLAIN },           // the old stadium's stand, now a canopy
  431455136: { floors: 5, wall: Wall.RIBBON, wc: 0xe9e2d4, rc: 0xcdbfb0, roof: Roof.FLAT },           // Valilik
  1063659227: { floors: 2, wall: Wall.STONE, wc: 0xe0cda8, rc: 0xc4603f, roof: Roof.HIP, slope: 0.4, floor: 3.4 },   // Mevlevihane
  1432739813: { floors: 1, wall: Wall.STONE, wc: 0xe0cda8, rc: 0xc9b797, roof: Roof.FLAT, floor: 4 },      // and its bath
  431455135: { floors: 3, wall: Wall.OLD, wc: 0xeadcc4, rc: 0xc9664a, roof: Roof.HIP, slope: 0.36 },  // the old town hall, now a museum of the city
  431455137: { floors: 2, wall: Wall.OLD, wc: 0xf0e6d4, rc: 0xc4603f, roof: Roof.HIP, slope: 0.36, floor: 3.6 },   // Şehir Tiyatrosu
  1433316326: { floors: 3, wall: Wall.FLATS, wc: 0xbdb8b0, rc: 0xa8a49c, roof: Roof.FLAT },           // a building site
};

/** Builds the ones with a shape of their own and returns the ways they replace. */
export function centreLandmarks({ add, box, heightAt, outline, paint }: Kit & { outline(id: number): P[] }): number[] {
  const { prism, turn, foot } = builder({ add, box, heightAt, paint });
  /** The rectangle round p, along its longest side. */
  const frame = (p: P[]) => {
    let best = 0, u: P = [1, 0];
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } });
    const n: P = [-u[1], u[0]], a = p.map(q => q[0] * u[0] + q[1] * u[1]), c = p.map(q => q[0] * n[0] + q[1] * n[1]);
    const l0 = Math.min(...a), l1 = Math.max(...a), w0 = Math.min(...c), w1 = Math.max(...c), at = (l: number, w: number): P => [u[0] * l + n[0] * w, u[1] * l + n[1] * w];
    return { u, n, long: l1 - l0, wide: w1 - w0, at: (l: number, w: number) => at((l0 + l1) / 2 + l, (w0 + w1) / 2 + w) };
  };
  const quad = (f: ReturnType<typeof frame>, a: number, b: number, c: number, d: number): P[] => [f.at(a, c), f.at(b, c), f.at(b, d), f.at(a, d)];

  // Atatürk Spor Salonu: a barrel roof carried by white concrete arches
  {
    const p = outline(299684057), { low, mid: b } = foot(p), f = frame(p);
    prism(p, low - 1, b + 6, { wall: Wall.CUBES, wc: 0xf4f4f0, rc: 0x8f979c, roof: Roof.VAULT, slope: 0.42, floor: 4 });
    for (let k = -f.long / 2; k <= f.long / 2; k += f.long / 9) for (let i = 0; i < 14; i++) {
      const h = (w: number) => b + 6.3 + 0.42 * (f.wide / 2) * Math.sqrt(Math.max(0, 1 - (w / (f.wide / 2)) ** 2)), w = ((i + 0.5) / 14 - 0.5) * f.wide, [x, y] = f.at(k, w);
      box(x, y, f.n, f.wide / 14 + 0.3, 0.9, h(w) - 0.6, h(w) + 0.5, { wc: 0xffffff, rc: 0xffffff });
    }
  }
  // Çarşamba Pazarı: a two-storey market under three steel vaults
  {
    const p = outline(354693406), { low, mid: b } = foot(p), f = frame(p), w = f.wide / 3;
    prism(p, low - 1, b + 7, { wall: Wall.BRICK, wc: 0x2f5f9e, rc: 0xb9b6b0 });
    for (let k = 0; k < 3; k++) { const c = -f.wide / 2 + w * k; prism(quad(f, -f.long / 2 + 1, f.long / 2 - 1, c + 0.6, c + w - 0.6), b + 9.5, b + 10.5, { wc: 0x6f7d86, rc: 0xdfe0dc, roof: Roof.VAULT, slope: 0.34 }); }
    for (let l = -f.long / 2 + 2; l < f.long / 2; l += 9) for (let k = 0; k <= 3; k++) { const [x, y] = f.at(l, Math.max(-f.wide / 2 + 1, Math.min(f.wide / 2 - 1, -f.wide / 2 + w * k))); turn(x, y, [[b + 7, 0.3], [b + 10, 0.3]], 0x5b6167); }
  }
  // Varlık market: rows of pale fabric tents
  {
    const p = outline(431519182), { mid: b } = foot(p), f = frame(p), n = Math.round(f.long / 10), m = Math.round(f.wide / 10), l = f.long / n, w = f.wide / m;
    paint(p, C.CONCRETE);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const [x, y] = f.at((i + 0.5) * l - f.long / 2, (j + 0.5) * w - f.wide / 2);
      if (!inside(offset(p, 1), x, y)) continue;
      box(x, y, f.u, l - 0.3, w - 0.3, b + 4, b + 4.5, { wc: 0xcdbfa6, rc: (i + j) & 1 ? 0xe6dac2 : 0xdccfb6, roof: Roof.HIP, slope: 0.34 }); turn(x, y, [[b, 0.25], [b + 4.4, 0.25]], 0x8d979c);
    }
  }
  // Ramada Plaza: two white slabs with a tall slot of green glass between them, bridged at the top
  {
    const p = outline(304547612), { low, mid: b } = foot(p), f = frame(p), s = f.long * 0.3;
    prism(p, low - 1, b + 8, { wall: Wall.MALL, wc: 0xf4f1ea });
    const block = (a0: number, a1: number, t: number, o: Partial<Prism>) => prism(quad(f, a0, a1, -Math.min(11, f.wide * 0.36), Math.min(11, f.wide * 0.36)), b + 7, t, o);
    block(-f.long * 0.42, -f.long * 0.42 + s, b + 50, { wall: Wall.CUBES, wc: 0xfaf9f6 }); block(f.long * 0.42 - s, f.long * 0.42, b + 50, { wall: Wall.CUBES, wc: 0xfaf9f6 });
    block(-f.long * 0.42 + s, f.long * 0.42 - s, b + 40, { wall: Wall.GLASS, wc: 0x6fa08f }); block(-f.long * 0.42 + s - 0.5, f.long * 0.42 - s + 0.5, b + 54, { wall: Wall.PLAIN, wc: 0xfaf9f6 });
  }
  // Selekler: the white and blue tower over the low arcade
  {
    const p = outline(220938566), [x, y] = centroid(p), { mid: b } = foot(p), f = frame(p);
    box(x, y, f.u, 24, 17, b + 6, b + 44, { wall: Wall.BALCONY, wc: 0x5f9ec4, rc: 0xe9e6e0, roof: Roof.FLAT, floor: 3.1, seed: 3 });
    box(x, y, f.u, 8, 7, b + 44, b + 48, { wc: 0xf4f4f0, rc: 0xd9d6d0 });
  }
  // Doğu Garajı Kültür ve Ticaret Merkezi: white decks shifted over one another above a red and glass base
  {
    const p = outline(1090877687), { low, mid: b } = foot(p);
    prism(offset(p, -3), low - 1, b + 6, { wall: Wall.BRICK, wc: 0xb5242c });
    for (const [k, o] of [0, -4, -1, -6].entries()) { prism(offset(p, o), b + 6 + k * 4.4, b + 9.4 + k * 4.4, { wall: Wall.PLAIN, wc: 0xf6f5f1, rc: 0xe9e8e4 }); prism(offset(p, o - 3), b + 9.4 + k * 4.4, b + 10.5 + k * 4.4, { wall: Wall.GLASS, wc: 0x7f8c94, rc: 0xe9e8e4 }); }
  }
  // the pool that fills one side of the old stadium's oval, a path round it
  { const pool = outline(858974304); paint(offset(pool, 1.4), C.RIM); paint(pool, C.WATER); for (const q of thick([...disc(598, -383, 34, 40), [632, -383]], 3)) paint(q, C.PATH, o => o === C.GRASS); paint(disc(598, -383, 8, 24), C.PATH); }

  return [299684057, 354693406, 431519182, 304547612, 1090877687, 858974304];
}
