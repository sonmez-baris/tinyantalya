// Tennis courts, to the size the rules give, with their nets.
import { dot, type Kit, long } from "./build.ts";
import type { P } from "./geo.ts";
import { area, inside, thick } from "./grid.ts";
import { C } from "./shapes.ts";

/** Colours seen on satellite images, round the court and inside its lines. The rest are drawn as clay. */
const SEEN: Record<number, [number, number]> = {
  431245372: [C.HARD, C.ACRYLIC], 431245378: [C.HARD, C.ACRYLIC], 1090876255: [C.HARD, C.CLAY], 425183398: [C.HARD, C.CLAY], 425183465: [C.HARD, C.CLAY],   // the beach park and the Rixos
  425183338: [C.PARKING, C.ACRYLIC], 425183506: [C.PARKING, C.ACRYLIC], 425183515: [C.PARKING, C.ACRYLIC],                                           // the tennis club's hard courts
  425183353: [C.PARKING, C.ACRYLIC], 425183383: [C.PARKING, C.ACRYLIC], 425183521: [C.PARKING, C.ACRYLIC],                                           // beside the stadium
  425183342: [C.PARKING, C.PARKING], 425183386: [C.PARKING, C.PARKING], 425183370: [C.PARKING, C.PARKING], 425183418: [C.PARKING, C.PARKING],         // the Falez hotel's
  ...Object.fromEntries([425183348, 425183372, 425183394, 425183397, 425183401, 425183426, 425183463, 425183467, 425183402, 425183459].map((id): [number, [number, number]] => [id, [C.HARD, C.ACRYLIC]])),   // the university's
  425183369: [C.PARKING, C.ACRYLIC], 425183390: [C.PARKING, C.ACRYLIC], 425183399: [C.PARKING, C.ACRYLIC],                                           // Kepez's sports ground
  425183516: [C.PARKING, C.ACRYLIC], 425183347: [C.PARKING, C.ACRYLIC],                                                                      // Eski Lara Yolu's, mapped as other pitches
  464764748: [C.CLAY, C.HARD], 464764749: [C.CLAY, C.HARD], 464764750: [C.CLAY, C.HARD],
};
/** Mapped, but trees stand there now. */
const GONE = 1448412795;
const LENGTH = 23.77 / 2, WIDTH = 10.97 / 2, SINGLES = 8.23 / 2, SERVICE = 6.4;

/** A court's middle, the unit vector along it, and its size against a full one. */
export interface Court { x: number; y: number; u: P; size: number }

/** The courts on one fenced ground, which may hold one or many. */
function courtsOn(p: P[]): Court[] {
  const u = long(p), n: P = [-u[1], u[0]], span = (d: P) => { const s = p.map(q => dot(q, d)), a = Math.min(...s), b = Math.max(...s); return { mid: (a + b) / 2, size: b - a }; };
  const a = span(u), b = span(n), at = (i: number, j: number): P => [u[0] * (a.mid + i) + n[0] * (b.mid + j), u[1] * (a.mid + i) + n[1] * (b.mid + j)];
  if (b.size < 30) { const [x, y] = at(0, 0); return [{ x, y, u, size: Math.min(1, (a.size / 2 - 0.4) / LENGTH, (b.size / 2 - 0.3) / WIDTH) }]; }
  // side by side along the longer edge, and in rows
  const across = Math.max(1, Math.floor(a.size / 17)), rows = Math.max(1, Math.floor(b.size / 33)), out: Court[] = [];
  for (let i = 0; i < across; i++) for (let j = 0; j < rows; j++) {
    const o = (i - (across - 1) / 2) * (a.size / across), e = (j - (rows - 1) / 2) * (b.size / rows), [x, y] = at(o, e);
    if ([[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([k, l]) => inside(p, ...at(o + k * (WIDTH + 0.4), e + l * (LENGTH + 0.4))))) out.push({ x, y, u: n, size: 1 });
  }
  return out;
}

/** Paints a ground and the courts on it, and says where they are. */
export function tennis(paint: Kit["paint"], id: number, p: P[]): Court[] {
  if (id === GONE) return [];
  const [round, inner] = SEEN[id] ?? [C.CLAY, C.CLAY], courts = courtsOn(p);
  if (area(p) < 1700) paint(p, round);
  for (const { x, y, u, size } of courts) {
    const at = (l: number, w: number): P => [x + (u[0] * l - u[1] * w) * size, y + (u[1] * l + u[0] * w) * size], rect = (l: number, w: number) => [at(-l, -w), at(l, -w), at(l, w), at(-l, w)];
    const line = (...q: P[]) => { for (const s of thick(q, 0.22, false)) paint(s, C.LINE); };
    if (area(p) >= 1700) paint(rect(LENGTH + 5.5, WIDTH + 3), C.CLAY);
    if (inner !== round) paint(rect(LENGTH, WIDTH), inner);
    const q = rect(LENGTH, WIDTH); line(...q, q[0]);
    for (const s of [-1, 1]) { line(at(-LENGTH, s * SINGLES), at(LENGTH, s * SINGLES)); line(at(s * SERVICE, -SINGLES), at(s * SERVICE, SINGLES)); }
    line(at(-SERVICE, 0), at(SERVICE, 0));
  }
  return courts;
}

export function nets({ box, heightAt }: Kit, courts: Court[]) {
  for (const { x, y, u, size } of courts) {
    const b = heightAt(x, y), n: P = [-u[1], u[0]], half = (WIDTH + 0.9) * size;
    box(x, y, n, half * 2, 0.14, b, b + 1, { wc: 0x3b4a4a, rc: 0xffffff });
    for (const s of [-1, 1]) box(x + n[0] * half * s, y + n[1] * half * s, n, 0.24, 0.24, b, b + 1.2, { wc: 0x2f3a3c, rc: 0x4b5658 });
  }
}
