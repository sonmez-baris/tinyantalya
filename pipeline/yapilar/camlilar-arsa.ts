// The bare plot north of Çamlılar Plaza, between Kızılırmak Caddesi, 1054 Sokak and the motor dealer's house: earth the mower has
// swept in arcs, rough grass beyond the wall that runs across it, the thicket grown along the wall, a low wall on 1054 Sokak. Off the
// satellite picture of 2026.
import { ccw, plan } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { arc, type Resort } from "../kundu/resort.ts";
import { C } from "../shapes.ts";

/** Read off the satellite picture enlarged to 17.7 pixels to the metre. */
const { at, plot } = plan(-55.5, 2225.5, 17.71);
/** Its south edge is the plaza's north, point for point. */
const zone = ccw([[-36.6, 2170], [-14, 2171], [3, 2178], [20.5, 2187], [25.8, 2187.5], [-11.2, 2273.4], [-54.1, 2245.4], [-64.5, 2238.7], [-58.6, 2227.8], [-51, 2212], [-45.5, 2198.5]]);
/** The wall across it, and the low one on 1054 Sokak. */
const ACROSS: P[] = [at(232, 380), at(620, 268), at(1060, 40)], STREET: P[] = [[24.9, 2189.6], [-10.4, 2271.6]];

export const camlilarArsa: Resort = {
  name: "Camlilar Plaza arsasi", zone,
  edges: [{ l: ACROSS.slice(0, 2), kind: "wall", h: 1.9, c: 0xd6d0c2, w: 0.3 }, { l: STREET, kind: "wall", h: 1, c: 0xbdb3a2, w: 0.3 }],
  tree: (_x, _y, r) => (r < 1.6 ? "bush" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.EARTH);
    // rough grass north of the wall and in the corner by the street
    paint(ccw([...ACROSS, at(1140, -20), at(1100, -760), at(0, -250), at(0, 60)]).map((q): P => [Math.min(q[0], 41.8 - (q[1] - 2150.15) * 0.43), q[1]]), C.MAQUIS);
    paint(plot(1040, 240, 1225, 180, 1370, 600, 1230, 620, 1080, 420), C.MAQUIS);
    // the mower's swathes: broken arcs of dry stubble swinging across the earth
    for (const [k, r] of [6, 9, 11.5, 14, 17, 19.5, 22].entries()) { const q = arc(at(760, 640), r, 55, 195, 28); for (let i = 0; i + 1 < q.length; i++) if (hash(k, i, 9206) < 0.62 && q[i][1] > 2180 && q[i][1] < 2212) way([q[i], q[i + 1]], 0.7 + hash(k, i, 9207), C.GROVE); }
  },

  shapes({ bush, tree, heightAt }) {
    // the thicket along the wall
    walk(ACROSS.slice(1), 2.4, 1, (x, y, _dx, _dy, a) => { const k = Math.round(a), q: P = [x + (hash(k, 9201) - 0.5) * 3, y - 1 + (hash(k, 9202) - 0.5) * 2.5]; if (hash(k, 9203) < 0.55) tree(q, 1.7 + hash(k, 9204), "leaf", 9210 + k); else bush(q[0], q[1], 1 + hash(k, 9205), 9240 + k); });
    for (const [x, y] of [[300, 372], [420, 330], [500, 295], [130, 620], [180, 700], [470, 590]]) { const q = at(x, y); bush(q[0], q[1], 0.7, x, heightAt(...q)); }
  },
};
