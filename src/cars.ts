// The cars one races over the map (race.ts), put together from pieces (pieces.ts) in the driver's colour: every one drawn after the real one,
// from its makers' measures and photographs. Metres: x towards the front, y to the left, z up from the road.
import type { CarId } from "./garage.ts";
import { between, BODY, DARK, GLASS, LAMP, made, METAL, piece, rod, slab, STOP, type V } from "./pieces.ts";

const TRIM = 0x1f2428, LIGHT = 0xfff6da, GLOW = 0xe8322a, CHROME = 0xd3d8da, BLACK = 0x14181b, PLATE = 0xf1f1ec;

/** `body`: from the nose to the tail, how far along, half as wide, and how high the bonnet, the sills of the windows or the boot are there.
 * `cabin`: the same way, from the foot of the windscreen to that of the rear window: how far along, half as wide at the foot and at the roof, and how high both are;
 * `screen`: how many of its stretches are windscreen, `back` how many are rear window, `solid` how many before that have no side windows. */
interface Lines {
  long: number; wide: number; low: number; body: [number, number, number][]; cabin: [number, number, number, number, number][]; screen: number; back: number; solid: number;
  wheel: number; axles: [number, number]; spokes: number; roof: number | null; clad: boolean;
}
const LINES: Record<CarId, Lines> = {
  t10x: {
    long: 4.6, wide: 1.886, low: 0.44, wheel: 0.37, axles: [1.45, -1.44], spokes: 10, roof: null, clad: true,
    body: [[2.3, 0.62, 0.86], [2.24, 0.78, 0.98], [2, 0.9, 1.06], [1.5, 0.943, 1.13], [0.95, 0.943, 1.17], [-1.5, 0.943, 1.19], [-1.95, 0.92, 1.2], [-2.2, 0.85, 1.16], [-2.3, 0.72, 1.06]],
    cabin: [[1, 0.8, 0.74, 1.14, 1.16], [0.14, 0.86, 0.64, 1.15, 1.6], [-0.35, 0.87, 0.65, 1.15, 1.67], [-1.1, 0.86, 0.64, 1.17, 1.66], [-1.78, 0.82, 0.6, 1.18, 1.56], [-2.1, 0.76, 0.66, 1.18, 1.2]], screen: 1, back: 1, solid: 0,
  },
  t10f: {
    long: 4.83, wide: 1.881, low: 0.36, wheel: 0.36, axles: [1.54, -1.35], spokes: 10, roof: BLACK, clad: false,
    body: [[2.415, 0.6, 0.72], [2.34, 0.78, 0.83], [2.05, 0.9, 0.93], [1.6, 0.94, 1], [1.15, 0.94, 1.02], [-1.45, 0.94, 1.05], [-1.95, 0.91, 1.07], [-2.28, 0.82, 1.08], [-2.415, 0.68, 0.98]],
    cabin: [[1.2, 0.78, 0.72, 1, 1.02], [0.4, 0.84, 0.62, 1, 1.4], [-0.1, 0.85, 0.62, 1, 1.5], [-0.75, 0.85, 0.61, 1.01, 1.48], [-1.35, 0.82, 0.57, 1.03, 1.37], [-2.15, 0.74, 0.62, 1.05, 1.1]], screen: 1, back: 1, solid: 0,
  },
  clio: {
    long: 4.053, wide: 1.798, low: 0.34, wheel: 0.33, axles: [1.19, -1.39], spokes: 5, roof: null, clad: false,
    body: [[2.026, 0.58, 0.7], [1.94, 0.74, 0.82], [1.7, 0.85, 0.91], [1.25, 0.899, 0.96], [0.85, 0.899, 0.99], [-1.45, 0.899, 1.01], [-1.85, 0.83, 1.01], [-2.026, 0.7, 0.9]],
    cabin: [[0.9, 0.76, 0.7, 0.97, 0.99], [0.14, 0.8, 0.59, 0.95, 1.35], [-0.3, 0.8, 0.6, 0.96, 1.44], [-0.98, 0.79, 0.58, 0.98, 1.41], [-1.5, 0.76, 0.55, 1, 1.31], [-1.88, 0.7, 0.6, 1, 1.03]], screen: 1, back: 1, solid: 1,
  },
  egea: {
    long: 4.532, wide: 1.792, low: 0.34, wheel: 0.32, axles: [1.4, -1.24], spokes: 7, roof: null, clad: false,
    body: [[2.266, 0.58, 0.68], [2.18, 0.75, 0.8], [1.9, 0.86, 0.9], [1.45, 0.896, 0.96], [1.05, 0.896, 1], [-1.2, 0.896, 1.05], [-1.7, 0.88, 1.1], [-2.12, 0.8, 1.11], [-2.266, 0.68, 0.98]],
    cabin: [[1.12, 0.76, 0.7, 0.99, 1.01], [0.38, 0.8, 0.58, 0.99, 1.41], [-0.08, 0.81, 0.6, 1, 1.495], [-0.62, 0.8, 0.59, 1.01, 1.47], [-1.02, 0.78, 0.57, 1.03, 1.4], [-1.68, 0.72, 0.62, 1.07, 1.12]], screen: 1, back: 1, solid: 0,
  },
};

