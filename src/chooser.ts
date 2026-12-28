// What opens under the bar one flies or drives with: which plane or car, and in which colour. They and their pictures come later (flight.ts,
// race.ts), so until those are loaded there are names only.

/** What there is to choose from: its names, the colour it comes in, and what it is like. */
export type Stock<Id extends string> = Record<Id, { tr: string; en: string; own: number; note?: { tr: string; en: string } }>;
/** `colour`: null is its own. */
export interface Picked<Id extends string> { id: Id; colour: number | null }

export const RED = 0xc9252d, ORANGE = 0xf07f22, YELLOW = 0xf0b92b, TEAL = 0x1a9fae, BLUE = 0x2f66d0, WHITE = 0xf5f1e6;
const COLOURS: [number, string, string][] = [
  [RED, "Kırmızı", "Red"], [ORANGE, "Turuncu", "Orange"], [YELLOW, "Sarı", "Yellow"], [0x3f9e4d, "Yeşil", "Green"], [TEAL, "Turkuaz", "Turquoise"], [BLUE, "Mavi", "Blue"], [0x7d54c9, "Mor", "Purple"], [0xe0559a, "Pembe", "Pink"], [WHITE, "Beyaz", "White"], [0x33383d, "Siyah", "Black"],
];
const WIDE = 80, HIGH = 60;   // a picture, in pixels

const idsOf = <Id extends string>(stock: Stock<Id>) => Object.keys(stock) as Id[];
export const colourOf = <Id extends string>(stock: Stock<Id>, { id, colour }: Picked<Id>) => colour ?? stock[id].own;
/** Whether a choice kept from an earlier visit is one there still is. */
export const known = <Id extends string>(stock: Stock<Id>, { id, colour }: Picked<Id>) => idsOf(stock).includes(id) && (colour === null || COLOURS.some(([c]) => c === colour));

const css = (c: number) => `#${c.toString(16).padStart(6, "0")}`, pale = (c: number) => ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11 > 165;
const both = (tr: string, en: string) => [["tr", tr], ["en", en]].map(([lang, text]) => { const s = document.createElement("span"); s.lang = lang; s.textContent = text; return s; });
/** One of several, as a label with its radio button in it. */
function option(name: string, value: string, ...inside: Node[]) {
  const label = document.createElement("label"), input = document.createElement("input");
  input.type = "radio"; input.name = name; input.value = value; label.append(input, ...inside);
  return { label, input };
}

/** `name`: the panel's element, and with "Open" behind it the button's, if it has one; if not, it stays where it stands. `picked`: what is chosen now; `chosen`: something else was. `portrait`: a picture, if there can be one yet. */
export function setupChooser<Id extends string>(name: string, stock: Stock<Id>, picked: () => Picked<Id>, chosen: (p: Picked<Id>) => void, portrait: (id: Id, colour: number, wide: number, high: number) => HTMLCanvasElement | undefined) {
  const panel = document.getElementById(name)!, button = document.getElementById(`${name}Open`), ids = idsOf(stock);
  const models = ids.map(id => { const stage = document.createElement("span"), note = document.createElement("small"), about = stock[id].note; if (about) note.append(...both(about.tr, about.en)); const o = option(`${name}Model`, id, stage, ...both(stock[id].tr, stock[id].en), ...(about ? [note] : [])); stage.className = "stage"; return { id, stage, ...o }; });
  const colours = [[null, "Kendi rengi", "Its own colour"] as const, ...COLOURS].map(([c, tr, en]) => { const text = document.createElement("span"); text.append(...both(tr, en)); return { c, ...option(`${name}Colour`, String(c), text) }; });
  colours[0].label.insertAdjacentHTML("beforeend", `<svg aria-hidden="true"><use href="#i-own"/></svg>`);
  panel.querySelector(".models")!.append(...models.map(p => p.label)); panel.querySelector(".colours")!.append(...colours.map(c => c.label));

  let open = false;
  const fill = () => {
    const p = picked(), { own, tr, en } = stock[p.id], now = colourOf(stock, p);
    if (button) { button.querySelector("i")!.style.background = css(now); button.querySelector("b")!.replaceChildren(...both(tr, en)); }
    for (const { c, label, input } of colours) { label.hidden = c === own; label.style.background = css(c ?? own); label.style.color = pale(own) ? "#2a2f33" : "#fff"; input.checked = c === null ? now === own : c !== own && now === c; }
    for (const { id, stage, input } of models) {
      input.checked = id === p.id;
      const art = open ? portrait(id, p.colour ?? stock[id].own, WIDE, HIGH) : undefined;
      if (art) stage.replaceChildren(art);
    }
  };
  const show = (on: boolean) => { if (open === on) return; open = on; panel.hidden = !on; button?.setAttribute("aria-expanded", String(on)); if (on) fill(); };
  panel.addEventListener("change", e => { const { name: which, value } = e.target as HTMLInputElement; chosen(which === `${name}Model` ? { ...picked(), id: value as Id } : { ...picked(), colour: value === "null" ? null : Number(value) }); });
  if (button) {
    button.onclick = () => show(!open);
    addEventListener("pointerdown", e => { if (!(e.target as Element).closest(`#${name}, #${name}Open`)) show(false); }, true);
  }
  fill();
  return { fill, show, get open() { return open; }, next: () => { const p = picked(); chosen({ ...p, id: ids[(ids.indexOf(p.id) + 1) % ids.length] }); } };
}
