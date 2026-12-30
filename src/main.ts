import { Application, Container } from "pixi.js";
import { Clouds } from "./clouds.ts";
import { known, setupChooser } from "./chooser.ts";
import type { Dogfight, Mode } from "./dogfight.ts";
import { type JetId, JETS } from "./hardstand.ts";
import { radar } from "./radar.ts";
import { circuitPlan } from "./circuit.ts";
import { Ahead } from "./ahead.ts";
import { setupBoard } from "./board.ts";
import { bitmap, mapFile, type MapData, type Place } from "./data.ts";
import { Falls } from "./falls.ts";
import type { Trick } from "./craft.ts";
import type { Flight } from "./flight.ts";
import { type CarId, CARS } from "./garage.ts";
import { type PlaneId, PLANES } from "./hangar.ts";
import { clock, kindOf, type Lang, learn, nameOf, say, speak, textOf } from "./lang.ts";
import { loadRoutes } from "./lanes.ts";
import { Pace } from "./pace.ts";
import { Life } from "./life.ts";
import type { Race } from "./race.ts";
import { Relief } from "./relief.ts";
import { Rides } from "./rides.ts";
import { ROUTE_IDS, type RouteId } from "./routes.ts";
import { fold, setupSearch } from "./search.ts";
import { type Area, TileLayer } from "./tiles.ts";
import { TiltShift } from "./tiltshift.ts";
import { watchVersion } from "./update.ts";
import { Waves } from "./waves.ts";
import { Wheel } from "./wheel.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const MAX = 3, NIGHT = [98, 118, 196], CLOUDS = [62, 76, 132];   // what the night leaves of the colours, on the ground and on the clouds
const CLOSE = 0.3, NEAR = 0.6;   // the furthest one sees the map from while flying, and while racing
const STEERED = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"]);   // the keys of a plane, and of a car
const TRICKS: Record<string, Trick> = { ArrowLeft: "left", ArrowRight: "right", " ": "loop" };   // what the buttons for these keys do when they are pressed with a key and cannot be held
const FIRST = [21504, 6218];   // the zero point of the first drawing: positions in links are measured as if it were still there

/** What was chosen in the settings, kept from one visit to the next. `judged`: whether this computer keeps up with the blur has been found out, or the blur was chosen by hand. `amount`: how strong the blur is, in percent. */
interface Settings { mini: boolean; tilt: boolean; amount: number; judged: boolean; crash: boolean; sound: boolean; lang: Lang; plane: PlaneId; colour: number | null; car: CarId; paint: number | null; route: RouteId; jet: JetId; livery: number | null; fight: Mode }
const STORE = "tinyantalya";
function remembered(): Settings {
  const plain: Settings = { mini: true, tilt: true, amount: 25, judged: false, crash: true, sound: true, lang: "tr", plane: "seaplane", colour: null, car: "t10x", paint: null, route: "campus", jet: "kaan", livery: null, fight: "normal" };
  try { const s = { ...plain, ...JSON.parse(localStorage.getItem(STORE) ?? "{}") as Partial<Settings> }; if (!known(PLANES, { id: s.plane, colour: s.colour })) Object.assign(s, { plane: plain.plane, colour: null }); if (!known(CARS, { id: s.car, colour: s.paint })) Object.assign(s, { car: plain.car, paint: null }); if (!known(JETS, { id: s.jet, colour: s.livery })) Object.assign(s, { jet: plain.jet, livery: null }); if (!ROUTE_IDS.includes(s.route)) s.route = plain.route; return s; } catch { return plain; }   // a browser may forbid storage
}