/** A flat thing on the skin, a little proud of it: `p` its corners, `to` roughly the way it faces. */
function patch(p: V[], to: V, c: number, k = BODY, proud = 0.018) {
  const [u, v] = [p[1], p.at(-1)!].map(q => q.map((a, i) => a - p[0][i])), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) * (n[0] * to[0] + n[1] * to[1] + n[2] * to[2] < 0 ? -1 : 1);
  if (Math.abs(l) < 1e-5) return;
  const out = n.map(a => a / l), by = (d: number) => p.map((q): V => [q[0] + out[0] * d, q[1] + out[1] * d, q[2] + out[2] * d]); between(by(-0.05), by(proud), () => c, c, k);
}

function wheel(x: number, s: number, y: number, r: number, spokes: number) {
  const ring = (at: number, q: number, n = 14) => Array.from({ length: n }, (_, i): V => [x + q * Math.cos((i * 2 * Math.PI) / n), at, r + q * Math.sin((i * 2 * Math.PI) / n)]);
  between(ring(s * (y - 0.2), r), ring(s * y, r), () => DARK); between(ring(s * (y - 0.02), r * 0.72), ring(s * (y + 0.004), r * 0.7), () => 0x4a5156);
  for (let i = 0; i < spokes; i++) {
    const a = (i * 2 * Math.PI) / spokes, half = (Math.PI / spokes) * 0.52, at = (q: number, t: number): V => [x + q * Math.cos(t), s * (y + 0.012), r + q * Math.sin(t)];
    patch([at(r * 0.1, a - half * 2), at(r * 0.69, a - half), at(r * 0.69, a + half), at(r * 0.1, a + half * 2)], [0, s, 0], METAL, BODY, 0.01);
  }
}

