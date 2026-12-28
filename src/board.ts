// What stands at the start of a race: which circuit, the ten fastest laps on it and the driver's own.
import { circuitPlan } from "./circuit.ts";
import { CARS } from "./garage.ts";
import { clock, say, tongue } from "./lang.ts";
import type { Lap } from "./laps.ts";
import type { Race } from "./race.ts";
import { ROUTES, type RouteId } from "./routes.ts";

const PLAN = 112;   // pixels the plan of a circuit may take

/** `chosen`: another circuit was picked. */
export function setupBoard(chosen: (route: RouteId) => void) {
  const panel = document.getElementById("board")!, list = document.getElementById("routes")!, top = document.getElementById("top")!, own = document.getElementById("own")!, begin = document.getElementById("begin")!;
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = "", kind = "") => { const e = document.createElement(tag); e.textContent = text; e.className = kind; return e; };
  let race: Race | null = null;
  list.addEventListener("change", e => chosen((e.target as HTMLInputElement).value as RouteId));

  const row = (place: string, { time, car, when }: Lap, last: boolean) => {
    const li = make("li", "", last ? "last" : "");
    li.append(make("b", place), make("span", clock(time), "time"), make("span", CARS[car].tr), make("time", new Date(when).toLocaleDateString(tongue(), { day: "numeric", month: "short" })));
    return li;
  };
  const fill = () => {
    if (!race) return;
    const { laps } = race, last = laps.last, km = (m: number) => (m / 1000).toLocaleString(tongue(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    list.replaceChildren(...race.courses.map(c => {
      const label = make("label"), input = make("input"), plan = make("canvas"), about = make("small", `${km(c.track.long)} km`), name = make("b", say(ROUTES[c.id].tr, ROUTES[c.id].en)), line = race!.lineOf(c);
      input.type = "radio"; input.name = "route"; input.value = c.id; input.checked = c.id === race!.route;
      label.append(input, plan, name, about); circuitPlan(plan, line, PLAN)(line[0]);
      return label;
    }));
    top.replaceChildren(...laps.top.map((l, i) => row(String(i + 1), l, l === last?.lap)));
    if (!laps.top.length) top.append(make("li", say("Bu rotada henüz tur atılmadı.", "No laps on this circuit yet."), "none"));
    own.replaceChildren(...[
      [say("Senin en iyi süren", "Your best time"), laps.best ? clock(laps.best.time) : "–"],
      ...(last ? [[say("Son turun", "Your last lap"), `${clock(last.lap.time)}${last.place ? ` · ${say(`${last.place}. sıra`, `#${last.place}`)}` : ` · ${say("ilk 10 dışında", "outside the top 10")}`}`]] : []),
    ].flatMap(([k, v]) => [make("dt", k), make("dd", v)]));
  };
  return {
    fill,
    get open() { return !panel.hidden; },
    show(r: Race | null) { const was = !panel.hidden; race = r; panel.hidden = !r; if (r) { fill(); (was ? list.querySelector<HTMLElement>("input:checked")! : begin).focus({ preventScroll: true }); } },
  };
}
