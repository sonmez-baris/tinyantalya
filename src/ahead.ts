// What one may look at next, fetched while nothing else is: into the browser's own cache, where it takes no memory until it is shown.
import { mapFile } from "./data.ts";

const AT_ONCE = 2;

export class Ahead {
  #next: string[] = [];
  #had = new Set<string>();
  #busy = 0;
  /** Not for those who asked their browser to go easy on data. */
  #free = !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

  /** These instead of what is still waiting; an empty list lets everything else go first. */
  want(paths: string[]) { this.#next = this.#free ? paths.filter(p => !this.#had.has(p)) : []; this.#go(); }

  #go() {
    for (; this.#busy < AT_ONCE && this.#next.length; this.#busy++) {
      const p = this.#next.shift()!;
      this.#had.add(p);
      fetch(mapFile(p), { priority: "low" }).then(r => r.blob()).catch(() => this.#had.delete(p)).finally(() => { this.#busy--; this.#go(); });
    }
  }
}