function car(id: CarId, main: number) {
  const { body, cabin, screen, back, solid, low, wheel: r, axles, spokes, roof, clad, long } = LINES[id], f = long / 2, w = LINES[id].wide / 2;
  // the body, cut across again and again: the sill, the crease along the doors, the shoulder, and the edge of bonnet or boot
  const cut = ([x, half, hi]: [number, number, number], lo: number, less = 0): V[] => { const side: [number, number][] = [[half - 0.05 - less, lo], [half - less, Math.min(lo + 0.3, hi - 0.15)], [half - 0.045 - less, hi - 0.1], [half - 0.19 - less, hi]]; return [...side.map(([y, z]): V => [x, y, z]), ...side.toReversed().map(([y, z]): V => [x, -y, z])]; };
  const loft = (lo: number, less: number, c: number, top?: number) => body.slice(1).forEach((b, i) => { const a = body[i], at = ([x, y, z]: [number, number, number]): [number, number, number] => [x, y, top ?? z]; between(cut(at(a), lo, less), cut(at(b), lo, less), () => c); });
  loft(low - 0.02, 0, main); loft(0.2, 0.03, TRIM, low + 0.05);
  /** Half as wide as the body is there, by how high. */
  const skin = (x: number, z: number) => {
    const i = Math.max(1, body.findIndex(b => b[0] <= x)), [a, b] = [body[i - 1], body[i]], t = (a[0] - x) / (a[0] - b[0]), half = a[1] + (b[1] - a[1]) * t, hi = a[2] + (b[2] - a[2]) * t, crease = Math.min(low + 0.28, hi - 0.15);
    return z < crease ? half - 0.05 * Math.min(1, (crease - z) / (crease - low)) : z < hi - 0.1 ? half - (0.045 * (z - crease)) / (hi - 0.1 - crease) : half - 0.045 - 0.145 * Math.min(1, (z - hi + 0.1) / 0.1);
  };
  const shoulder = (x: number) => { const i = Math.max(1, body.findIndex(b => b[0] <= x)), [a, b] = [body[i - 1], body[i]]; return a[2] + ((b[2] - a[2]) * (a[0] - x)) / (a[0] - b[0]) - 0.1; };
  /** On a flank from `x0` to `x1`, low and high; and across the nose (end 1) or the tail (-1), at so much of its length. */
  const flank = (x0: number, x1: number, z0: number, z1: number, z2: number, z3: number, c: number, k = BODY) => {
    // it follows the body: bent wherever that is, along the shoulder too
    const lo = Math.min(x0, x1), hi = Math.max(x0, x1), xs = [x0, ...body.map(b => b[0]).filter(x => x > lo + 0.01 && x < hi - 0.01).sort((a, b) => (a - b) * Math.sign(x1 - x0)), x1];
    const at = (x: number, k: number) => { const t = (x - x0) / (x1 - x0), a = z0 + (z1 - z0) * t, b = z3 + (z2 - z3) * t; return [a, Math.min(b, Math.max(a, shoulder(x))), b][k]; };
    for (const s of [-1, 1]) for (let i = 1; i < xs.length; i++) for (const j of [0, 1]) { const q = (x: number, k: number): V => [x, s * skin(x, at(x, k)), at(x, k)]; patch([q(xs[i - 1], j), q(xs[i], j), q(xs[i], j + 1), q(xs[i - 1], j + 1)], [0, s, 0.5], c, k, k === BODY ? 0.02 : 0.04); }
  };
  const end = (e: number, y0: number, y1: number, z0: number, z1: number, c: number, k = BODY, proud = c === PLATE ? 0.035 : 0.02) => patch([[e * f, y0, z0], [e * f, y1, z0], [e * f, y1, z1], [e * f, y0, z1]], [e, 0, 0], c, k, proud);
  const both = (draw: (s: number) => void) => { draw(-1); draw(1); };

  // the cabin: glass up to a frame in the body's colour, under a roof that bends with the car
  const over = ([x, foot, top, z0, z1]: Lines["cabin"][number]): V[] => { const m = 0.87, side: [number, number][] = [[foot, z0], [foot + (top + 0.05 - foot) * m, z0 + (z1 - z0) * m], [top, z1]]; return [...side.map(([y, z]): V => [x, y, z]), ...side.toReversed().map(([y, z]): V => [x, -y, z])]; };
  const n = cabin.length - 1, lid = roof ?? main;
  for (let i = 0; i < n; i++) { const rear = i >= n - back, bare = i >= n - back - solid && !rear; between(over(cabin[i]), over(cabin[i + 1]), side => side === 2 ? (i < screen || rear ? GLASS : lid) : side === 1 || side === 3 ? lid : side === 5 ? main : bare || rear && id !== "t10f" ? main : GLASS); }
  both(s => {
    const [a, b] = [cabin[0], cabin[1]], [y, z] = [cabin[n - back], cabin[n]], edge = ([x, , top, , hi]: Lines["cabin"][number]): V => [x, s * (top - 0.01), hi - 0.005];
    rod(edge(a), edge(b), 0.035, id === "t10f" ? BLACK : main); rod(edge(y), edge(z), 0.045, lid);
    const post = (x: number, wide: number, c: number) => { const i = Math.max(1, cabin.findIndex(q => q[0] <= x)), [p, q] = [cabin[i - 1], cabin[i]], t = (p[0] - x) / (p[0] - q[0]), at = (k: number) => p[k] + (q[k] - p[k]) * t, m = 0.87; patch([[x - wide, s * at(1), at(3)], [x + wide, s * at(1), at(3)], [x + wide, s * (at(1) + (at(2) + 0.05 - at(1)) * m), at(3) + (at(4) - at(3)) * m], [x - wide, s * (at(1) + (at(2) + 0.05 - at(1)) * m), at(3) + (at(4) - at(3)) * m]], [0, s * 0.9, 0.4], c); };
    post((axles[0] + axles[1]) / 2 - 0.02, 0.055, BLACK);
    if (id === "t10x" || id === "egea") post(axles[1] + 0.22, 0.04, id === "t10x" ? BLACK : main);
    // mirrors, door handles
    const mx = cabin[0][0] - 0.3, mz = cabin[0][3] + 0.02, shell = id === "clio" || id === "t10f" ? BLACK : main;
    slab([[mx, s * (w - 0.07)], [mx - 0.14, s * (w - 0.07)], [mx - 0.17, s * (w + 0.13)], [mx - 0.05, s * (w + 0.15)]], mz, mz + 0.15, shell);
    for (const dx of [0.12, 1.02]) { const hx = (axles[0] + axles[1]) / 2 - dx, hz = 0.86 + (clad ? 0.12 : 0); if (id === "egea" || dx < 1 || id !== "clio") patch([[hx, s * skin(hx, hz), hz], [hx - 0.19, s * skin(hx - 0.19, hz), hz], [hx - 0.19, s * skin(hx - 0.19, hz), hz + 0.035], [hx, s * skin(hx, hz), hz + 0.035]], [0, s, 0], id === "egea" ? CHROME : TRIM, BODY, 0.02); }
    // arches, dark all round the wheels; on the taller car they are clad
    for (const x of axles) {
      const y = w, out = r + (clad ? 0.13 : 0.06), arc = Array.from({ length: 9 }, (_, i): V => [x + out * Math.cos((i * Math.PI) / 8), s * (y + 0.004), r + out * Math.sin((i * Math.PI) / 8)]);
      patch([...arc, [x - out, s * (y + 0.004), 0.24], [x + out, s * (y + 0.004), 0.24]], [0, s, 0], TRIM, BODY, 0.012);
      wheel(x, s, y + 0.022, r, spokes);
    }
  });

  if (id === "t10x") {
    // tall chrome bars between the lamps, brackets of light below them, silver under the bumpers; behind, one red band from side to side
    end(1, -0.56, 0.56, 0.6, 0.85, BLACK); for (let y = -0.52; y < 0.53; y += 0.13) end(1, y - 0.03, y + 0.03, 0.61, 0.85, CHROME, BODY, 0.03);
    flank(2.285, 1.98, 0.8, 0.86, 0.98, 0.9, BLACK); flank(2.28, 2.08, 0.84, 0.87, 0.94, 0.89, LIGHT, LAMP);
    flank(2.29, 2.17, 0.68, 0.7, 0.76, 0.74, LIGHT, LAMP); flank(2.21, 2.16, 0.5, 0.5, 0.74, 0.74, LIGHT, LAMP);
    end(1, -0.6, 0.6, 0.3, 0.4, CHROME); end(1, -0.26, 0.26, 0.47, 0.57, PLATE);
    end(-1, -0.72, 0.72, 0.95, 1.04, GLOW, STOP); flank(-1.98, -2.29, 0.96, 0.9, 1.05, 1.07, GLOW, STOP);
    end(-1, -0.27, 0.27, 0.78, 0.9, PLATE); end(-1, -0.6, 0.6, 0.3, 0.42, CHROME);
    flank(axles[0] - 0.52, axles[1] + 0.52, 0.46, 0.46, 0.5, 0.5, CHROME);
    both(s => { rod([0.05, s * 0.66, 1.63], [-0.4, s * 0.67, 1.72], 0.022, CHROME); rod([-0.4, s * 0.67, 1.72], [-1.15, s * 0.66, 1.71], 0.022, CHROME); rod([-1.15, s * 0.66, 1.71], [-1.68, s * 0.62, 1.61], 0.022, CHROME); });
    slab([[0.08, -0.5], [0.08, 0.5], [-0.35, 0.52], [-0.35, -0.52]], 1.6, 1.665, GLASS); slab([[-0.35, -0.52], [-0.35, 0.52], [-1.1, 0.51], [-1.1, -0.51]], 1.62, 1.69, GLASS);
    piece([{ p: [[-1.72, -0.58, 1.6], [-1.72, 0.58, 1.6], [-1.96, 0.55, 1.54], [-1.96, -0.55, 1.54]], c: main }, { p: [[-1.72, -0.58, 1.55], [-1.72, 0.58, 1.55], [-1.96, 0.55, 1.51], [-1.96, -0.55, 1.51]], c: BLACK }]);
  } else if (id === "t10f") {
    // a closed dark face between narrow lamps, brackets of light under them; behind, a thin red line in a dark band
    end(1, -0.56, 0.56, 0.56, 0.7, BLACK); flank(2.4, 1.98, 0.68, 0.76, 0.86, 0.78, BLACK); flank(2.38, 2.1, 0.73, 0.77, 0.82, 0.77, LIGHT, LAMP);
    flank(2.4, 2.25, 0.52, 0.54, 0.59, 0.57, LIGHT, LAMP); flank(2.29, 2.23, 0.36, 0.36, 0.57, 0.57, LIGHT, LAMP);
    end(1, -0.55, 0.55, 0.26, 0.38, TRIM); end(1, -0.26, 0.26, 0.42, 0.52, PLATE);
    end(-1, -0.67, 0.67, 0.8, 0.96, BLACK); end(-1, -0.67, 0.67, 0.88, 0.95, GLOW, STOP, 0.03); flank(-2.08, -2.4, 0.84, 0.78, 0.97, 0.97, GLOW, STOP);
    end(-1, -0.6, 0.6, 0.28, 0.48, TRIM); end(-1, -0.27, 0.27, 0.44, 0.55, PLATE);
    both(s => { for (let i = 1; i < 4; i++) { const [p, q] = [cabin[i], cabin[i + 1]]; rod([p[0], s * (p[2] + 0.02), p[4] - 0.06], [q[0], s * (q[2] + 0.02), q[4] - 0.06], 0.018, CHROME); } });
  } else if (id === "clio") {
    // a dark grille with the diamond in it, lamps that reach far back, slats in the corners; behind, a lamp in each corner, a spoiler over the window
    end(1, -0.56, 0.56, 0.52, 0.68, BLACK); between([[2.03, 0, 0.5], [2.03, 0.09, 0.62], [2.03, 0, 0.74], [2.03, -0.09, 0.62]], [[2.07, 0, 0.53], [2.07, 0.07, 0.62], [2.07, 0, 0.71], [2.07, -0.07, 0.62]], () => CHROME);
    flank(2.01, 1.55, 0.66, 0.76, 0.86, 0.75, BLACK); flank(2, 1.62, 0.7, 0.78, 0.84, 0.75, LIGHT, LAMP); flank(1.97, 1.86, 0.36, 0.36, 0.6, 0.6, TRIM);
    end(1, -0.52, 0.52, 0.28, 0.38, TRIM); end(1, -0.26, 0.26, 0.39, 0.49, PLATE);
    flank(-1.6, -2.01, 0.88, 0.74, 0.92, 0.98, GLOW, STOP); both(s => end(-1, s * 0.4, s * 0.69, 0.74, 0.88, GLOW, STOP)); end(-1, -0.27, 0.27, 0.5, 0.61, PLATE); end(-1, -0.6, 0.6, 0.24, 0.36, TRIM);
    piece([{ p: [[-1.42, -0.55, 1.35], [-1.42, 0.55, 1.35], [-1.7, 0.52, 1.29], [-1.7, -0.52, 1.29]], c: main }, { p: [[-1.42, -0.55, 1.29], [-1.42, 0.55, 1.29], [-1.7, 0.52, 1.26], [-1.7, -0.52, 1.26]], c: BLACK }]);
    rod([-1.3, 0, 1.36], [-1.48, 0, 1.52], 0.012, BLACK);
  } else {
    // a wide low grille edged with chrome that runs into the lamps; behind, lamps that reach into the boot lid with the plate between them
    end(1, -0.57, 0.57, 0.48, 0.66, BLACK); end(1, -0.57, 0.57, 0.45, 0.485, CHROME); flank(2.25, 1.72, 0.62, 0.74, 0.84, 0.74, BLACK); flank(2.24, 1.8, 0.66, 0.76, 0.82, 0.73, LIGHT, LAMP);
    flank(2.2, 2.06, 0.34, 0.34, 0.46, 0.46, TRIM); end(1, -0.55, 0.55, 0.26, 0.36, TRIM); end(1, -0.26, 0.26, 0.34, 0.44, PLATE);
    flank(-1.85, -2.25, 0.93, 0.78, 0.95, 1.02, GLOW, STOP); both(s => end(-1, s * 0.34, s * 0.67, 0.8, 0.95, GLOW, STOP)); end(-1, -0.28, 0.28, 0.76, 0.89, PLATE); end(-1, -0.6, 0.6, 0.24, 0.4, TRIM);
    rod([-0.95, 0, 1.42], [-1.12, 0, 1.58], 0.012, BLACK);
  }
}

export type Car = ReturnType<typeof build>;
export const build = (id: CarId, main: number) => ({ long: LINES[id].long, wide: LINES[id].wide, ...made(() => car(id, main)) });
