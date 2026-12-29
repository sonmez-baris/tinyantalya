import type { Resort } from "../kundu/resort.ts";
import { antalyakoleji } from "./antalyakoleji-konyaalti.ts";
import { asat } from "./asat.ts";
import { emniyet } from "./emniyet.ts";
import { konyaaltihastanesi } from "./konyaaltihastanesi.ts";
import { kutuphane } from "./kutuphane.ts";
import { liman } from "./liman.ts";
import { okyanus } from "./okyanus.ts";
import { olimpos } from "./olimpos.ts";
import { terramanzara } from "./terramanzara.ts";

export const konyaalti: Resort[] = [emniyet, kutuphane, konyaaltihastanesi, olimpos, okyanus, asat, antalyakoleji, terramanzara, liman];
