import type { P } from "../geo.ts";
/** Metres along the street between the mall and the square, from its northern end, and away from the mall. */
export const kerb = (a: number, b: number): P => [5913 + 0.447 * a + 0.894 * b, -592 - 0.894 * a + 0.447 * b];
