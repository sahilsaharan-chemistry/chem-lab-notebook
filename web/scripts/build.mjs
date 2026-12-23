// Builds the website into web/dist: the app, its styles, RDKit, the starter notebook,
// the offline service worker, the install manifest and icons, and the license notices.
import { build } from "esbuild";
import { zipSync } from "fflate";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { iconSvg } from "./icon.mjs";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(web, "..");
const vault = join(repo, "vault");
const pluginDir = join(vault, ".obsidian", "plugins", "chem-notebook");
const dist = join(web, "dist");
const pkg = JSON.parse(readFileSync(join(repo, "plugin", "package.json"), "utf8"));

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// ---- the app ----
const result = await build({
  entryPoints: [join(web, "src", "main.ts")],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2022", "chrome110", "edge110", "firefox115", "safari16"],
  alias: { obsidian: join(web, "src", "obsidian.ts") },
  define: { __VERSION__: JSON.stringify(pkg.version) },
  outfile: join(dist, "app.js"),
  minify: true,
  sourcemap: false,
  legalComments: "none",
  metafile: true,
  logLevel: "warning",
});
const css = [readFileSync(join(web, "src", "app.css"), "utf8"), "/* ---- Chem Notebook plugin styles ---- */", readFileSync(join(repo, "plugin", "styles.css"), "utf8")].join("\n");
writeFileSync(join(dist, "app.css"), css);

// ---- RDKit, served to the plugin from ./rdkit/ ----
mkdirSync(join(dist, "rdkit"));
for (const f of ["RDKit_minimal.js", "RDKit_minimal.wasm", "LICENSE.txt", "README.txt"]) copyFileSync(join(pluginDir, "rdkit", f), join(dist, "rdkit", f));

// ---- the starter notebook (the vault, minus Obsidian's window layout and RDKit, which is added from ./rdkit/) ----
const files = {};
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = relative(vault, full).split("\\").join("/");
    if (name === ".DS_Store" || name === ".trash" || /^workspace.*\.json$/.test(name) || rel.startsWith(".obsidian/plugins/chem-notebook/rdkit")) continue;
    if (statSync(full).isDirectory()) walk(full);
    else files[rel] = [new Uint8Array(readFileSync(full)), { mtime: new Date("2026-01-01T00:00:00Z") }];
  }
};
walk(vault);
writeFileSync(join(dist, "starter.zip"), zipSync(files, { level: 9 }));

// ---- icons ----
writeFileSync(join(dist, "icon.svg"), iconSvg(false));
const png = join(web, "public");
for (const f of readdirSync(png)) copyFileSync(join(png, f), join(dist, f));
const hasPngs = ["icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"].every((f) => existsSync(join(dist, f)));
if (!hasPngs) console.warn("PNG icons missing: run `npm run icons` once (needs Playwright) and commit web/public/.");

writeFileSync(
  join(dist, "manifest.webmanifest"),
  JSON.stringify(
    {
      name: "Chem Notebook",
      short_name: "Chem Notebook",
      description: "A chemistry lab notebook that keeps your notes on your own computer.",
      id: "./",
      start_url: "./",
      scope: "./",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: "#6a4ce2",
      icons: [
        { src: "icon.svg", sizes: "any", type: "image/svg+xml" },
        ...(hasPngs
          ? [
              { src: "icon-192.png", sizes: "192x192", type: "image/png" },
              { src: "icon-512.png", sizes: "512x512", type: "image/png" },
              { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
            ]
          : []),
      ],
    },
    null,
    2,
  ),
);

// ---- the page ----
const csp = [
  "default-src 'self'",
  // RDKit's loader is evaluated from the bundled file, and it compiles WebAssembly
  "script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'",
  // CodeMirror and the charts set inline styles
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "media-src 'self' blob:",
  "frame-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  // the only outside address: the optional DOI look-up
  "connect-src 'self' blob: data: https://api.crossref.org",
].join("; ");
writeFileSync(
  join(dist, "index.html"),
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="no-referrer">
<title>Chem Notebook</title>
<meta name="description" content="A chemistry lab notebook for synthesis, electrochemistry and organometallic chemistry. Your notes stay on your computer.">
<meta name="theme-color" content="#ffffff">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.svg" type="image/svg+xml">
${hasPngs ? '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n' : ""}<link rel="stylesheet" href="app.css">
<script type="module" src="app.js"></script>
</head>
<body class="theme-light">
<noscript>Chem Notebook needs JavaScript.</noscript>
</body>
</html>
`,
);

// ---- third-party notices, from the packages that ended up in app.js ----
const pkgs = new Map();
for (const input of Object.keys(result.metafile.inputs)) {
  const m = /node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(input);
  if (!m || pkgs.has(m[1])) continue;
  const dir = join(web, "node_modules", m[1]);
  const meta = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const lic = readdirSync(dir).find((f) => /^(licen[sc]e|copying)(\.|$)/i.test(f));
  pkgs.set(m[1], { version: meta.version, license: meta.license, text: lic ? readFileSync(join(dir, lic), "utf8").trim() : `License: ${meta.license}` });
}
let notices = `Chem Notebook ${pkg.version} includes the following open-source software.\n\n`;
for (const [name, p] of [...pkgs].sort()) notices += `${"=".repeat(72)}\n${name} ${p.version} (${p.license})\n${"=".repeat(72)}\n${p.text}\n\n`;
notices += `${"=".repeat(72)}\nRDKit (BSD-3-Clause), in rdkit/\n${"=".repeat(72)}\n${readFileSync(join(pluginDir, "rdkit", "LICENSE.txt"), "utf8").trim()}\n`;
writeFileSync(join(dist, "THIRD-PARTY-NOTICES.txt"), notices);

// ---- the offline service worker: everything above, cached on first visit ----
const assets = [];
const list = (dir) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) list(full);
    else assets.push(relative(dist, full).split("\\").join("/"));
  }
};
list(dist);
const hash = createHash("sha256");
for (const a of assets.sort()) hash.update(a).update(readFileSync(join(dist, a)));
const version = hash.digest("hex").slice(0, 12);
writeFileSync(
  join(dist, "sw.js"),
  `// Chem Notebook offline cache. Generated by web/scripts/build.mjs.
const CACHE = "chem-notebook-${version}";
const ASSETS = ${JSON.stringify(["./", ...assets.filter((a) => a !== "index.html")])};
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("chem-notebook-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(caches.match("./", { cacheName: CACHE }).then((r) => r || fetch(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request, { cacheName: CACHE, ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
`,
);
writeFileSync(join(dist, ".nojekyll"), "");

const size = (f) => (statSync(join(dist, f)).size / 1024).toFixed(0) + " KB";
console.log(`web/dist: app.js ${size("app.js")}, app.css ${size("app.css")}, starter.zip ${size("starter.zip")}, ${assets.length} files, cache ${version}`);
