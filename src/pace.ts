// Whether this computer keeps up with the blur towards the screen's edges, which costs a weak one more than all the rest.
const FRAMES = 60, SLOW = 28;   // frames to one look, and milliseconds to a frame from which on it stutters
const BETTER = 0.75;            // of the time it took: less than that, and the blur was to blame

export class Pace {
  #times: number[] = [];
  #slow = 0;         // looks in a row that were too slow
  #with = 0;         // how long a frame took with the blur, while it is off for a trial
  /** Off to see whether that helps: a phone that saves its battery draws thirty frames a second whatever one leaves out. */
  get trying() { return this.#with > 0; }

  /** Another frame, and how long it took. The answer comes once: whether to do without. */
  add(ms: number): boolean | null {
    if (this.#times.push(ms) < FRAMES) return null;
    const typical = this.#times.sort((a, b) => a - b)[FRAMES >> 1];   // whatever a few slow ones were busy with
    this.#times = [];
    if (this.#with) { const helps = typical < this.#with * BETTER; this.#with = 0; return helps; }
    this.#slow = typical > SLOW ? this.#slow + 1 : 0;
    if (this.#slow > 1) this.#with = typical;
    return null;
  }
}
