// The western shore: the beach, and the big buildings on the cliff behind it (local metres).
import { SPAN_X, SPAN_Y, GX, GY, type P } from "./geo.ts";
import { beachparkSand } from "./beachpark.ts";
import { bogacayBar } from "./bogacay.ts";
import { builder, type Kit, reach } from "./build.ts";
import { area, centroid, disc, hash, offset, thick, walk } from "./grid.ts";
import type { Shore } from "./kordon.ts";
import { olbiaBeach } from "./olbia.ts";
import { pick } from "./props.ts";
import { beachy, C, jetty, Roof, Tex, Wall, wild } from "./shapes.ts";

const RED = 0xb5242c, SEATS = 0xd02f35;

/** The convex outline round the points, counter-clockwise. */
function hullOf(p: P[]): P[] {
  const s = p.toSorted((a, b) => a[0] - b[0] || a[1] - b[1]), half = (l: P[]) => {
    const o: P[] = [];
    for (const q of l) { while (o.length > 1 && (o.at(-1)![0] - o.at(-2)![0]) * (q[1] - o.at(-2)![1]) <= (o.at(-1)![1] - o.at(-2)![1]) * (q[0] - o.at(-2)![0])) o.pop(); o.push(q); }
    return o.slice(0, -1);
  };
  return [...half(s), ...half(s.toReversed())];
}
/** Builds them and returns the ids of the OpenStreetMap ways they replace. */
export function westLandmarks({ add, box, heightAt, outline, paint }: Kit & { outline(id: number): P[] }): number[] {
  const { prism, turn, foot, foundations, crane } = builder({ add, box, heightAt, paint });

  // Antalya Stadyumu (Corendon Airlines Park): a white drum with red dashes, open trusses, and a pale roof with a
  // narrow oval opening; solar panels cover its two long sides
  {
    const rim = outline(636790453), [x, y] = centroid(outline(614410242)), { low, mid: b } = foot(rim), N = 120, u: P = [-0.5, 0.866], v: P = [0.866, 0.5];
    paint(offset(rim, 11), C.PAVE); paint([[-14, -90], [14, -90], [14, -178], [-14, -178]].map(([w, l]): P => [x + u[0] * l + v[0] * w, y + u[1] * l + v[1] * w]), C.PAVE); paint(rim, C.PITCH);
    // radius at an angle from the long axis: the opening in the roof, the first row of seats, the outer wall
    const radii = (a: number) => {
      const l = Math.cos(a), w = Math.sin(a);
      return { hole: 1 / Math.hypot(l / 56, w / 40), seats: 1 / (Math.abs(l / 58) ** 4 + Math.abs(w / 40) ** 4) ** 0.25, out: reach(rim, x, y, u[0] * l + v[0] * w, u[1] * l + v[1] * w) };
    };
    const at = (k: number, from: "hole" | "seats", m: number, o: number): P => { const a = -(k / N) * 2 * Math.PI, r = radii(a), q = r[from] + (r.out - r[from]) * m + o, l = Math.cos(a) * q, w = Math.sin(a) * q; return [x + u[0] * l + v[0] * w, y + u[1] * l + v[1] * w]; };
    const part = (k: number, from: "hole" | "seats", m0: number, o0: number, m1: number, o1: number): P[] => { const p = [at(k, from, m0, o0), at(k, from, m1, o1), at(k + 1, from, m1, o1), at(k + 1, from, m0, o0)]; return area(p) < 0 ? p.reverse() : p; };
    const spot = (l: number, w: number): P => [x + u[0] * l + v[0] * w, y + u[1] * l + v[1] * w];
    const mark = (pts: P[]) => { for (const q of thick(pts.map(([l, w]) => spot(l, w)), 0.4, false)) paint(q, C.LINE); };
    const rect = (l0: number, w0: number, l1: number, w1: number) => mark([[l0, w0], [l1, w0], [l1, w1], [l0, w1], [l0, w0]]);
    rect(-52, -33, 52, 33); mark([[0, -33], [0, 33]]); mark([...disc(0, 0, 9.1, 24), [9.1, 0]]);
    for (const e of [-1, 1]) { rect(e * 52, -20, e * 36, 20); rect(e * 52, -9, e * 46.5, 9); const g = spot(e * 53, 0); box(g[0], g[1], v, 7.3, 1.6, b, b + 2.4, { wc: 0xe9eef0, rc: 0xf6f8f8 }); }
    for (let k = 0; k < N; k++) {
      const seg = { seed: k, wall: Wall.PLAIN, roof: Roof.PLAIN }, end = Math.abs(Math.cos((k + 0.5) / N * 2 * Math.PI)) > 0.93, gap = end || Math.floor((k % 30) / 1.5) % 7 === 3;
      for (let r = 0; r < 14; r++) prism(part(k, "seats", r / 17.5, 0, (r + 1) / 17.5, 0), low - 1, b + 1.2 + r * 1.3 + (r > 6 ? 1.6 : 0), { ...seg, wc: 0xb9b6b0, rc: r === 6 || k % 10 === 0 ? 0xc9c6c0 : hash(k, r, 3) < 0.3 ? 0xf1eeea : SEATS });
      prism(part(k, "seats", 1, -6, 1, -1.5), low - 1, b + 16, { ...seg, wall: Wall.STADIUM, rc: 0xd9d6d0 });
      if (k % 2 === 0) { const [cx, cy] = at(k, "seats", 1, -1.8); turn(cx, cy, [[b + 15, 0.3], [b + 25, 0.3]], 0xdfe3e4); }
      prism(part(k, "hole", 0, 0, 0.16, 0), b + 24.6, b + 25.2, { ...seg, rc: k % 3 ? 0xa3a9aa : 0x8f9698, wc: 0xc9cdcd });
      prism(part(k, "hole", 0.16, 0, 0.3, 0), b + 25, b + 25.8, { ...seg, rc: 0xe9e6df, wc: 0xf4f4f0 });
      for (const [m0, m1] of [[0.3, 0.58], [0.58, 0.86]]) prism(part(k, "hole", m0, 0, m1, 0), b + 25.2, b + 26, { ...seg, roof: gap ? Roof.PLAIN : Roof.PANEL, rc: gap ? 0xe9e6df : 0x475059, wc: 0xe9e6df });
      prism(part(k, "hole", 0.86, 0, 1, -1.4), b + 25, b + 25.8, { ...seg, rc: 0xeceae4, wc: 0xf4f4f0 });
      prism(part(k, "hole", 1, -1.4, 1, 1), b + 24, b + 26, { ...seg, wc: RED, rc: 0xc9484a });
    }
    for (const [l, w] of [[-32, -36], [0, -36], [32, -36], [-32, 36], [0, 36], [32, 36]]) { const [px, py] = spot(l, w); add({ k: "lamp", x: px, y: py, b: heightAt(px, py), h: 7, warm: false }); }
    // the pleated canopy north of it
    const fan = outline(1448417237), g = foot(fan);
    prism(offset(fan, -4), g.mid + 9, g.mid + 10, { roof: Roof.FAN, wc: 0xd9cdb8, rc: 0xe3d8c4 });
    for (let k = 0; k < fan.length; k += 2) turn(fan[k][0], fan[k][1], [[g.low, 0.35], [g.mid + 9, 0.35]], 0xe9e6e0);
  }
  // Antalya Spor Salonu: a wide white roof floating over a dark band of glass and raked white stands
  {
    const p = outline(425188383), { low, mid: b } = foot(p);
    prism(offset(p, -13), low - 1, b + 9, { wc: 0xefece6, rc: 0xd9d6d0 }); prism(offset(p, -9), b + 4, b + 6, { wc: 0xe3dfd7, rc: 0xf4f1ea }); prism(offset(p, -11), b + 9, b + 15, { wall: Wall.GLASS, wc: 0x6f7d86 });
    prism(p, b + 15, b + 17.4, { roof: Roof.METAL, wc: 0xf6f4ee, rc: 0xf0ede6 });
  }

  // the archaeological museum: pulled down in September 2025, the new one is still foundations and cranes
  {
    const p = outline(435948613), site = offset(hullOf(p), 5), [x, y] = centroid(p), u: P = [0.857, 0.515];
    paint(site, C.SOIL);
    foundations(site, x, y, u); crane(x - 38, y + 6, 0.5); crane(x + 34, y - 18, 2.4);
    const [hx, hy] = [x - 20, y - 50];
    for (let k = 0; k < 4; k++) box(hx + u[0] * k * 7, hy + u[1] * k * 7, u, 6, 2.5, heightAt(hx, hy) - 0.5, heightAt(hx, hy) + (k % 2 ? 5.2 : 2.7), { wc: k % 2 ? 0x2f6fae : 0xf0f0ea, rc: 0xe3e6e6 });
  }

  return [614410242, 636790453, 8838842, 425188379, 435948613, 425188383, 1448417237];
}

