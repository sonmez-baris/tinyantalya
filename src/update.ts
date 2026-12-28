// A page can stay open for days. When a newer version of the site is out, a notice says what is new, and the only way on is to load it.
import { NEWS } from "./news.ts";

declare const __VERSION__: string;   // of what this page runs (vite.config.ts)
/** version.json, which is published along with the site. */
interface Latest { id: string; news: typeof NEWS }

const EVERY = 5 * 60_000, SHOWN = 4;
const SETTLE = 90_000;   // until every server has the new version: before, one could be sent for it and be given half of each

/** `busy`: in the middle of a game, which the notice lets end first. */
export function watchVersion(busy: () => boolean) {
  const sheet = document.getElementById("update") as HTMLDialogElement;
  let found = false;
  const show = () => { if (busy()) setTimeout(show, 1000); else sheet.showModal(); };
  const look = async () => {
    if (found || document.hidden) return;
    const res = await fetch("./version.json", { cache: "no-store" }).catch(() => null);
    if (!res?.ok || found) return;   // no connection: there will be a next time
    const { id, news } = await res.json() as Latest;
    if (id === __VERSION__) return;
    found = true;
    const added = news.slice(0, Math.max(0, news.length - NEWS.length)), lines = added.length ? added.slice(0, SHOWN) : [{ tr: "Düzeltmeler ve iyileştirmeler.", en: "Fixes and improvements." }];
    document.getElementById("updateNews")!.replaceChildren(...lines.map(n => { const li = document.createElement("li"); li.append(...(["tr", "en"] as const).map(lang => Object.assign(document.createElement("span"), { lang, textContent: n[lang] }))); return li; }));
    setTimeout(show, SETTLE);
  };
  sheet.onclose = show;   // Escape closes it in some browsers
  document.getElementById("updateNow")!.onclick = () => location.reload();   // the place on the map is in the address
  setInterval(look, EVERY);
  document.addEventListener("visibilitychange", look);
  addEventListener("vite:preloadError", look);   // a part of the old version that is no longer there
}
