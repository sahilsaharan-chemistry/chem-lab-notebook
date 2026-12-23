/** The start screen: choose where the notebook lives, and fill an empty one with the starter notebook. */
import { unzipSync } from "fflate";
import { icon } from "./icons.ts";
import { browserStore, canPickFolder, kvSet, pickFolder, reopenFolder, Store } from "./store.ts";

export interface StartOptions {
  remembered?: FileSystemDirectoryHandle;
  onOpen(store: Store): void;
  installPrompt(): (() => Promise<void>) | null;
  version: string;
}

function card(parent: HTMLElement, ic: string, title: string, text: string, button: string, onClick: () => unknown, opts: { primary?: boolean; disabled?: string } = {}): void {
  const c = parent.createDiv({ cls: `nb-start-option${opts.disabled ? " is-disabled" : ""}` });
  const i = c.createDiv("nb-start-icon");
  i.innerHTML = icon(ic, 26);
  const body = c.createDiv("nb-start-text");
  body.createEl("h2", { text: title });
  body.createEl("p", { text });
  if (opts.disabled) body.createEl("p", { cls: "nb-start-warn", text: opts.disabled });
  const b = c.createEl("button", { cls: opts.primary ? "mod-cta" : "", text: button, attr: { type: "button" } });
  if (opts.disabled) b.disabled = true;
  b.addEventListener("click", async () => {
    b.disabled = true;
    try {
      await onClick();
    } finally {
      b.disabled = !!opts.disabled;
    }
  });
}

export function showStart(o: StartOptions): void {
  document.title = "Chem Notebook";
  document.body.empty();
  const page = document.body.createDiv("nb-start");
  const box = page.createDiv("nb-start-card");
  const logo = box.createDiv("nb-start-logo");
  logo.innerHTML = icon("flask", 40);
  box.createEl("h1", { text: "Chem Notebook" });
  box.createEl("p", { cls: "nb-start-lead", text: "A lab notebook for synthesis, electrochemistry and organometallic chemistry: numbered notebook pages, reagent tables, NMR and HRMS, structures, voltammograms, dashboards and weekly updates." });
  const err = box.createDiv({ cls: "nb-start-error", attr: { role: "alert" } });
  const fail = (e: unknown) => {
    if ((e as DOMException)?.name === "AbortError") return;
    err.setText(`That did not work: ${(e as Error).message}`);
  };

  if (o.remembered) {
    const again = box.createDiv("nb-start-again");
    const b = again.createEl("button", { cls: "mod-cta nb-start-big", attr: { type: "button" } });
    b.innerHTML = icon("folder", 20);
    b.createSpan({ text: `Open “${o.remembered.name}” again` });
    b.addEventListener("click", async () => {
      try {
        const s = await reopenFolder(o.remembered!);
        if (s) o.onOpen(s);
        else err.setText("The browser did not allow access. Choose the folder again below.");
      } catch (e) {
        fail(e);
      }
    });
    again.createEl("p", { cls: "nb-muted", text: "The browser asks once per visit before the page may use the folder." });
  }

  const opts = box.createDiv("nb-start-options");
  card(
    opts,
    "folder",
    "Open a folder on this computer",
    "Recommended. Choose a folder inside Box (Box Drive), OneDrive or Documents. Every change is saved there as ordinary files, so it is backed up by Box, and Obsidian can open the same folder.",
    "Choose folder",
    async () => {
      try {
        o.onOpen(await pickFolder());
      } catch (e) {
        fail(e);
      }
    },
    { primary: !o.remembered, disabled: canPickFolder() ? undefined : "Needs Microsoft Edge or Google Chrome on a Windows or Mac computer. On this browser, use one of the other two options." },
  );
  card(opts, "box", "Keep the notebook in this browser", "Nothing to set up. Notes stay in this browser on this computer only; download a backup from Settings now and then.", "Start", async () => {
    try {
      o.onOpen(await browserStore("notebook"));
    } catch (e) {
      fail(e);
    }
  });
  card(opts, "book", "Look at the example notebook", "Three worked experiments, compounds, dashboards and every calculator. Changes stay in this browser, so try anything.", "Open example", async () => {
    try {
      o.onOpen(await browserStore("example"));
    } catch (e) {
      fail(e);
    }
  });

  const foot = box.createDiv("nb-start-foot");
  foot.createEl("p", { text: "Private by design: this website only delivers the program. Your notes are read and written on your computer and are never uploaded by it." });
  const links = foot.createEl("p");
  const install = o.installPrompt();
  if (install) {
    const b = links.createEl("button", { cls: "nb-link-button", text: "Install as an app", attr: { type: "button" } });
    b.addEventListener("click", () => void install());
    links.appendText(" · ");
  }
  links.createEl("a", { text: "Source code", href: "https://github.com/sahilsaharan-chemistry/chem-lab-notebook", attr: { target: "_blank", rel: "noopener" } });
  links.appendText(` · version ${o.version}`);
}

