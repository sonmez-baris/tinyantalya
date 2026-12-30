// How the rides that stay in one place move: round, to and fro, up and down. Told apart from their drawing, for the pipeline has to know as well
// how far they reach (pipeline/rides.ts). Metres and radians; x to the right, y away from the viewer, z up.
export type V3 = [number, number, number];
/** spin: round an axis, `rate` radians a second; with `round`, only carried round that point (from its own), staying upright.
 * swing: to and fro, `wide` radians to each side, once in `every` seconds, drawn on the tiles at `rest`; `level`: hung on arms so long, staying upright; `steady`: always as wide.
 * drop: up slowly and down fast, between `low` and `high` metres from where it is drawn, turning at `rate`. rock: along a dip, up to `far` of its `long` metres to each side; it rises `lift` metres for the whole length. */
export type Motion =
  | { kind: "spin"; axis: V3; rate: number; round?: V3 }
  | { kind: "swing"; axis: V3; wide: number; every: number; rest?: number; level?: number; steady?: boolean }
  | { kind: "drop"; low: number; high: number; every: number; rate?: number }
  | { kind: "rock"; along: V3; far: number; long: number; lift: number; every: number; rest: number };
/** Where its own axes point, one after the other, and how far it is from where it is drawn. */
export interface Pose { turn: number[]; move: V3 }

export const STILL: Pose = { turn: [1, 0, 0, 0, 1, 0, 0, 0, 1], move: [0, 0, 0] };
export const apply = (m: number[], [x, y, z]: V3): V3 => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
function about([x, y, z]: V3, a: number): number[] {
  const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k];
}
const ease = (t: number) => t * t * (3 - 2 * t), between = (a: number, b: number, t: number) => a + (b - a) * ease(Math.min(1, Math.max(0, t)));
/** It gathers way, swings, and dies down again. */
const breath = (time: number) => 0.28 + 0.72 * ease(0.5 - 0.5 * Math.cos((time * 2 * Math.PI) / 44));

export function pose(m: Motion | null, time: number): Pose {
  if (!m) return STILL;
  if (m.kind === "spin") {
    const turn = about(m.axis, (m.rate * time) % (2 * Math.PI));
    if (!m.round) return { turn, move: [0, 0, 0] };
    const [x, y, z] = m.round, [a, b, c] = apply(turn, [-x, -y, -z]);
    return { turn: STILL.turn, move: [a + x, b + y, c + z] };
  }
  if (m.kind === "swing") {
    const turn = about(m.axis, m.wide * Math.sin((time * 2 * Math.PI) / m.every) * (m.steady ? 1 : breath(time)) - (m.rest ?? 0));
    if (!m.level) return { turn, move: [0, 0, 0] };
    const [x, y, z] = apply(turn, [0, 0, -m.level]);
    return { turn: STILL.turn, move: [x, y, z + m.level] };
  }
  if (m.kind === "drop") {
    const t = (time / m.every) % 1, { low, high } = m, mid = low + (high - low) * 0.12, hop = low + (high - low) * 0.42;
    const z = t < 0.1 ? low : t < 0.56 ? between(low, high, (t - 0.1) / 0.46) : t < 0.66 ? high : t < 0.735 ? high + (mid - high) * ((t - 0.66) / 0.075) ** 2 : t < 0.82 ? between(mid, hop, (t - 0.735) / 0.085) : between(hop, low, (t - 0.82) / 0.14);
    return { turn: about([0, 0, 1], ((m.rate ?? 0) * time) % (2 * Math.PI)), move: [0, 0, z] };
  }
  const x = m.far * Math.sin((time * 2 * Math.PI) / m.every) * breath(time), [ax, ay] = m.along, off = (x - m.rest) * m.long;
  return { turn: about([-ay, ax, 0], -Math.atan((2 * m.lift * x) / m.long)), move: [ax * off, ay * off, m.lift * (x * x - m.rest * m.rest)] };
}
/** The pose of something that is carried by something else; `from`: its place seen from the other's. */
export function carried(own: Pose, by: Pose, from: V3): Pose {
  const cols = [0, 3, 6].flatMap(i => apply(by.turn, [own.turn[i], own.turn[i + 1], own.turn[i + 2]])), at = apply(by.turn, [from[0] + own.move[0], from[1] + own.move[1], from[2] + own.move[2]]);
  return { turn: cols, move: [at[0] - from[0] + by.move[0], at[1] - from[1] + by.move[1], at[2] - from[2] + by.move[2]] };
}
