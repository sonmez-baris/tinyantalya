// The planes one can fly (planes.ts), by name.
import { RED, type Stock, TEAL, YELLOW } from "./chooser.ts";

export type PlaneId = "seaplane" | "biplane" | "jet" | "airliner";
export const PLANES: Stock<PlaneId> = {
  seaplane: { tr: "Deniz uçağı", en: "Seaplane", own: 0xd4512f }, biplane: { tr: "Çift kanatlı", en: "Biplane", own: YELLOW }, jet: { tr: "Jet", en: "Jet", own: RED }, airliner: { tr: "Yolcu uçağı", en: "Airliner", own: TEAL },
};
