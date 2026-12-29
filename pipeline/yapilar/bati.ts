import type { Resort } from "../kundu/resort.ts";
import { cezaevi } from "./cezaevi.ts";
import { kepezKaymakamlik } from "./kepez-kaymakamlik.ts";
import { memorial } from "./memorial.ts";
import { mimarSinan } from "./mimar-sinan.ts";
import { ofm } from "./ofm.ts";
import { sanayiCamii } from "./sanayi-camii.ts";
import { santral } from "./santral.ts";
import { uyarogluCamii } from "./uyaroglu-camii.ts";

export const bati: Resort[] = [mimarSinan, kepezKaymakamlik, memorial, ofm, cezaevi, santral, sanayiCamii, uyarogluCamii];