async function start() {
  const host = $("map"), app = new Application();
  const drawing = fetch(mapFile("map.json")).then(res => { if (!res.ok) throw new Error(`map.json: ${res.status}`); return res.json() as Promise<MapData>; });
  const [map] = await Promise.all([drawing, app.init({ resizeTo: window, backgroundAlpha: 0, antialias: false, autoStart: false, autoDensity: true, resolution: Math.min(2, devicePixelRatio || 1), preference: "webgl" })]);
  host.append(app.canvas);

  let dirty = true;
  const touch = () => { dirty = true; };
  app.canvas.addEventListener("webglcontextrestored", () => { for (const wait of [0, 200, 1000]) setTimeout(touch, wait); });   // phones take the graphics away from a page nobody looks at, and give them back empty; the first picture after that may be lost
  const world = new Container(), fronts = new Set(map.fronts);
  const kindAt = (rows: string, level: number, k: string) => { const [x, y] = k.split("_"); return rows[Number(y) * Math.ceil(map.w / (map.tile * 2 ** level)) + Number(x)]; };
  const day = new TileLayer(map, (l, k) => { const c = kindAt(map.day[l], l, k); return c === "." ? null : `day/${l}/${c === "~" ? "sea" : k}.webp`; }, touch);
  const front = new TileLayer(map, (l, k) => l === 0 && fronts.has(k) ? `front/${k}.webp` : null, touch);
  const lights = new TileLayer(map, (l, k) => (kindAt(map.night[l], l, k) === "#" ? `night/${l}/${k}.webp` : null), touch, "add");
  const clouds = new Clouds(map), ahead = new Ahead();
  let looked: [Area, number] | null = null;   // what is on the screen, and at which level
  const lit = new Container(), shining = new Container();   // everything the night darkens, and what the wheel adds to its lights
  lit.addChild(day.view);
  const air = new Container();   // the plane, while someone flies it
  world.addChild(lit, lights.view, shining, air, clouds.view);
  // the map comes first; what lies over it and what moves on it once it is on the screen, or has kept one waiting for long
  const { promise: shown, resolve: arrived } = Promise.withResolvers<void>();
  setTimeout(arrived, 5000);
  let scene: { life: Life; waves: Waves; falls: Falls; wheel: Wheel; rides: Rides; smoothed: TileLayer } | null = null;
  const covered = shown.then(async () => { await clouds.paint(); lit.addChildAt(clouds.fill([0, 0, map.w, 0, map.w, map.h, 0, map.h]), 0); touch(); });
  const moving = covered.then(async () => {
    const [life, waves, falls, wheel, rides] = await Promise.all([Life.load(map, app.renderer), Waves.load(map), Falls.load(map), Wheel.load(map), Rides.load(map)]);
    const smoothed = new TileLayer(map, (l, k) => l === 0 && waves.patches.has(k) ? `waves/${k}.webp` : null, touch);   // covers the breakers drawn on the sea: these ones move
    lit.addChild(smoothed.view, life.traffic, front.view, falls.ground, rides.ground, waves.view, falls.view, life.water, wheel.view); shining.addChild(wheel.glow, rides.glow); world.addChildAt(rides.over, world.getChildIndex(shining));
    void loadRoutes(map.squash).then(r => life.open(r)).catch((e: unknown) => console.error(e));
    scene = { life, waves, falls, wheel, rides, smoothed }; touch(); return life;
  });
  moving.catch((e: unknown) => console.error(e));   // a map where nothing moves is still a map
  app.stage.addChild(world);
  const lens = new TiltShift(app.stage, app.screen);

  // ---- the view: the map pixel at the screen's centre, and screen pixels per map pixel -------------------
  const view = { x: 0, y: 0, s: 1 };
  let goal: { x: number; y: number; s: number } | null = null;   // flying there
  let glide: { vx: number; vy: number } | null = null;
  const least = () => Math.max(0.1 / 3.375, innerWidth / 45560, innerHeight / 32060);   // the middle of the city at a time, on any screen; the minimap has the whole
  const clamp = (v: typeof view) => {
    v.s = Math.min(MAX, Math.max(least(), v.s));
    const [dx, dy] = clouds.way(v.x, v.y); v.x += dx; v.y += dy;   // the middle of the screen stays off the clouds, and only that: asked of its sides too, the view would hang wherever the map is narrower than the screen
    return v;
  };
  let plane: Flight | null = null, race: Race | null = null, duel: Dogfight | null = null;   // in the air, on the circuit, or in a fight
  let airborne = false, racing = false, fighting = false;   // or about to be
  const fly = (x: number, y: number, s: number) => { if (racing || fighting || (airborne && !plane)) return; glide = null; if (plane) { plane.put(x, y); touch(); return; } goal = clamp({ x, y, s }); if (calm.matches) { Object.assign(view, goal); goal = null; } touch(); };
  const zoomAt = (px: number, py: number, k: number) => {
    goal = null; glide = null;
    const dx = px - innerWidth / 2, dy = py - innerHeight / 2, x = view.x + dx / view.s, y = view.y + dy / view.s;
    view.s = Math.min(MAX, Math.max(race ? NEAR : plane || duel ? CLOSE : least(), view.s * k)); view.x = x - dx / view.s; view.y = y - dy / view.s;
    clamp(view); touch();
  };
  const zoomStep = (k: number) => { if (plane || race || duel) { zoomAt(innerWidth / 2, innerHeight / 2, k); return; } const v = goal ?? view; fly(v.x, v.y, v.s * k); };
  const harbour = () => ({ x: map.zero[0] - 846, y: map.zero[1] - 40, s: Math.min(1, Math.max(innerWidth, innerHeight) / 2600) });
  const home = () => { const { x, y, s } = harbour(); fly(x, y, s); };
  /** What a landmark is called in a link to it, and the one the address names. */
  const slug = (p: Place) => fold(p.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), linked = () => map.marks.find(p => `#${slug(p)}` === location.hash);
  const hash = location.hash.slice(1).split(",").map(Number), first = linked();
  Object.assign(view, first ? { x: first.x, y: first.y, s: first.zoom ?? 1.5 } : hash.length === 3 && hash.every(Number.isFinite) ? { x: hash[0] + map.zero[0] - FIRST[0], y: hash[1] + map.zero[1] - FIRST[1], s: hash[2] } : harbour());
  clamp(view);

  // ---- pointers -----------------------------------------------------------------------------------------
  const fingers = new Map<number, { x: number; y: number }>();
  let last = 0, vx = 0, vy = 0;
  host.addEventListener("pointerdown", e => {
    if (e.button > 1 || ((plane || race || duel) && !fingers.size && e.pointerType === "mouse")) return;   // the plane or the car leads the view
    host.setPointerCapture(e.pointerId); host.focus({ preventScroll: true }); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    goal = null; glide = null; vx = vy = 0; last = e.timeStamp; host.classList.add("dragging");
  });
  host.addEventListener("pointermove", e => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (fingers.size === 2) {
      const o = [...fingers].find(([k]) => k !== e.pointerId)![1], was = Math.hypot(f.x - o.x, f.y - o.y), now = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      view.x -= dx / 2 / view.s; view.y -= dy / 2 / view.s;
      if (was > 10) zoomAt((e.clientX + o.x) / 2, (e.clientY + o.y) / 2, now / was);
    } else if (fingers.size === 1) {
      view.x -= dx / view.s; view.y -= dy / view.s;
      const dt = Math.max(1, e.timeStamp - last); vx = vx * 0.6 + (dx / dt) * 0.4; vy = vy * 0.6 + (dy / dt) * 0.4; last = e.timeStamp;
    }
    f.x = e.clientX; f.y = e.clientY; clamp(view); touch();
  });
  const lift = (e: PointerEvent) => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    host.classList.remove("dragging");
    if (!calm.matches && e.timeStamp - last < 60 && Math.hypot(vx, vy) > 0.15) { const k = Math.min(1, 2.5 / Math.hypot(vx, vy)); glide = { vx: vx * k, vy: vy * k }; touch(); }
  };
  host.addEventListener("pointerup", lift); host.addEventListener("pointercancel", lift);
  host.addEventListener("wheel", e => {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 18 : 1;
    zoomAt(e.clientX, e.clientY, Math.exp(-Math.max(-160, Math.min(160, e.deltaY * unit)) * (e.ctrlKey ? 0.01 : 0.0022)));
  }, { passive: false });
  host.addEventListener("dblclick", e => { if (plane || race || duel) return; const x = view.x + (e.clientX - innerWidth / 2) / view.s, y = view.y + (e.clientY - innerHeight / 2) / view.s; fly(x, y, view.s * 1.8); });

  // ---- controls -----------------------------------------------------------------------------------------
  let night = 0, dark = false;
  let relief: Promise<Relief> | null = null, flight: Promise<Flight> | null = null, circuit: Promise<Race> | null = null, arena: Promise<Dogfight> | null = null;   // loaded once, the first time
  const land3d = () => (relief ??= Relief.load(map, k => kindAt(map.day[0], 0, k) ?? "."));
  const coarse = () => matchMedia("(pointer: coarse)").matches;
  let round = 0;   // counts every game begun or left: what was being loaded for an earlier one comes too late
  const over = () => { round++; clamp(view); touch(); void relief?.then(r => { if (!airborne && !racing && !fighting) r.clear(); }, () => {}); };
  const hands = { turn: 0, climb: 0 };   // what the stick asks for; the keys are in `held`
  const others = $("others");   // the signs over the rivals one doesn't aim at
  const takeOff = async (from: { x: number; y: number } = view) => {
    if (airborne) return;
    if (racing) quit(); if (fighting) leave();
    airborne = true; const mine = ++round; goal = null; glide = null; $("card").hidden = true; side(null); menu(false);
    document.body.classList.add("flying"); $("hud").hidden = false; $("stick").hidden = $("tricks").hidden = !coarse(); host.focus({ preventScroll: true });
    try {
      const f = await (flight ??= Promise.all([import("./flight.ts"), land3d(), moving]).then(([m, lie, life]) => new m.Flight(lie, flown(), (x, y) => life.wet(x, y))));
      await f.start(from.x, from.y);
      if (mine !== round) return;
      glide = null; lit.addChild(f.craft.shadow); air.addChild(f.craft.view); plane = f; hangar.fill();
    } catch (e) { console.error(e); relief = flight = null; if (mine === round) land(); }
  };
  const land = () => {
    airborne = false; hangar.show(false); plane?.craft.shadow.removeFromParent(); plane = null; air.removeChildren();
    document.body.classList.remove("flying"); $("hud").hidden = $("stick").hidden = $("tricks").hidden = $("warn").hidden = true; over();
  };
  let plan: ReturnType<typeof circuitPlan>;
  /** The figures and pedals of a race under way, or the board before it. */
  const underWay = (on: boolean) => { for (const id of ["raceHud", "circuitMap"]) $(id).hidden = !on; $("wheelPads").hidden = $("pedals").hidden = !on || !coarse(); };
  const toRace = async () => {
    if (racing) { if (board.open) begin(); else race?.start(); return; }
    if (airborne) land(); if (fighting) leave();
    racing = true; const mine = ++round; goal = null; glide = null; $("card").hidden = true; side(null); menu(false); held.clear();
    document.body.classList.add("racing");
    try {
      const r = await (circuit ??= Promise.all([import("./race.ts"), land3d(), moving]).then(([m, lie]) => m.Race.load(lie, settings.route, driven())));
      await r.ready();
      if (mine !== round) return;
      glide = null; view.s = innerWidth < 760 ? 0.9 : 1.25; lit.addChild(r.ground); air.addChild(r.view); race = r; toBoard();
    } catch (e) { console.error(e); relief = circuit = null; if (mine === round) quit(); }
  };
  /** To the start of the circuit chosen, where one may choose another. */
  const toBoard = () => {
    if (!race) return;
    race.sound = false; race.choose(settings.route); if (scene) scene.life.closed = race.closed; garage.show(false); underWay(false); held.clear(); board.show(race);
  };
  const begin = () => {
    if (!race) return;
    board.show(null); underWay(true); plan = circuitPlan($<HTMLCanvasElement>("circuit"), race.lineOf(race.courses.find(c => c.id === race!.route)!));
    race.sound = settings.sound; race.start(); garage.fill(); host.focus({ preventScroll: true });
  };
  const quit = () => {
    racing = false; garage.show(false); board.show(null); underWay(false); if (race) { race.sound = false; race.ground.removeFromParent(); race = null; } air.removeChildren(); if (scene) scene.life.closed = null; held.clear();
    document.body.classList.remove("racing"); $("call").hidden = true; over();
  };
  /** To the old harbour, where one circles alone and chooses a plane. */
  const toDuel = async () => {
    if (fighting) { if (choosing()) engage(); return; }
    if (airborne) land(); if (racing) quit();
    fighting = true; const mine = ++round; tapped.clear(); goal = null; glide = null; $("card").hidden = true; side(null); menu(false); held.clear();
    document.body.classList.add("fighting");
    try {
      const d = await (arena ??= Promise.all([import("./dogfight.ts"), land3d(), moving]).then(([m, lie, life]) => new m.Dogfight(lie, armed(), (x, y) => life.wet(x, y))));
      await d.start(map.zero[0] - 1500, map.zero[1] + 560);
      if (mine !== round) return;
      glide = null; view.s = innerWidth < 760 ? 0.5 : 0.72; lit.addChild(d.ground); air.addChild(d.view); duel = d;
      $("ready").hidden = false; squadron.show(true); $("engage").focus({ preventScroll: true });
    } catch (e) { console.error(e); relief = arena = null; if (mine === round) leave(); }
  };
  const choosing = () => !$("ready").hidden;
  /** The fight itself; it goes wherever the two of them take it. */
  const engage = () => {
    if (!duel) return;
    $("ready").hidden = true; squadron.show(false); held.clear(); tapped.clear();
    for (const id of ["duelHud", "radarBox"]) $(id).hidden = false;
    $("stick").hidden = $("tricks").hidden = $("trigger").hidden = !coarse();
    $("sortieBox").hidden = settings.fight === "normal";
    duel.sound = settings.sound; duel.begin(settings.fight); jets.fill(); host.focus({ preventScroll: true });
  };
  const leave = () => {
    fighting = false; jets.show(false); squadron.show(false); if (duel) { duel.sound = false; duel.ground.removeFromParent(); duel = null; } air.removeChildren(); held.clear();
    others.replaceChildren(); document.body.classList.remove("fighting"); for (const id of ["ready", "duelHud", "radarBox", "stick", "tricks", "trigger", "foe", "threat", "warn", "call"]) $(id).hidden = true; over();
  };
  const setNight = (on: boolean) => { dark = on; $("night").setAttribute("aria-pressed", String(on)); document.documentElement.dataset.theme = on ? "dark" : "light"; touch(); };
  if (matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.dataset.theme = "light";   // the map opens in daylight
  const settings = remembered();
  let blur = Number(settings.tilt), open: Place | null = null;   // whose card is open
  const names = () => {
    for (const { p, b } of marks) { b.setAttribute("aria-label", nameOf(p)); b.firstChild!.textContent = nameOf(p); }
    if (open) { $("cardKind").textContent = kindOf(open); $("cardName").textContent = nameOf(open); $("cardText").replaceChildren(...textOf(open).map(t => { const e = document.createElement("p"); e.textContent = t; return e; })); }
    offer();
  };
  const offer = (copied = false) => { $("cardLink").querySelector("use")!.setAttribute("href", copied ? "#i-check" : "#i-link"); $("cardLink").querySelector("span")!.textContent = copied ? say("Kopyalandı", "Copied") : say("Linki kopyala", "Copy link"); };
  const read = () => learn().then(names, (e: unknown) => console.error(e));
  const apply = (change: Partial<Settings> = {}) => {
    Object.assign(settings, change);
    try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch { /* chosen for this visit only */ }
    $("minimap").hidden = !settings.mini;
    for (const [name, value] of [["mini", settings.mini ? "on" : "off"], ["tilt", settings.tilt ? "on" : "off"], ["crash", settings.crash ? "on" : "off"], ["sound", settings.sound ? "on" : "off"], ["lang", settings.lang], ["fight", settings.fight]]) document.querySelector<HTMLInputElement>(`:is(.settings, #modes) input[name="${name}"][value="${value}"]`)!.checked = true;
    { const s = $("strength") as HTMLInputElement; s.value = String(settings.amount); s.style.setProperty("--at", String((settings.amount - Number(s.min)) / (Number(s.max) - Number(s.min)))); }
    for (const id of ["sound", "duelSound"]) { $(id).setAttribute("aria-pressed", String(settings.sound)); $(id).querySelector("use")!.setAttribute("href", settings.sound ? "#i-sound" : "#i-mute"); }
    if (duel) duel.sound = settings.sound && !choosing() && !jets.open; if (race) race.sound = settings.sound && !board.open;
    if (document.documentElement.lang !== settings.lang) { speak(settings.lang); names(); board.fill(); void read(); }
    touch();
  };
  $("settings").addEventListener("change", e => { const { name, value } = e.target as HTMLInputElement; apply(name === "lang" ? { lang: value as Lang } : { [name]: value === "on" }); });
  $("modes").addEventListener("change", e => apply({ fight: (e.target as HTMLInputElement).value as Mode }));
  $("tilt").addEventListener("input", e => { const { type, value } = e.target as HTMLInputElement; apply({ judged: true, ...(type === "range" ? { tilt: true, amount: Number(value) } : { tilt: value === "on" }) }); });   // who sets its strength wants to see it
  const flown = () => ({ id: settings.plane, colour: settings.colour }), driven = () => ({ id: settings.car, colour: settings.paint }), armed = () => ({ id: settings.jet, colour: settings.livery });
  const hangar = setupChooser("hangar", PLANES, flown, p => { apply({ plane: p.id, colour: p.colour }); hangar.fill(); void flight?.then(f => f.wear(p), () => {}); }, (id, colour, wide, high) => plane?.portrait(id, colour, wide, high, app.renderer));
  const board = setupBoard(route => { apply({ route }); toBoard(); });
  const garage = setupChooser("garage", CARS, driven, p => { apply({ car: p.id, paint: p.colour }); garage.fill(); void circuit?.then(r => r.wear(p), () => {}); }, (id, colour, wide, high) => race?.portrait(id, colour, wide, high, app.renderer));
  // the fighters are chosen before the fight, and may be changed in it
  const [squadron, jets] = ["squadron", "jets"].map(name => setupChooser(name, JETS, armed, p => { apply({ jet: p.id, livery: p.colour }); squadron.fill(); jets.fill(); void arena?.then(d => d.wear(p), () => {}); }, (id, colour, wide, high) => duel?.portrait(id, colour, wide, high, app.renderer)));
  const pins = (on: boolean) => { $("pins").setAttribute("aria-pressed", String(on)); $("marks").hidden = !on; };
  const side = (which: "games" | "about" | "tilt" | "settings" | null) => { for (const [panel, button] of [["games", "play"], ["about", "info"], ["tilt", "lens"], ["settings", "set"]]) { $(panel).hidden = panel !== which; $(button).setAttribute("aria-expanded", String(panel === which)); } };   // one at a time
  /** On a phone the tools are folded away behind a button. */
  const menu = (on: boolean) => $("menu").setAttribute("aria-expanded", String(on)), unfolded = () => $("menu").getAttribute("aria-expanded") === "true";
  $("menu").onclick = () => { if (unfolded()) side(null); menu(!unfolded()); };
  addEventListener("pointerdown", e => { if (unfolded() && !(e.target as Element).closest("#menu, #tools, .side")) { side(null); menu(false); } }, true);
  $("in").onclick = () => zoomStep(1.6); $("out").onclick = () => zoomStep(1 / 1.6); $("home").onclick = home;
  $("night").onclick = () => setNight(!dark); $("pins").onclick = () => pins(!!$("marks").hidden); $("info").onclick = () => side($("about").hidden ? "about" : null); $("lens").onclick = () => side($("tilt").hidden ? "tilt" : null); $("tiltClose").onclick = () => { side(null); $("lens").focus(); }; $("set").onclick = () => side($("settings").hidden ? "settings" : null); $("setClose").onclick = () => { side(null); $("set").focus(); }; $("play").onclick = () => side($("games").hidden ? "games" : null); $("gamesClose").onclick = () => { side(null); $("play").focus(); };
  $("night").addEventListener("pointerenter", () => { if (!dark && looked) ahead.want(lights.ahead(...looked, false)); });   // about to be wanted
  $("cardClose").onclick = () => { $("card").hidden = true; };
  $("fly").onclick = () => { side(null); void takeOff(); }; $("land").onclick = land;
  $("race").onclick = () => { side(null); if (!racing) void toRace(); }; $("quit").onclick = $("boardClose").onclick = quit; $("begin").onclick = begin; $("toRoutes").onclick = toBoard; $("again").onclick = () => race?.start(); $("sound").onclick = $("duelSound").onclick = () => apply({ sound: !settings.sound });
  $("duel").onclick = () => { side(null); void toDuel(); }; $("leave").onclick = $("readyClose").onclick = leave; $("engage").onclick = engage;
  addEventListener("click", e => { if ((airborne || racing || fighting) && e.detail && (e.target as Element).closest("button, label")) host.focus({ preventScroll: true }); }, true);   // pressed with a pointer: the keys fly on
  for (const [id, key] of [["slower", "s"], ["faster", "w"], ["rollLeft", "ArrowLeft"], ["loop", " "], ["rollRight", "ArrowRight"]]) { $(id).addEventListener("pointerdown", () => { held.add(key); if (key === " ") plane?.craft.trick("loop"); }); for (const end of ["pointerup", "pointerleave", "pointercancel"]) $(id).addEventListener(end, () => held.delete(key)); $(id).addEventListener("click", e => { const craft = plane?.craft ?? duel?.me; if (e.detail || !craft) return; if (TRICKS[key]) craft.trick(TRICKS[key]); else craft.speed *= key === "w" ? 1.15 : 1 / 1.15; }); }   // held down, or pressed with a key
  for (const [id, key] of [["padLeft", "ArrowLeft"], ["padRight", "ArrowRight"], ["padGas", "ArrowUp"], ["padBrake", "ArrowDown"], ["padSlide", " "], ["padFire", " "]]) { $(id).addEventListener("pointerdown", () => held.add(key)); for (const end of ["pointerup", "pointerleave", "pointercancel"]) $(id).addEventListener(end, () => held.delete(key)); }
  for (const [id, key] of [["padMissile", "e"], ["padFlare", "q"]]) $(id).addEventListener("pointerdown", () => tapped.add(key));
  const stick = $("stick"), knob = stick.firstElementChild as HTMLElement;
  const push = (e: PointerEvent) => {
    const r = stick.getBoundingClientRect(), reach = r.width / 2, x = (e.clientX - r.left) / reach - 1, y = (e.clientY - r.top) / reach - 1, far = Math.max(1, Math.hypot(x, y));
    hands.turn = x / far; hands.climb = -y / far; knob.style.transform = `translate(${(x / far) * reach * 0.6}px, ${(y / far) * reach * 0.6}px)`;
  };
  stick.addEventListener("pointerdown", e => { stick.setPointerCapture(e.pointerId); push(e); });
  stick.addEventListener("pointermove", e => { if (stick.hasPointerCapture(e.pointerId)) push(e); });
  for (const end of ["pointerup", "pointercancel"] as const) stick.addEventListener(end, () => { hands.turn = hands.climb = 0; knob.style.transform = ""; });
  const held = new Set<string>(), tapped = new Set<string>();   // keys that are down, and those that have been pressed since the last look
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]") || (e.target instanceof HTMLInputElement && (e.target.type === "text" || e.key.startsWith("Arrow")))) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (racing && !board.open && (STEERED.has(key) || (key === " " && !(e.target as Element).closest("button, input")))) { held.add(key); e.preventDefault(); }
    else if (fighting && !choosing() && (key === "e" || key === "q")) { if (!e.repeat) tapped.add(key); }
    else if (fighting && !choosing() && (STEERED.has(key) || (key === " " && !(e.target as Element).closest("button, input")))) { held.add(key); e.preventDefault(); }
    else if (airborne && (STEERED.has(key) || (key === " " && !(e.target as Element).closest("button, input")))) { held.add(key); if (key === " ") plane?.craft.trick("loop"); e.preventDefault(); }
    else if (e.key.startsWith("Arrow")) { held.add(e.key); goal = null; glide = null; touch(); e.preventDefault(); }
    else if (e.key === "+" || e.key === "=") zoomStep(1.6); else if (e.key === "-") zoomStep(1 / 1.6);
    else if (e.key === "f") { if (airborne) land(); else if (!fighting || choosing()) void takeOff(); }
    else if (key === "r") { if (!e.repeat) void toRace(); }
    else if (key === "g") { if (!e.repeat) void toDuel(); }
    else if (e.key === "c" && (airborne || fighting || (racing && !board.open))) (racing ? garage : fighting ? jets : hangar).next();
    else if (racing && key === "t") toBoard();
    else if ((racing || airborne || fighting) && key === "v") apply({ sound: !settings.sound });
    else if (e.key === "h") home(); else if (e.key === "n") setNight(!dark); else if (e.key === "d") apply({ tilt: !settings.tilt, judged: true }); else if (e.key === "m") apply({ mini: !settings.mini }); else if (e.key === "p") pins(!!$("marks").hidden);
    else if (e.key === "/") { e.preventDefault(); $("q").focus(); } else if (e.key === "Escape") { for (const c of [hangar, garage, jets]) if (c.open) { c.show(false); return; } if (airborne) land(); if (racing) quit(); if (fighting) leave(); $("card").hidden = true; side(null); menu(false); }
  });
  addEventListener("keyup", e => { held.delete(e.key); held.delete(e.key.toLowerCase()); });
  addEventListener("blur", () => held.clear());

  const show = (p: Place) => {
    fly(p.x, p.y, p.zoom ?? Math.max(view.s, p.kind === "Sokak" ? 1 : 1.5));
    open = p; names(); $("card").hidden = false; $("cardText").scrollTop = 0;
  };
  const marks = map.marks.map(p => {
    const b = document.createElement("button"), t = document.createElement("span");
    b.className = "mark"; b.type = "button"; b.append(t); b.onclick = () => show(p);
    $("marks").append(b);
    return { p, b };
  });
  names(); apply(); void read();
  const named = new Set(map.marks.map(p => p.name));
  const at = (x: number, y: number, s: number) => `#${Math.round(x - map.zero[0] + FIRST[0])},${Math.round(y - map.zero[1] + FIRST[1])},${s.toFixed(3)}`;
  setupSearch(map.marks, map.places.filter(p => !named.has(p.name) && clouds.clear(p.x, p.y)), show);
  if (first) show(first);
  addEventListener("hashchange", () => { const p = linked(); if (p) show(p); });
  $("cardFly").onclick = () => { if (open) void takeOff(open); };
  let told = 0;
  $("cardLink").onclick = async () => {
    if (!open) return;
    const to = new URL(marks.some(m => m.p === open) ? `#${slug(open)}` : at(open.x, open.y, open.zoom ?? 1.5), location.href).href;   // a street has no card of its own to open: its link leads to the spot
    try { await navigator.clipboard.writeText(to); } catch { prompt(say("Linki kopyala", "Copy link"), to); return; }
    offer(true); clearTimeout(told); told = window.setTimeout(offer, 1800);
  };

  // ---- minimap ------------------------------------------------------------------------------------------
  const mini = $<HTMLCanvasElement>("mini"), mc = mini.getContext("2d")!, crop = map.tile * 2 ** (map.levels - 1);
  let mw = 0, mh = 0, art: ImageBitmap | null = null, fog: OffscreenCanvas;
  const sizeMini = () => { mw = innerWidth <= 760 ? 112 : innerHeight <= 520 ? 210 : 280; mh = Math.round((mw * map.h) / map.w); const d = Math.min(2, devicePixelRatio || 1); mini.width = mw * d; mini.height = mh * d; mini.style.width = `${mw}px`; mini.style.height = `${mh}px`; mc.setTransform(d, 0, 0, d, 0, 0); if (art) fog = clouds.small(mini.width, mini.height); };
  sizeMini();
  covered.then(async () => { art = await bitmap(mapFile(`day/${map.levels - 1}/0_0.webp`)); sizeMini(); touch(); }).catch((e: unknown) => console.error(e));
  const drawMini = () => {
    if (!settings.mini || !art) return;
    const k = mw / map.w, w = Math.max(11, (innerWidth / view.s) * k), h = Math.max(8, (innerHeight / view.s) * k);   // big enough to find
    mc.globalCompositeOperation = "source-over";
    mc.drawImage(art, 0, 0, (map.w / crop) * art.width, (map.h / crop) * art.height, 0, 0, mw, mh);
    mc.drawImage(fog, 0, 0, mw, mh);
    if (night > 0.02) { mc.globalCompositeOperation = "multiply"; mc.globalAlpha = night; mc.fillStyle = `rgb(${NIGHT})`; mc.fillRect(0, 0, mw, mh); mc.globalCompositeOperation = "source-over"; mc.globalAlpha = 1; }
    mc.strokeStyle = "#fff"; mc.lineWidth = 2; mc.strokeRect(view.x * k - w / 2 + 1, view.y * k - h / 2 + 1, w - 2, h - 2);
  };
  let there: [number, number] | null = null;   // where to put the plane once the pointer is lifted
  const jump = (e: PointerEvent) => { if (!e.buttons) return; const r = mini.getBoundingClientRect(); const x = ((e.clientX - r.left) / mw) * map.w, y = ((e.clientY - r.top) / mh) * map.h; if (plane) { there = [x, y]; return; } if (airborne) return; goal = null; glide = null; view.x = x; view.y = y; clamp(view); touch(); };
  mini.addEventListener("pointerdown", e => { mini.setPointerCapture(e.pointerId); jump(e); });
  mini.addEventListener("pointermove", jump);
  mini.addEventListener("pointerup", () => { if (there) plane?.put(...there); there = null; }); mini.addEventListener("pointercancel", () => { there = null; });
  addEventListener("resize", () => { app.resize(); sizeMini(); clamp(view); touch(); });

  // ---- the race's figures --------------------------------------------------------------------------------
  const write = (id: string, text: string) => { if ($(id).textContent !== text) $(id).textContent = text; };
  let called = "";
  const figures = (r: Race) => {
    write("driven", `${Math.round(r.speed * 3.6)} ${say("km/sa", "km/h")}`); write("lap", String(r.lap)); write("lapTime", clock(r.time)); write("lastTime", r.last === null ? "–" : clock(r.last)); write("bestTime", r.laps.best ? clock(r.laps.best.time) : "–");
    $("lastTime").classList.toggle("good", r.last !== null && r.laps.best?.time === r.last);
    const c = r.call, now = JSON.stringify(c) + say("tr", "en");
    if (now !== called) {
      called = now; $("call").hidden = !c;
      if (c) {
        const small = document.createElement("small"), record = "lap" in c && (c.better === null || c.better < 0);
        small.className = record ? "good" : "";
        small.textContent = "wrong" in c ? say("Ters yöndesin", "Wrong way") : !("lap" in c) ? "" : c.better === null ? say("İlk tur tamam", "First lap done") : record ? say(`Yeni en iyi tur, ${Math.abs(c.better).toFixed(2).replace(".", ",")} sn daha hızlı`, `New best lap, ${Math.abs(c.better).toFixed(2)} s faster`) : (c.place ? say(`${c.place}. sıra, `, `#${c.place}, `) : say("İlk 10 dışında, ", "Outside the top 10, ")) + say(`en iyi turdan ${c.better.toFixed(2).replace(".", ",")} sn yavaş`, `${c.better.toFixed(2)} s off your best`);
        $("call").replaceChildren("count" in c ? String(c.count) : "go" in c ? say("Bas!", "Go!") : "lap" in c ? clock(c.lap) : "", ...(small.textContent ? [small] : []));
      }
    }
    if (!board.open) plan(r.car, r.rival);
  };

  // ---- the fight's figures, and where the other one is -----------------------------------------------------
  const sweep = radar($<HTMLCanvasElement>("radar"));
  const gauge = (id: string, v: number, bad: boolean) => { const g = $(id), p = String(Math.round(v * 100)); if (g.getAttribute("aria-valuenow") !== p) { g.setAttribute("aria-valuenow", p); g.querySelector("b")!.style.transform = `scaleX(${v})`; } g.classList.toggle("bad", bad); };
  /** Puts a sign over a map pixel, or at the edge of the screen with an arrow towards it. `always`: its text there too. */
  const point = (sign: HTMLElement, px: [number, number], text: string, always: boolean) => {
    const x = (px[0] - view.x) * view.s, y = (px[1] - view.y) * view.s, hw = innerWidth / 2 - 34, hh = innerHeight / 2 - 34, away = Math.abs(x) > hw || Math.abs(y) > hh, k = away ? Math.min(hw / Math.abs(x), hh / Math.abs(y)) : 1, span = sign.children[1] as HTMLElement, said = away && !always ? "" : text;
    sign.classList.toggle("away", away); sign.style.transform = `translate(${Math.round(innerWidth / 2 + x * k)}px, ${Math.round(innerHeight / 2 + y * k)}px)`;
    (sign.children[0] as HTMLElement).style.transform = away ? `rotate(${Math.atan2(y, x)}rad)` : "";
    if (span.textContent !== said) span.textContent = said;
  };
  /** Tells the pilot something at the top of the screen, or nothing. `now`: it cannot wait. */
  const caution = (text: string, now = false) => { const warn = $("warn"); if (warn.textContent !== text) warn.textContent = text; warn.hidden = !text; warn.classList.toggle("now", now); };
  const shallow = () => say("Split-S için çok alçak, önce yüksel", "Too low for a split-S, climb first");
  const signs = (d: Dogfight) => {
    const { me, foe, foes, news } = d;
    write("fought", me.broken ? say("Yeni uçak geliyor", "A new plane is coming") : `${Math.round(me.speed * 3.6)} ${say("km/sa", "km/h")} · ${Math.round(me.height)} m`); write("won", String(d.won)); write("lost", String(d.lost)); write("sortie", d.endless ? "∞" : String(d.sortie)); write("missiles", String(d.missiles)); write("flares", String(d.flares));
    gauge("hull", d.mine, d.mine < 0.35); gauge("heat", d.heat, d.jammed);
    const told = news === "won" ? say("Rakip düştü", "Rival down") + (d.left && !d.endless ? say(`, ${d.left} kaldı`, `, ${d.left} left`) : "") : news === "sortie" ? (d.endless ? say("Sonsuz sorti: düşenin yerine yenisi gelir", "Endless sortie: a new one for each that falls") : say(`${d.sortie}. sorti: ${d.left} uçak`, `Sortie ${d.sortie}: ${d.left} planes`)) : news === "shot" ? say("Vuruldun", "Shot down") : news === "fooled" ? say("Füze flaşöre gitti", "The missile took the flare") : news === "stopped" ? say("Füze çarptı, kurtuldun", "The missile hit something, you got away") : news ? say("Çarptın", "You crashed") : "";
    if (told !== called) { called = told; $("call").hidden = !told; const small = document.createElement("small"); small.className = news && news !== "shot" && news !== "hit" ? "good" : ""; small.textContent = told; $("call").replaceChildren(small); }
    sweep(me.heading, foes, d.flying);
    const threat = d.threat, alarm = threat ? (threat.loose ? say(coarse() ? "Füze! Flaşör at" : "Füze! Q ile flaşör at", coarse() ? "Missile! Drop flares" : "Missile! Flares with Q") : threat.until < Infinity ? say("Füze geliyor", "Missile coming") : say("Füze dönüyor", "Missile coming round")) : me.low ? shallow() : d.watched ? say("Rakip kilitleniyor", "Rival is locking on") : "";
    caution(alarm, !!threat?.loose);
    $("threat").hidden = !threat; if (threat) point($("threat"), threat.px, threat.until < Infinity ? `${threat.until.toFixed(1)} ${say("sn", "s")}` : "↻", true);
    // those one doesn't aim at: only where they are and what is left of them
    const rest = foes.filter(f => !f.aimed);
    while (others.children.length < rest.length) { const sign = $("foe").cloneNode(true) as HTMLElement; sign.removeAttribute("id"); sign.classList.add("other"); others.append(sign); }
    for (const [i, sign] of ([...others.children] as HTMLElement[]).entries()) { const f = rest[i]; sign.hidden = !f || me.broken; if (f) { point(sign, f.px, "", false); (sign.children[2].firstElementChild as HTMLElement).style.transform = `scaleX(${f.hull})`; } }
    $("foe").hidden = !foe || me.broken;
    if (!foe) return;
    const above = Math.round(foe.above / 5) * 5;
    point($("foe"), foe.px, `${Math.round(foe.far / 10) * 10} m${Math.abs(above) < 10 ? "" : `\n${above > 0 ? "▲" : "▼"} ${Math.abs(above)} m`}`, false);
    ($("foe").children[2].firstElementChild as HTMLElement).style.transform = `scaleX(${foe.hull})`;
  };

  // ---- every frame --------------------------------------------------------------------------------------
  let before = performance.now(), saved = 0, moved = 0, whole = false, drawn = false, paused = false;   // whole: nothing on the screen is still on its way; drawn: so was the last frame; moved: when the picture last changed; paused: the fight stands still while one looks at the planes
  let pace: Pace | null = null;   // once the site has settled, until it is known whether to do without the blur
  moving.then(() => setTimeout(() => { if (!settings.judged) pace = new Pace(); }, 5000), () => {});
  const on = (...keys: string[]) => Number(keys.some(k => held.has(k)));
  /** What the pilot's hands do, in a flight and in a fight alike. */
  const piloted = () => ({ turn: hands.turn || on("d") - on("a"), climb: hands.climb || on("ArrowUp") - on("ArrowDown"), throttle: on("w") - on("s"), roll: on("ArrowRight") - on("ArrowLeft") });
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const took = now - before, dt = Math.min(0.05, took / 1000); before = now;
    if (goal) {
      const k = 1 - Math.exp(-dt * 7), close = Math.abs(goal.s / view.s - 1) < 0.002 && Math.hypot(goal.x - view.x, goal.y - view.y) * view.s < 0.5;
      view.s *= (goal.s / view.s) ** k; view.x += (goal.x - view.x) * k; view.y += (goal.y - view.y) * k;
      if (close) { Object.assign(view, goal); goal = null; }
      clamp(view); dirty = true;
    } else if (glide) {
      view.x -= (glide.vx * dt * 1000) / view.s; view.y -= (glide.vy * dt * 1000) / view.s;
      const f = Math.exp(-dt * 4.5); glide.vx *= f; glide.vy *= f;
      if (Math.hypot(glide.vx, glide.vy) < 0.02) glide = null;
      clamp(view); dirty = true;
    }
    if (plane) {
      Object.assign(plane.craft, { fragile: settings.crash, heard: settings.sound, calm: calm.matches });
      plane.fly(dt, { ...piloted(), trick: held.has(" ") ? "loop" : null }, (x, y) => clouds.way(x, y));
      caution(plane.craft.low ? shallow() : "");
      const [x, y] = plane.middle, far = Math.hypot(x - view.x, y - view.y) * view.s > innerWidth * 2, k = far ? 1 : 1 - Math.exp(-dt * 3.5);
      view.s += (Math.max(CLOSE, view.s) - view.s) * (1 - Math.exp(-dt * 4)); view.x += (x - view.x) * k; view.y += (y - view.y) * k;
      const said = plane.fallen ? say("Yeni uçak geliyor", "A new plane is coming") : `${Math.round(plane.craft.speed * 3.6)} ${say("km/sa", "km/h")} · ${Math.round(plane.craft.height)} m`;
      if ($("flown").textContent !== said) $("flown").textContent = said;
      dirty = true;
    } else if (race) {
      race.go(dt, { wheel: on("ArrowRight", "d") - on("ArrowLeft", "a"), gas: on("ArrowUp", "w"), brake: on("ArrowDown", "s"), slide: on(" ") });
      [view.x, view.y] = race.middle([(innerWidth * 0.26) / view.s, (innerHeight * 0.24) / view.s]);
      view.s = Math.max(NEAR, view.s); figures(race);
      dirty = true;
    } else if (duel) {
      if (jets.open !== paused) { paused = jets.open; tapped.clear(); duel.sound = settings.sound && !choosing() && !paused; }
      if (!paused) duel.go(dt, { ...piloted(), trick: null, fire: held.has(" "), missile: tapped.delete("e"), flare: tapped.delete("q") }, (x, y) => clouds.way(x, y), settings.crash, calm.matches);
      const [x, y] = duel.middle([(innerWidth * 0.3) / view.s, (innerHeight * 0.28) / view.s]), k = Math.hypot(x - view.x, y - view.y) * view.s > innerWidth * 2 ? 1 : 1 - Math.exp(-dt * 4.5);
      view.s = Math.max(CLOSE, view.s); view.x += (x - view.x) * k; view.y += (y - view.y) * k; if (!choosing()) signs(duel);
      dirty = true;
    } else if (held.size) {
      const step = (900 * dt) / view.s;
      view.x += (Number(held.has("ArrowRight")) - Number(held.has("ArrowLeft"))) * step; view.y += (Number(held.has("ArrowDown")) - Number(held.has("ArrowUp"))) * step;
      clamp(view); dirty = true;
    }
    if (night !== Number(dark)) { night = calm.matches ? Number(dark) : dark ? Math.min(1, night + dt * 1.4) : Math.max(0, night - dt * 1.4); dirty = true; }
    const tilt = settings.tilt && !pace?.trying && !race && !duel;   // a driver or a fighter has to see what comes
    if (blur !== Number(tilt)) { blur = calm.matches ? Number(tilt) : tilt ? Math.min(1, blur + dt * 4) : Math.max(0, blur - dt * 4); dirty = true; }

    const density = view.s * app.renderer.resolution, level = Math.max(0, Math.min(map.levels - 1, Math.floor(-Math.log2(density))));
    const lively = !calm.matches && level === 0;
    if (scene) scene.life.traffic.visible = scene.life.water.visible = lively;
    const hw = innerWidth / 2 / view.s, hh = innerHeight / 2 / view.s, m = 120 / view.s;
    const area: Area = { x0: view.x - hw - m, y0: view.y - hh - m, x1: view.x + hw + m, y1: view.y + hh + m }, drifting = !calm.matches && clouds.near(area), turning = !calm.matches && !!scene?.wheel.near(area, density);
    looked = [area, level];
    if (dirty) { moved = now; ahead.want([]); }
    else if (moved && now - moved > 350 && !airborne && !racing && !fighting) { moved = 0; const more = !coarse(); ahead.want([...day.ahead(area, level, more), ...(night > 0 ? lights.ahead(area, level, more) : []), ...(level ? [] : front.ahead(area, 0, more))]); }
    if (!dirty && !(lively && scene) && !drifting && !turning) { drawn = false; return; }
    const changed = dirty;
    if (dirty) {
      dirty = false;
      if (whole = day.update(area, level, density >= 1, true)) arrived();
      if (scene) for (const l of [front, scene.smoothed]) if (lively) l.update(area, 0, density >= 1, false); else l.hide();
      if (night > 0) lights.update(area, level, density >= 1, false); else lights.hide();
      lights.view.alpha = night;
      [lit.tint, clouds.view.tint] = [NIGHT, CLOUDS].map(t => t.reduce((c, v) => (c << 8) | Math.round(255 + (v - 255) * night), 0));
      lens.set(blur * settings.amount / 100, innerHeight);
      world.scale.set(view.s);
      const r = app.renderer.resolution;
      const jolt = Math.max(plane?.craft.crash.shake ?? 0, duel && !paused ? Math.max(duel.shake, duel.me.crash.shake) : 0), shaken = () => (jolt ? (Math.random() - 0.5) * 22 * jolt ** 2 : 0);
      world.position.set(Math.round((innerWidth / 2 - view.x * view.s + shaken()) * r) / r, Math.round((innerHeight / 2 - view.y * view.s + shaken()) * r) / r);
      if (!race && !duel) {   // these hide them
        $("marks").classList.toggle("far", view.s < 0.42 || !!plane);
        for (const { p, b } of marks) b.style.transform = `translate(${Math.round((p.x - view.x) * view.s + innerWidth / 2 - 12)}px, ${Math.round((p.y - view.y) * view.s + innerHeight / 2 - 12)}px)`;
        drawMini();
      }
    }
    // a car shows only where the buildings and trees in front of it are loaded too
    if (lively && scene) scene.life.tick(dt, area, (x, y) => x > area.x0 && x < area.x1 && y > area.y0 && y < area.y1 && front.ready(0, `${Math.floor(x / map.tile)}_${Math.floor(y / map.tile)}`));
    if (scene) {
      const { waves, falls, wheel, rides } = scene;
      if (lively) { waves.tick(dt, area, density, app.renderer); falls.tick(dt, area, density, app.renderer); rides.tick(dt, area, density, night, NIGHT.map(t => 1 + (t / 255 - 1) * night), app.renderer); } else { waves.view.visible = falls.view.visible = falls.ground.visible = false; rides.hide(); }
      wheel.tick(turning ? dt : 0, area, density, night, app.renderer);
    }
    if (drifting || changed) clouds.tick(drifting ? dt : 0, area);
    race?.draw(view.s, app.renderer.resolution, NIGHT.map(t => 1 + (t / 255 - 1) * night), night, app.renderer);
    duel?.draw(view.s, app.renderer.resolution, NIGHT.map(t => 1 + (t / 255 - 1) * night), app.renderer);
    plane?.craft.draw(view.s, app.renderer.resolution, NIGHT.map(t => 1 + (t / 255 - 1) * night), app.renderer);
    app.render();
    if (settings.judged || !settings.tilt) pace = null;
    else if (pace && drawn && whole && !race && !duel && blur === Number(tilt)) { const without = pace.add(took); if (without !== null) { pace = null; if (without) apply({ tilt: false, judged: true }); } }
    drawn = true;
    if (now - saved > 500 && !goal && !glide) { saved = now; const h = at(view.x, view.y, view.s); if (location.hash !== h) history.replaceState(null, "", h); }
  };
  requestAnimationFrame(frame);
  if (import.meta.env.PROD) watchVersion(() => airborne || racing || fighting);
}

declare const again: () => boolean;   // index.html
let missing = false;
addEventListener("vite:preloadError", () => { missing = true; });   // a part of this version that is no longer there, or not there yet
start().catch((e: unknown) => {
  console.error(e);
  const f = $("fail"); f.hidden = false;
  f.textContent = missing && again() ? say("Haritanın bir parçası gelmedi. Sayfa birazdan kendiliğinden yenilenecek.", "A part of the map didn't arrive. The page will reload by itself in a moment.") : say("Harita açılamadı. Bağlantını denetleyip sayfayı yenile.", "The map couldn't be opened. Check your connection and reload the page.");
});
