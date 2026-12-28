// The cars one can race (cars.ts), by name: ones that are on Turkey's streets today.
import { ORANGE, RED, type Stock, WHITE } from "./chooser.ts";

export type CarId = "t10x" | "t10f" | "clio" | "egea";
export const CARS: Stock<CarId> = {
  t10x: { tr: "Togg T10X", en: "Togg T10X", own: 0x2b6a94 }, t10f: { tr: "Togg T10F", en: "Togg T10F", own: RED }, clio: { tr: "Renault Clio", en: "Renault Clio", own: ORANGE }, egea: { tr: "Fiat Egea", en: "Fiat Egea", own: WHITE },
};
