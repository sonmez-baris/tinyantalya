import type { Resort } from "../kundu/resort.ts";
import { buyuksehir } from "./buyuksehir.ts";
import { doguGaraji, nekropol } from "./dogu-garaji.ts";
import { kuyumcular } from "./kuyumcular.ts";
import { medstar } from "./medstar.ts";
import { opera } from "./opera.ts";
import { valilik } from "./valilik.ts";

export const merkez: Resort[] = [doguGaraji, nekropol, buyuksehir, opera, valilik, medstar, kuyumcular];
