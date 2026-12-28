import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig, type Plugin } from "vite";
import { NEWS } from "./src/news.ts";

const files = (dir: string) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !f.name.startsWith(".")).map(f => `${f.parentPath}/${f.name}`).sort();
const digest = (parts: Iterable<string | Buffer>) => { const h = createHash("sha256"); for (const p of parts) h.update(p); return h.digest("hex").slice(0, 10); };
/** Changes whenever something was drawn again, told by size and time, since the map is gigabytes: one for the tiles and one for everything else, as src/data.ts tells them apart. */
const drawing = () => {
  const { tiles = [], rest = [] } = Object.groupBy(files("public/data"), f => (/^public\/data\/(day|night|front|waves|heights)\//.test(f) ? "tiles" : "rest")), told = (l: string[]) => digest(l.map(f => { const s = statSync(f); return `${f} ${s.size} ${Math.round(s.mtimeMs)}\n`; }));
  return { tiles: told(tiles), rest: told(rest) };
};
/** Changes with the site's own files or the map. */
const version = (map: string) => digest([map, ...[...files("src"), "index.html", "package.json", "bun.lockb"].flatMap(f => [f, readFileSync(f)])]);

/** What the page would only ask for once its script runs, asked for at once. And files with a name of their own: which version is out, and its news, for the pages that are still open (src/update.ts), and the picture that goes with a shared link (index.html). */
const named = (id: string, map: string): Plugin => ({
  name: "named-files",
  applyToEnvironment: e => e.name === "client",
  transformIndexHtml: () => [{ tag: "link", attrs: { rel: "preload", as: "fetch", crossorigin: "", href: `https://map.tinyantalya.com/map.json?v=${map}` }, injectTo: "head" }],
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ id, news: NEWS }) });
    this.emitFile({ type: "asset", fileName: "share.jpg", source: readFileSync("src/banners/share.jpg") });
  },
});

// The published site takes the map from its own address (src/data.ts), so public/ with its gigabytes of tiles stays out of the build.
export default defineConfig(({ command }) => {
  const map = command === "build" ? drawing() : { tiles: "", rest: "" }, id = command === "build" ? version(map.tiles + map.rest) : "";
  return {
    base: "./",
    build: { target: "es2022", chunkSizeWarningLimit: 900 },
    define: { __MAP__: JSON.stringify(map), __VERSION__: JSON.stringify(id) },
    ...(command === "build" && { publicDir: false as const, plugins: [named(id, map.rest), cloudflare()] }),
  };
});
