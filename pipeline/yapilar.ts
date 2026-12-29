// The big buildings people know the city by, wherever they stand: halls, malls, hospitals, town halls, schools. Each lies on grounds
// of its own, drawn by hand from end to end in a file of yapilar/, off satellite images and from the street; the lists go by district.
import { estate } from "./estate.ts";
import { here } from "./kundu/resort.ts";
import { measured } from "./measured.ts";
import { bati } from "./yapilar/bati.ts";
import { dogu } from "./yapilar/dogu.ts";
import { dokuma } from "./yapilar/dokuma.ts";
import { konyaalti } from "./yapilar/konyaalti.ts";
import { kuzey } from "./yapilar/kuzey.ts";
import { lara } from "./yapilar/lara.ts";
import { merkez } from "./yapilar/merkez.ts";
import { orta } from "./yapilar/orta.ts";

const ALL = [...dokuma, ...kuzey, ...bati, ...merkez, ...orta, ...lara, ...dogu, ...konyaalti];
/** Every crown satellites see on them: [x, y, radius]. */
const TREES = ALL.some(r => here(r.zone)) ? measured<number[][]>("yapilar-trees.json", []) : [];
export const yapilar = estate(ALL, () => TREES);
