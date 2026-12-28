// The little plan of a circuit: its shape as the map draws it, where it starts, and in a race where the car is and where the ghost.
const EDGE = 12;

/** `line`: the circuit, closed, in map pixels; `side`: how wide and high the plan may be. */
export function circuitPlan(canvas: HTMLCanvasElement, line: [number, number][], side = 150) {
  const c = canvas.getContext("2d")!, d = Math.min(2, devicePixelRatio || 1), xs = line.map(p => p[0]), ys = line.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), k = (side - 2 * EDGE) / Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0);
  const at = ([x, y]: [number, number]): [number, number] => [EDGE + (x - x0) * k, EDGE + (y - y0) * k], wide = Math.ceil((Math.max(...xs) - x0) * k + 2 * EDGE), high = Math.ceil((Math.max(...ys) - y0) * k + 2 * EDGE), way = new Path2D();
  line.forEach((p, i) => { if (i) way.lineTo(...at(p)); else way.moveTo(...at(p)); }); way.closePath();
  canvas.width = wide * d; canvas.height = high * d; canvas.style.width = `${wide}px`; canvas.style.height = `${high}px`; c.setTransform(d, 0, 0, d, 0, 0); c.lineJoin = "round";
  const dot = (p: [number, number], r: number, fill: string) => { c.beginPath(); c.arc(...at(p), r, 0, 2 * Math.PI); c.fillStyle = fill; c.fill(); c.lineWidth = 1.5; c.strokeStyle = "#fff"; c.stroke(); };
  return (car: [number, number], ghost: [number, number] | null = null) => {
    const { color } = getComputedStyle(canvas), [x, y] = at(line[0]);
    c.clearRect(0, 0, wide, high); c.lineWidth = 3.5; c.strokeStyle = color; c.stroke(way);
    c.fillStyle = color; c.fillRect(x - 2, y - 5, 4, 10);
    if (ghost) dot(ghost, 3.5, "#8b979c");
    dot(car, 4.5, "#d8482a");
  };
}
