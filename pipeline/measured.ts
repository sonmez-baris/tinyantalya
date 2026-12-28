// What was measured on satellite images: every crown and lawn of some places, the rivers, a few houses. Those files aren't in the repository, for
// the pictures they were read off are not ours to pass on. Where they are missing, a place is drawn by the rules that hold everywhere else.
import { existsSync, readFileSync } from "node:fs";

/** One of those files, if it is here. */
export const picture = (name: string): Buffer | null => (existsSync(`data/raw/${name}`) ? readFileSync(`data/raw/${name}`) : null);
/** The same, read as JSON; `none` where it is missing. */
export const measured = <T>(name: string, none: T): T => { const b = picture(name); return b ? (JSON.parse(b.toString()) as T) : none; };