export function showLoading(text: string): (t: string) => void {
  document.body.empty();
  const page = document.body.createDiv("nb-start");
  const box = page.createDiv("nb-start-card nb-loading");
  const logo = box.createDiv("nb-start-logo");
  logo.innerHTML = icon("flask", 40);
  const p = box.createEl("p", { text, attr: { role: "status" } });
  return (t) => p.setText(t);
}

/** What to do with a folder before opening it. */
export async function prepareFolder(store: Store, progress: (t: string) => void): Promise<Store | null> {
  const entries: string[] = [];
  for await (const [name] of (store.root as unknown as { entries(): AsyncIterable<[string, unknown]> }).entries()) entries.push(name);
  const visible = entries.filter((n) => !n.startsWith("."));
  const isNotebook = entries.includes(".obsidian") || visible.some((n) => n.endsWith(".md")) || visible.includes("Experiments");
  if (visible.length === 0) {
    const choice = await ask(
      `“${store.name}” is empty`,
      "Add the starter notebook? It has the templates, dashboards, reference notes and a worked example project (delete the examples whenever you like).",
      [
        ["starter", "Add the starter notebook", true],
        ["empty", "Start with an empty notebook", false],
      ],
    );
    if (choice === "starter") await seed(store, store.kind === "folder", progress);
    return store;
  }
  if (!isNotebook && store.kind === "folder") {
    const choice = await ask(
      `“${store.name}” is not a notebook yet`,
      `It already holds ${visible.length} other item${visible.length === 1 ? "" : "s"}. Make a new “Lab Notebook” folder inside it (recommended), or use “${store.name}” itself?`,
      [
        ["sub", "Make “Lab Notebook” inside it", true],
        ["here", `Use “${store.name}” itself`, false],
        ["cancel", "Choose a different folder", false],
      ],
    );
    if (choice === "cancel") return null;
    if (choice === "sub") {
      const sub = await store.root.getDirectoryHandle("Lab Notebook", { create: true });
      await kvSet("folder", sub);
      const s = new Store(sub, "folder", sub.name);
      if (await s.isEmpty()) await seed(s, true, progress);
      return s;
    }
  }
  return store;
}

function ask(title: string, text: string, choices: [string, string, boolean][]): Promise<string> {
  return new Promise((resolve) => {
    document.body.empty();
    const page = document.body.createDiv("nb-start");
    const box = page.createDiv("nb-start-card");
    box.createEl("h1", { text: title });
    box.createEl("p", { cls: "nb-start-lead", text });
    const row = box.createDiv("nb-start-choices");
    for (const [id, label, primary] of choices) {
      const b = row.createEl("button", { cls: primary ? "mod-cta" : "", text: label, attr: { type: "button" } });
      b.addEventListener("click", () => resolve(id));
    }
  });
}

/** Copies the starter notebook into the store. Browser notebooks skip the Obsidian plugin files. */
export async function seed(store: Store, withObsidianPlugins: boolean, progress: (t: string) => void): Promise<void> {
  progress("Downloading the starter notebook…");
  const res = await fetch("./starter.zip");
  if (!res.ok) throw new Error(`starter.zip: ${res.status}`);
  const files = unzipSync(new Uint8Array(await res.arrayBuffer()));
  const names = Object.keys(files).filter((n) => !n.endsWith("/") && (withObsidianPlugins || !n.startsWith(".obsidian/plugins/")));
  let done = 0;
  for (const name of names) {
    await store.write(name, files[name]);
    if (++done % 10 === 0) progress(`Copying the starter notebook… ${done} of ${names.length}`);
  }
  if (withObsidianPlugins) {
    // so structures also work when the same folder is opened in Obsidian
    progress("Adding the structure drawing library for Obsidian…");
    for (const f of ["RDKit_minimal.js", "RDKit_minimal.wasm", "LICENSE.txt", "README.txt"]) {
      const r = await fetch(`./rdkit/${f}`);
      if (r.ok) await store.write(`.obsidian/plugins/chem-notebook/rdkit/${f}`, new Uint8Array(await r.arrayBuffer()));
    }
  }
}
