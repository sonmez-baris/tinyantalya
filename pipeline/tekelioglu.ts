// TerraCity and Muratpasa's town hall with its square, side by side on Tekelioglu Caddesi: each in a file of tekelioglu/.
import { estate } from "./estate.ts";
import { here } from "./kundu/resort.ts";
import { seen } from "./soil.ts";
import { mall } from "./tekelioglu/mall.ts";
import { townhall } from "./tekelioglu/townhall.ts";
import { measured } from "./measured.ts";

const own = here(mall.zone) || here(townhall.zone), TREES: number[][] = own ? measured("tekelioglu-trees.json", []) : [], PICTURE = await seen("tekelioglu-ground.png", 5680, -500, 440, own);
export const tekelioglu = estate([mall, townhall], () => TREES, () => PICTURE);
