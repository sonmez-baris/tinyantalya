// The fighters one can take into a dogfight (jets.ts), by name, in the greys they come in. They carry no country's marks.
import type { Stock } from "./chooser.ts";

export type JetId = "kaan" | "f16" | "f35";
export const JETS: Stock<JetId> = {
  kaan: { tr: "Kaan", en: "Kaan", own: 0xc6cfd6, note: { tr: "Dengeli, dayanıklı", en: "Balanced, sturdy" } },
  f16: { tr: "F-16", en: "F-16", own: 0xa3b0bb, note: { tr: "Çevik, hızlı, kırılgan", en: "Agile, fast, fragile" } },
  f35: { tr: "F-35", en: "F-35", own: 0x838c93, note: { tr: "Yavaş, geç kilitlenir", en: "Slow, hard to lock on to" } },
};
export const JET_IDS = Object.keys(JETS) as JetId[];