/** Everything on and off Konyaaltı's pebbles: rows of sunshades by club, bathers, buoys, lifeguards. */
export function seaside({ add, box, heightAt, coast, classAt, coastAt, paint, person, palm, shore, clear, resort }: Kit & {
  coast: P[]; shore: Shore; resort(x: number, y: number): boolean; clear(x: number, y: number, r: number): boolean; classAt(x: number, y: number): number; coastAt(x: number, y: number): number; person(x: number, y: number, k: number): void; palm(x: number, y: number, seed: number): void;
}) {
  const inGrid = (x: number, y: number) => x > GX + 4 && y > GY + 4 && x < GX + SPAN_X - 4 && y < GY + SPAN_Y - 4;
  const shade = (x: number, y: number, c: number, s: number) => {
    const b = heightAt(x, y);
    add({ k: "lathe", x, y, prof: [[b, 0.1], [b + 2, 0.1]], tex: Tex.PLAIN, c: 0xe9e2d4, seed: s });
    add({ k: "lathe", x, y, prof: [[b + 2, 1.3], [b + 2.2, 1.25], [b + 2.7, 0.1]], tex: Tex.PLAIN, c, seed: s });
  };
  const CLUB = 64;
  const clubs = [[0xf6efe0, 0xfaf6ec], [0x2f6fae, 0xf4f4f0], [0xd9482f, 0xf6efe0], [0xe9c79a, 0xe0b880], [0x2f8f9a, 0xf4f4f0], [0xf0b23c, 0xfaf6ec], [0xf4f4f0, 0x9fc4d8]];
  walk(coast, 3.5, 0, (x, y, dx, dy, at) => {
    if (beachy(x, y) < 1 || !inGrid(x, y) || jetty(x, y)) return;
    const hotels = x > 13150 && x < 18330, ground = x > 0 || y < -9700 ? C.SAND : C.SHINGLE;   // in front of the hotels one club follows another
    const n: P = [-dy, dx], s = Math.round(at / 3.5), club = Math.floor(at / CLUB), off = at % CLUB, theme = wild(x) ? 1 : hash(club, 220) * (hotels ? 0.5 : x > 0 ? 0.9 : 1), [one, two] = clubs[Math.floor(hash(club, 221) * clubs.length)];
    const to = (o: number): P => [x + n[0] * o, y + n[1] * o], own = resort(...to(24)), known = own || shore.zone(...to(12)) > 1 || olbiaBeach(...to(12)) || beachparkSand(...to(12)) || bogacayBar(...to(18));   // clubs, towers and palms are placed by hand there
    // a boarded walk down to the water between two clubs
    if (off < 3.5 && theme < 0.55 && !known) { for (const q of thick([to(9), to(78)], 2, false)) paint(q, C.WOOD, o => o === ground); return; }
    for (let o = 14; o < 70; o += 5.4) {
      const [px, py] = to(o), k = s * 31 + Math.round(o * 7), b = heightAt(px, py), v = hash(k, 222);
      if (classAt(px, py) !== ground || classAt(...to(o + 3)) !== ground || (known && !clear(px, py, 1.6)) || (own && o > 16)) continue;
      if (!known && theme < 0.55 && o > 18 && o < (hotels ? 60 : 46) && off > (hotels ? 5 : 12) && off < (hotels ? 60 : 12 + 18 + theme * 50)) {   // a club: straight rows, two loungers to a shade
        if (hotels && theme > 0.34) {   // white awnings on posts
          box(px, py, [dx, dy], 3.1, 2.9, b + 2.1, b + 2.4, { wc: 0xe9e4da, rc: 0xf8f6f0 });
          for (const e of [-1.4, 1.4]) box(px + dx * e, py + dy * e, [dx, dy], 0.2, 0.2, b, b + 2.1, { wc: 0xe9e4da, rc: 0xe9e4da });
        } else shade(px, py, (Math.floor(o / 5.4) & 1) ? one : two, k);
        for (const e of [-1, 1]) box(px + dx * e * 0.95 - n[0] * 0.5, py + dy * e * 0.95 - n[1] * 0.5, n, 1.95, 0.68, b, b + 0.42, { wc: 0xe3ddd0, rc: v < 0.25 ? pick([0xd9482f, 0x2f7f8f, 0xf0c33c, 0xe58fa8], v * 4) : theme < 0.36 ? 0xf6f4ee : 0x8fc0dc });
      } else if (v < (wild(x) ? 0.002 : o < 40 ? 0.17 : 0.06)) {   // the free beach: towels and shades wherever
        const qx = px + (hash(k, 223) - 0.5) * 3.4, qy = py + (hash(k, 224) - 0.5) * 4;
        box(qx, qy, [Math.cos(v * 60), Math.sin(v * 60)], 1.9, 0.9, b, b + 0.12, { wc: 0xe3ddd0, rc: pick([0xd9482f, 0x2f7fb0, 0xf0c33c, 0x4f9a6a, 0xe58fa8, 0xf4f2ea, 0x8a4fa8], hash(k, 225)) });
        if (v < 0.08) shade(qx + 1.3, qy + 0.6, pick([0xd9482f, 0x2f7fb0, 0xf0c33c, 0xf4f2ea, 0x4f9a6a], hash(k, 226)), k); else if (v < 0.13) person(qx + 1.4, qy, k);
      }
    }
    if (s % 60 === 0 && !known) {   // a lifeguard's tower
      const [px, py] = to(10), b = heightAt(px, py);
      for (const e of [-0.8, 0.8]) for (const f of [-0.8, 0.8]) box(px + e, py + f, [1, 0], 0.25, 0.25, b, b + 2.6, { wc: 0xf4f4f0, rc: 0xf4f4f0 });
      box(px, py, n, 2.4, 2.4, b + 2.5, b + 4.5, { wc: 0xd3202a, rc: 0xf0c33c, roof: Roof.HIP, slope: 0.4 });
    }
    if (wild(x)) return;
    // bathers, a few on something that floats, and the line of buoys that keeps boats out
    for (let k = 0; k < 3; k++) {
      const h = s * 7 + k, o = -(3 + hash(h, 227) ** 1.6 * 40), [px, py] = to(o);
      if (hash(h, 228) > 0.24 || classAt(px, py) !== C.SEA) continue;
      if (hash(h, 229) < 0.2) add({ k: "lathe", x: px, y: py, prof: [[0, 0.75], [0.25, 0.75], [0.3, 0.4]], tex: Tex.PLAIN, c: pick([0xf0c33c, 0xe58fa8, 0xd9482f, 0xf4f4f0], hash(h, 230)), seed: h });
      add({ k: "lathe", x: px, y: py, prof: [[0, 0.32], [0.3, 0.26], [0.55, 0.2]], tex: Tex.PLAIN, c: hash(h, 231) < 0.7 ? 0x6a4632 : 0xd9a07a, seed: h });
    }
    if (s % 3 === 0) { const [px, py] = to(-62); if (inGrid(px, py)) add({ k: "lathe", x: px, y: py, prof: [[0, 0.5], [0.5, 0.42]], tex: Tex.PLAIN, c: s % 2 ? 0xf08a1c : 0xf4f4f0, seed: s }); }
    // palms along the promenade behind the pebbles
    if (s % 4 === 0 && !known) for (let o = 60; o < 150; o += 1) { const [px, py] = to(o), c = classAt(px, py); if (c === C.PATH || c === C.PAVE) { palm(px + n[0] * 2.4, py + n[1] * 2.4, s); break; } }
  });
  // pedal boats drawn up in groups
  walk(coast, 310, 140, (x, y, dx, dy, at) => {
    if (beachy(x, y) < 1 || !inGrid(x, y) || wild(x) || (x > 21200 && resort(x - dy * 9, y + dx * 9))) return;   // Belek's hotels bring their own
    for (let k = 0; k < 6; k++) { const px = x + dx * k * 2.6 - dy * 6, py = y + dy * k * 2.6 + dx * 6, b = heightAt(px, py), c = [0xf0c33c, 0x2f8fc0, 0xd23b2e][(k + Math.round(at)) % 3]; if (coastAt(px, py) > 2) { box(px, py, [-dy, dx], 3, 1.6, b, b + 0.6, { wc: c, rc: c }); box(px - dy * 0.3, py + dx * 0.3, [dx, dy], 1.3, 0.8, b + 0.6, b + 1.1, { wc: 0xf4f4f0, rc: 0xf4f4f0 }); } }
  });
}
