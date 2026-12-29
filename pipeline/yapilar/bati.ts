import type { Resort } from "../kundu/resort.ts";
import { cezaevi } from "./cezaevi.ts";
import { kepezKaymakamlik } from "./kepez-kaymakamlik.ts";
import { kepezMem } from "./kepez-mem.ts";
import { memorial } from "./memorial.ts";
import { opet } from "./opet.ts";
import { mimarlik } from "./mimarlik.ts";
import { mimarSinan } from "./mimar-sinan.ts";
import { ofm } from "./ofm.ts";
import { sanayiCamii } from "./sanayi-camii.ts";
import { sanayiPark } from "./sanayi-park.ts";
import { sanayiSalon } from "./sanayi-salon.ts";
import { santral } from "./santral.ts";
import { uyarogluCamii } from "./uyaroglu-camii.ts";
import { vitale } from "./vitale.ts";

export const bati: Resort[] = [mimarSinan, kepezKaymakamlik, memorial, ofm, cezaevi, santral, sanayiCamii, uyarogluCamii, vitale, kepezMem, sanayiSalon, sanayiPark, opet, mimarlik];
