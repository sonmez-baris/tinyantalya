// Names on buildings, in small capitals.
export interface Sign { text: string; /** One for every letter, or one for all. */ colours: number[]; /** Metres a cell measures along the wall, and up it. */ cell: number; rise: number; /** Metres from the wall's left end and from its foot. */ left: number; up: number; /** A drawing instead of the text, rows from the top: # in the first colour, + in the second. */ art?: string[] }

const FONT: Record<string, string> = {   // five rows from the top
  A: ".#. #.# ### #.# #.#", B: "##. #.# ##. #.# ##.", C: ".## #.. #.. #.. .##", D: "##. #.# #.# #.# ##.", F: "### #.. ##. #.. #..", J: "..# ..# ..# #.# .#.", K: "#.# #.# ##. #.# #.#", U: "#.# #.# #.# #.# ###", V: "#.# #.# #.# #.# .#.", W: "#...# #...# #.#.# ##.## #...#", X: "#.# #.# .#. #.# #.#", Z: "### ..# .#. #.. ###", "0": "### #.# #.# #.# ###", "1": ".# ## .# .# .#", E: "### #.. ##. #.. ###", G: ".## #.. #.# #.# .##", H: "#.# #.# ### #.# #.#", I: "# # # # #", L: "#.. #.. #.. #.. ###", M: "#...# ##.## #.#.# #...# #...#", N: "##. #.# #.# #.# #.#",
  O: "### #.# #.# #.# ###", Q: "### #.# #.# ### ..#", P: "##. #.# ##. #.. #..", R: "##. #.# ##. #.# #.#", S: ".## #.. .#. ..# ##.", T: "### .#. .#. .#. .#.", Y: "#.# #.# .#. .#. .#.", "5": "### #.. ##. ..# ##.", "7": "### ..# .#. .#. .#.", " ": ". . . . .",
  "2": "##. ..# .#. #.. ###", "3": "##. ..# .#. ..# ##.", "4": "#.# #.# ### ..# ..#", "6": ".## #.. ### #.# ###", "8": "### #.# ### #.# ###", "9": "### #.# ### ..# ##.", "&": ".#. #.# .#. #.# .##", "'": "# # . . .", ".": ". . . . #", "@": "### #.# ### #.. ###",
};
const ROWS = Object.fromEntries(Object.entries(FONT).map(([k, v]) => [k, v.split(" ")]));
/** The colour of the letter at u along a wall and v up it, or undefined between them. */
export function letterAt({ text, colours, cell, rise, left, up, art }: Sign, u: number, v: number): number | undefined {
  if (art) { const dot = art[art.length - 1 - Math.floor((v - up) / rise)]?.[Math.floor((u - left) / cell)]; return dot === "#" ? colours[0] : dot === "+" ? colours[1] : undefined; }
  const y = 4 - Math.floor((v - up) / rise); let x = Math.floor((u - left) / cell);
  if (x < 0 || y < 0 || y > 4) return undefined;
  for (let i = 0; i < text.length; i++) { const row = (ROWS[text[i]] ?? ROWS[" "])[y]; if (x < row.length) return row[x] === "#" ? colours[i % colours.length] : undefined; if ((x -= row.length + 1) < 0) return undefined; }
  return undefined;
}
const PLAIN: Record<string, string> = { Ç: "C", Ğ: "G", İ: "I", Ö: "O", Ş: "S", Ü: "U" };
/** A name in the letters there are. */
export const lettered = (name: string) => name.toLocaleUpperCase("tr").replace(/[ÇĞİÖŞÜ]/g, c => PLAIN[c]);
/** How many cells a text is wide. */
export const wide = (text: string) => [...text].reduce((n, c) => n + (ROWS[c] ?? ROWS[" "])[0].length + 1, -1);
