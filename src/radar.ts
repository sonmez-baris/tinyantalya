// The radar beside a dogfight: who is where round one's own plane, north up as on the map.
const SIDE = 132, RANGE = 900;   // pixels, and metres from the middle to the edge

export function radar(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!, d = Math.min(2, devicePixelRatio || 1), r = SIDE / 2;
  canvas.width = canvas.height = SIDE * d; canvas.style.width = canvas.style.height = `${SIDE}px`; c.setTransform(d, 0, 0, d, 0, 0);
  /** An arrowhead, pointing the way somebody flies. */
  const head = (x: number, y: number, heading: number, fill: string) => { c.save(); c.translate(x, y); c.rotate(-heading); c.beginPath(); c.moveTo(7, 0); c.lineTo(-5, 4.5); c.lineTo(-2.5, 0); c.lineTo(-5, -4.5); c.closePath(); c.fillStyle = fill; c.fill(); c.restore(); };
  /** `foes`: metres to the east and north of oneself; the one aimed at stands out. */
  return (heading: number, foes: { x: number; y: number; heading: number; aimed: boolean }[], missiles: { x: number; y: number; mine: boolean }[]) => {
    c.clearRect(0, 0, SIDE, SIDE); c.strokeStyle = getComputedStyle(canvas).color; c.lineWidth = 1; c.globalAlpha = 0.35;
    for (const q of [r - 1, r * 0.6, r * 0.25]) { c.beginPath(); c.arc(r, r, q, 0, 2 * Math.PI); c.stroke(); }
    c.globalAlpha = 1; head(r, r, heading, c.strokeStyle as string);
    const spot = (p: { x: number; y: number }): [number, number] => { const far = Math.hypot(p.x, p.y), k = (Math.min(far, RANGE) / RANGE) * (r - 9) / (far || 1); return [r + p.x * k, r - p.y * k]; };
    for (const f of foes) { c.globalAlpha = f.aimed ? 1 : 0.55; head(...spot(f), f.heading, "#e0402f"); }
    c.globalAlpha = 1;
    for (const m of missiles) { c.beginPath(); c.arc(...spot(m), 3, 0, 2 * Math.PI); c.fillStyle = m.mine ? "#3d7de0" : "#e08a2b"; c.fill(); }
  };
}
