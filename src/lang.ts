// Turkish or English. Text on the page is written in both, each in an element with its `lang`, and the style sheet shows the one
// the page is in; here are the labels and hints, which have no element of their own, and the places' names and cards.
import type { Place } from "./data.ts";
import { KINDS, NAMES } from "./english.ts";

export type Lang = "tr" | "en";
let now: Lang = "tr";

/** [element, attributes, Turkish, English]. */
const LABELS: [string, string[], string, string][] = [
  ["#map", ["aria-label"], "Antalya haritası, Beydağları'ndan Kadriye'ye. Ok tuşlarıyla gezin, artı ve eksiyle yakınlaşın.", "Map of Antalya, from the Beydağları mountains to Kadriye. Move with the arrow keys, zoom with plus and minus."],
  ["#q", ["placeholder"], "Sokak, cami, otel ya da mekân ara", "Search streets and places"], ["#q", ["aria-label"], "Haritada ara", "Search the map"], ["#clear", ["aria-label"], "Aramayı temizle", "Clear the search"], ["#cardClose", ["aria-label"], "Kartı kapat", "Close the card"],
  ["#mini", ["aria-label"], "Mini harita", "Minimap"], [".tools", ["aria-label"], "Harita araçları", "Map tools"], ["#menu", ["aria-label"], "Harita araçları", "Map tools"], [".compass", ["title"], "Kuzey", "North"],
  ["#in", ["title", "aria-label"], "Yakınlaş (+)", "Zoom in (+)"], ["#out", ["title", "aria-label"], "Uzaklaş (−)", "Zoom out (−)"], ["#home", ["title", "aria-label"], "Kaleiçi'ne dön (H)", "Back to Kaleiçi (H)"], ["#pins", ["title", "aria-label"], "Simge yapılar (P)", "Landmarks (P)"], ["#play", ["title", "aria-label"], "Oyunlar", "Games"], ["#night", ["title", "aria-label"], "Gece (N)", "Night (N)"], ["#set", ["title", "aria-label"], "Ayarlar", "Settings"], ["#tiltClose", ["aria-label"], "Tilt-shift panelini kapat", "Close the tilt-shift panel"], ["#strength", ["aria-label"], "Tilt-shift yoğunluğu", "Tilt-shift strength"], ["#info", ["title", "aria-label"], "Hakkında", "About"],
  ["#hud", ["aria-label"], "Uçuş", "Flight"], ["#hangarOpen", ["title"], "Hangar: uçak ve renk", "Hangar: plane and colour"], ["#slower", ["title", "aria-label"], "Yavaşla (S)", "Slower (S)"], ["#faster", ["title", "aria-label"], "Hızlan (W)", "Faster (W)"], ["#fly", ["title"], "Bu noktadan uç (F)", "Fly from here (F)"], ["#stick", ["aria-label"], "Uçuş kolu", "Flight stick"],
  ["#tricks", ["aria-label"], "Hareketler", "Tricks"], ["#rollLeft", ["title", "aria-label"], "Sola takla (Q)", "Roll left (Q)"], ["#loop", ["title", "aria-label"], "Looping (boşluk)", "Loop (space)"], ["#rollRight", ["title", "aria-label"], "Sağa takla (E)", "Roll right (E)"],
  ["#race", ["title"], "Zamana karşı yarış (R)", "Race against the clock (R)"], ["#raceHud", ["aria-label"], "Yarış", "Race"], ["#garageOpen", ["title"], "Garaj: araba ve renk", "Garage: car and colour"], ["#garage", ["aria-label"], "Garaj", "Garage"], ["#sound", ["title", "aria-label"], "Ses (V)", "Sound (V)"], ["#again", ["title", "aria-label"], "Baştan başla (R)", "Restart (R)"], ["#circuit", ["aria-label"], "Pist", "Circuit"], ["#toRoutes", ["title", "aria-label"], "Rotalar ve ilk 10 (T)", "Circuits and top 10 (T)"], ["#boardClose", ["aria-label"], "Yarıştan çık", "Leave the race"], ["#readyClose", ["aria-label"], "İt dalaşından çık", "Leave the dogfight"],
  ["#duel", ["title"], "Savaş uçağıyla it dalaşı (G)", "Dogfight in a fighter (G)"], ["#duelHud", ["aria-label"], "İt dalaşı", "Dogfight"], ["#jetsOpen", ["title"], "Uçak ve renk", "Plane and colour"], ["#jets", ["aria-label"], "Savaş uçakları", "Fighters"], ["#duelSound", ["title", "aria-label"], "Ses (V)", "Sound (V)"], ["#trigger", ["aria-label"], "Silahlar", "Weapons"],
  ["#wheelPads", ["aria-label"], "Direksiyon", "Steering"], ["#padLeft", ["aria-label"], "Sola", "Left"], ["#padRight", ["aria-label"], "Sağa", "Right"], ["#pedals", ["aria-label"], "Pedallar", "Pedals"],
  ["#games", ["aria-label"], "Oyunlar", "Games"], ["#gamesClose", ["aria-label"], "Oyunları kapat", "Close the games"], ["#settings", ["aria-label"], "Ayarlar", "Settings"], ["#setClose", ["aria-label"], "Ayarları kapat", "Close the settings"], ["#about", ["aria-label"], "Hakkında", "About"],
];

export function speak(lang: Lang) {
  now = lang; document.documentElement.lang = lang;
  document.title = lang === "en" ? "tinyantalya · Isometric Antalya" : "tinyantalya · İzometrik Antalya";
  for (const [on, attributes, tr, en] of LABELS) for (const a of attributes) document.querySelector(on)!.setAttribute(a, lang === "en" ? en : tr);
}
/** For dates and numbers. */
export const tongue = () => (now === "en" ? "en-GB" : "tr-TR");
/** Minutes, seconds and hundredths. */
export const clock = (t: number) => `${Math.floor(t / 60)}:${((Math.floor(t * 100) / 100) % 60).toFixed(2).padStart(5, "0")}`.replace(".", say(",", "."));
export const say = (tr: string, en: string) => (now === "en" ? en : tr);
export const nameOf = (p: Place) => (now === "en" && NAMES[p.name]) || p.name;
export const kindOf = (p: Place) => (now === "en" && KINDS[p.kind]) || p.kind;
const texts: Partial<Record<Lang, Record<string, string[]>>> = {};
/** Fetches what the cards say in the language of the page. They are long, and nobody reads them at first: the map doesn't wait for them. */
export const learn = async () => { const l = now; texts[l] ??= (await (l === "en" ? import("./texts/en.ts") : import("./texts/tr.ts"))).default; };
/** A card's paragraphs; none until `learn` is through. */
export const textOf = (p: Place) => texts[now]?.[p.name] ?? [];
