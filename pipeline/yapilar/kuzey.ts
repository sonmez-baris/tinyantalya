import type { Resort } from "../kundu/resort.ts";
import { celebiMehmedCamii } from "./celebi-mehmed-camii.ts";
import { erdemBayazit } from "./erdem-bayazit.ts";
import { kepezBelediyesi } from "./kepez-belediyesi.ts";
import { kepezCokAmacli } from "./kepez-cok-amacli.ts";
import { kepezDevletHastanesi } from "./kepez-devlet-hastanesi.ts";
import { misirCarsisi } from "./misir-carsisi.ts";
import { turgutOzalSpor } from "./turgut-ozal-spor.ts";
import { varsakKepezpark } from "./varsak-kepezpark.ts";

export const kuzey: Resort[] = [kepezBelediyesi, erdemBayazit, kepezDevletHastanesi, turgutOzalSpor, varsakKepezpark, kepezCokAmacli, misirCarsisi, celebiMehmedCamii];
