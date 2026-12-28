// The circuits one can race on, by name; each has a file of its own (public/data/race, laid out by pipeline/circuit.ts).
export type RouteId = "campus" | "coast";
export const ROUTES: Record<RouteId, { tr: string; en: string }> = {
  campus: { tr: "Üniversite turu", en: "University loop" }, coast: { tr: "Konyaaltı sahil turu", en: "Konyaaltı seafront loop" },
};
export const ROUTE_IDS = Object.keys(ROUTES) as RouteId[];
