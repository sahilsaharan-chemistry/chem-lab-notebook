/** Entry point of the website. */
import "./obsidian.ts";
import ChemNotebookPlugin from "../../plugin/src/main.ts";
import { App, Notice } from "./obsidian.ts";
import { applyTheme, Shell } from "./shell.ts";
import { prepareFolder, seed, showLoading, showStart } from "./start.ts";
import { browserStore, kvGet, kvSet, rememberedFolder, Store } from "./store.ts";

declare const __VERSION__: string;
const VERSION = typeof __VERSION__ === "string" ? __VERSION__ : "dev";
const PLUGIN_DIR = ".obsidian/plugins/chem-notebook";

// ---- install as an app (Edge, Chrome) ----
let deferredInstall: (Event & { prompt(): Promise<void> }) | null = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstall = e as Event & { prompt(): Promise<void> };
});
const installPrompt = () =>
  deferredInstall
    ? async () => {
        await deferredInstall?.prompt();
        deferredInstall = null;
      }
    : null;

function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator) || location.protocol === "file:" || location.hostname === "localhost" && new URLSearchParams(location.search).has("nosw")) return;
  navigator.serviceWorker.register("./sw.js").then((reg) => {
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      w?.addEventListener("statechange", () => {
        if (w.state === "installed" && navigator.serviceWorker.controller) new Notice("A new version of Chem Notebook is ready. Reload the page to use it.", 10000);
      });
    });
  }, () => undefined);
}

async function switchNotebook(): Promise<void> {
  await kvSet("last", undefined);
  location.hash = "";
  location.reload();
}

async function open(store: Store): Promise<void> {
  const progress = showLoading(`Opening ${store.name}…`);
  try {
    let s: Store | null = store;
    if (store.kind === "browser" && store.name === "Example notebook" && (await store.isEmpty())) await seed(store, false, progress);
    else s = await prepareFolder(store, progress);
    if (!s) return start();
    progress(`Reading ${s.name}…`);
    const app = new App(s, [{ prefix: `${PLUGIN_DIR}/rdkit/`, base: "./rdkit/" }]);
    await app.vault.load((done, total) => {
      if (done % 25 === 0 || done === total) progress(`Reading notes… ${done} of ${total}`);
    });
    const plugin = new ChemNotebookPlugin(app, { id: "chem-notebook", name: "Chem Notebook", version: VERSION, dir: PLUGIN_DIR });
    await plugin.onload();
    const shell = new Shell(app, plugin, s, { onSwitchNotebook: () => void switchNotebook(), version: VERSION, installPrompt });
    shell.mount();
    (window as unknown as { chemNotebook: unknown }).chemNotebook = { app, plugin, shell };
  } catch (e) {
    console.error(e);
    start(`Could not open ${store.name}: ${(e as Error).message}`);
  }
}

async function start(error?: string): Promise<void> {
  const r = await rememberedFolder().catch(() => undefined);
  showStart({ remembered: r?.handle, onOpen: (s) => void open(s), installPrompt, version: VERSION });
  if (error) document.querySelector(".nb-start-error")?.setText(error);
}

async function boot(): Promise<void> {
  applyTheme();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  registerServiceWorker();
  if (!("storage" in navigator) || typeof navigator.storage.getDirectory !== "function") {
    document.body.empty();
    document.body.createDiv({ cls: "nb-start" }).createDiv({ cls: "nb-start-card", text: "This browser is too old for Chem Notebook. Please use a current Microsoft Edge, Google Chrome, Firefox or Safari." });
    return;
  }
  const last = await kvGet<string>("last").catch(() => undefined);
  if (last === "folder") {
    const r = await rememberedFolder();
    if (r?.granted) return open(new Store(r.handle, "folder", r.handle.name));
    return start();
  }
  if (last === "notebook" || last === "example") return open(await browserStore(last));
  return start();
}

void boot();
