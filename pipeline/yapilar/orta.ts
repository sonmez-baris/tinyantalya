import type { Resort } from "../kundu/resort.ts";
import { aliPecen } from "./ali-pecen.ts";
import { anadoluLisesi } from "./anadolu-lisesi.ts";
import { asvYasam } from "./asv-yasam.ts";
import { ataturk } from "./ataturk-hastanesi.ts";
import { evcilmen } from "./evcilmen.ts";
import { parkAntalya } from "./park-antalya.ts";
import { sgk } from "./sgk.ts";

export const orta: Resort[] = [sgk, ataturk, asvYasam, anadoluLisesi, aliPecen, evcilmen, parkAntalya];
