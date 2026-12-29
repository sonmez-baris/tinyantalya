import type { Place } from "./data.ts";
import { kindOf, nameOf, say, textOf } from "./lang.ts";

export const fold = (s: string) => s.toLocaleLowerCase("tr").replace(/[çğıöşüâî]/g, c => "cgiosuai"["çğıöşüâî".indexOf(c)]);

/** `marks` have a card, the other places only a name. */
export function setupSearch(marks: Place[], places: Place[], go: (p: Place) => void) {
  const q = document.querySelector<HTMLInputElement>("#q")!, list = document.querySelector<HTMLElement>("#results")!, clear = document.querySelector<HTMLElement>("#clear")!;
  const index = [...marks, ...places].map((p, i) => ({ p, name: fold(p.name), card: i < marks.length }));
  const called = (e: (typeof index)[number]) => { const n = nameOf(e.p); return n === e.p.name ? e.name : `${fold(n)} ${e.name}`; };   // in English a place is found by both its names
  const kind = (p: Place) => fold(`${kindOf(p)} ${p.kind}`), about = (p: Place) => `${kind(p)} ${fold(textOf(p).join(" "))}`;   // what a card says counts as well, after every name that fits: first what the place is, then what is told of it
  let hits: Place[] = [], at = 0;

  const choose = (p: Place) => { q.value = nameOf(p); close(); q.blur(); go(p); };
  const close = () => { list.hidden = true; q.setAttribute("aria-expanded", "false"); q.removeAttribute("aria-activedescendant"); };
  const mark = () => {
    [...list.children].forEach((el, i) => el.setAttribute("aria-selected", String(i === at)));
    if (hits.length) { q.setAttribute("aria-activedescendant", `hit${at}`); list.children[at]?.scrollIntoView({ block: "nearest" }); }
  };
  const run = () => {
    const words = fold(q.value.trim()).split(/\s+/).filter(Boolean);
    clear.hidden = !q.value;
    if (!words.length) { close(); return; }
    const named = (name: string) => words.every(w => name.includes(w));
    const rank = (e: { p: Place; name: string; card: boolean }) => (named(e.name) ? 0 : !e.card || words.join("").length < 3 ? 3 : named(`${e.name} ${kind(e.p)}`) ? 1 : named(`${e.name} ${about(e.p)}`) ? 2 : 3);
    hits = index.map(e => ({ ...e, name: called(e) })).map(e => ({ ...e, rank: rank(e) })).filter(e => e.rank < 3)
      .sort((a, b) => a.rank - b.rank || Number(b.card) - Number(a.card) || Number(b.name.startsWith(words[0])) - Number(a.name.startsWith(words[0])) || a.name.length - b.name.length).slice(0, 30).map(e => e.p);
    at = 0;
    list.replaceChildren(...hits.map((p, i) => {
      const b = document.createElement("button"), n = document.createElement("b"), k = document.createElement("small");
      b.className = "result"; b.type = "button"; b.id = `hit${i}`; b.tabIndex = -1; b.setAttribute("role", "option"); n.textContent = nameOf(p); k.textContent = kindOf(p);
      b.append(n, k); b.addEventListener("click", () => choose(p));
      return b;
    }));
    if (!hits.length) { const e = document.createElement("p"); e.className = "empty"; e.textContent = say("Bu alanda eşleşen yer yok. Daha kısa bir ad dene.", "Nothing here goes by that name. Try a shorter one."); list.append(e); }
    list.hidden = false; q.setAttribute("aria-expanded", "true"); mark();
  };
  q.addEventListener("input", run);
  q.addEventListener("focus", run);
  q.addEventListener("keydown", e => {
    if (e.key === "Escape") { close(); q.blur(); }
    if (list.hidden || !hits.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; mark(); }
    if (e.key === "Enter") { e.preventDefault(); choose(hits[at]); }
  });
  clear.addEventListener("click", () => { q.value = ""; run(); q.focus(); });
  document.addEventListener("pointerdown", e => { if (!(e.target as Element).closest(".search")) close(); });
}
