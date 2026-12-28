// The laps one can race (race.ts), all the way with the traffic but for one stretch. Ways of OpenStreetMap by their numbers, whole or from one of
// their nodes to another, or points in local metres.
import type { P } from "./geo.ts";

/** `line`: where the start line crosses the road. */
interface Circuit { lap: (number | [way: number, from: number, to: number] | P)[]; line: P }
/** By the names their files have (src/routes.ts). */
export const CIRCUITS: Record<string, Circuit> = {
  // clockwise round the woods of Akdeniz Üniversitesi: from its south gate north along 7. Cadde, across the campus to its east gate, down
  // Dumlupınar Bulvarı and along Atatürk Bulvarı to Pınarbaşı
  campus: { line: [-4769, -2122], lap: [
    205369457, 205369604, [1458168230, 13372981486, 4342645098], 436386811, 985631321, [127494302, 9108166106, 2153422639], 205369573, [963337310, 2153422626, 1340370109], 600969527, 119237293, 1184994833, 119237295, 436097483, 436386789, 1184994836,
  ] },
  // counter-clockwise through Konyaaltı: north-east along the beach on Akdeniz Bulvarı, up 600. Sokak, down Atatürk Bulvarı, at first on the
  // wrong side of it, and back to the sea by Gazi Mustafa Kemal Bulvarı. Where the boulevard parts round a car park it keeps to the sea side
  coast: { line: [-3735, -4788], lap: [
    [598497207, 5696145333, 5696145332], [599126131, 5696145332, 5700033008], 968503052, [599126134, 5700033011, 14385793189], [598497210, 14385793189, 2195701371], [598497211, 2195701371, 1790536697], [598497212, 1790536697, 3442987934], [552973146, 3442987934, 14131491900], [598497213, 14131491900, 2244875359],
    [-3354.5, -3777], [-3339.3, -3750.8], [-3328.5, -3733.9], [-3298, -3659.2], [-3288.5, -3621.5], [-3275, -3570.9], [598497213, 5696145325, 6863402975],
    732953410, [598497216, 9023920720, 5718211010], 598497218, [1319005660, 3441901078, 13255657766], [1444666937, 13255657766, 437375758], [1444666936, 437375758, 437375754], [123257893, 437375754, 207006510],
    [637243301, 207006510, 437375746], 637243299, 637240860, 1159373710, 205369478, 77488741, 514811473,
  ] },
};
const WAYS = new Set(Object.values(CIRCUITS).flatMap(c => c.lap.flatMap(s => (typeof s === "number" ? [s] : s.length === 3 ? [s[0]] : []))));
/** Nobody parks along them. */
export const raced = (id: number) => WAYS.has(id);
