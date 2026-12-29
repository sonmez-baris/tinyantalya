import type { Resort } from "../kundu/resort.ts";
import { ambalajBlok } from "./ambalaj-blok.ts";
import { buyuksehir } from "./buyuksehir.ts";
import { doguGaraji, nekropol } from "./dogu-garaji.ts";
import { khanHotel } from "./khan-hotel.ts";
import { kirkAltiSokak } from "./kirk-alti-sokak.ts";
import { kulturSanat } from "./kultur-sanat.ts";
import { musellimCamii } from "./musellim-camii.ts";
import { kuyumcular } from "./kuyumcular.ts";
import { medstar } from "./medstar.ts";
import { opera } from "./opera.ts";
import { subasiIshani } from "./subasi-ishani.ts";
import { valilik } from "./valilik.ts";

export const merkez: Resort[] = [doguGaraji, nekropol, buyuksehir, opera, valilik, medstar, kuyumcular, subasiIshani, kirkAltiSokak, khanHotel, kulturSanat, musellimCamii, ambalajBlok];
