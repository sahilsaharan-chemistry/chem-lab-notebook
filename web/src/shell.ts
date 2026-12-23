/** The website's layout: header, file tree, note view (read / edit / split), side panels, search and settings. */
import type { EditorView } from "@codemirror/view";
import { strToU8, zip } from "fflate";
import { PageIndex } from "./dataview.ts";
import { createEditor, EditorAdapter, setDoc } from "./editor.ts";
import { formatPattern } from "./expr.ts";
import { icon, iconButton } from "./icons.ts";
import { allTags, splitFrontmatter, toggleTask } from "./meta.ts";
import { type App, MarkdownView, normalizePath, Notice, type Plugin, Setting, SuggestModal, TFile, TFolder, type TAbstractFile, type View, type WorkspaceHost, type Editor } from "./obsidian.ts";
import { fileUrl, renderMarkdown, renderNote, type RenderHost, wireLinks } from "./render.ts";
import { renderBase } from "./bases.ts";
import type { Store } from "./store.ts";
import { chooseOne, confirmDialog, debounce, downloadBlob, type MenuItem, promptText, showMenu } from "./ui.ts";

type Mode = "read" | "edit" | "split";
const TEXT_EXT = new Set(["md", "base", "txt", "csv", "tsv", "json", "dat", "asc", "mpt", "smi", "mol", "sdf", "bib", "yaml", "yml"]);
const IMAGE_EXT = new Set(["png", "jpg", "jpeg", "gif", "svg", "webp", "bmp", "avif"]);

export interface ShellOptions {
  onSwitchNotebook(): void;
  version: string;
  installPrompt(): (() => Promise<void>) | null;
}

export class Shell implements WorkspaceHost {
  app: App;
  plugin: Plugin & { settings: Record<string, unknown> };
  store: Store;
  index: PageIndex;
  private opts: ShellOptions;
  private host: RenderHost;

  private root!: HTMLElement;
  private treeEl!: HTMLElement;
  private viewEl!: HTMLElement;
  private editorWrap!: HTMLElement;
  private previewEl!: HTMLElement;
  private otherEl!: HTMLElement;
  private titleEl!: HTMLElement;
  private rightEl!: HTMLElement;
  private statusEl!: HTMLElement;
  private countEl!: HTMLElement;
  private modeButtons: Record<Mode, HTMLButtonElement> = {} as Record<Mode, HTMLButtonElement>;
  private editor!: EditorView;
  private adapter!: EditorAdapter;

  private file: TFile | null = null;
  private view: View | null = null;
  private mode: Mode;
  private dirty = false;
  private saving: Promise<void> = Promise.resolve();
  private routed = "\u0000";
  private pendingHeading = "";
  private expanded: Set<string>;
  private checkinBtn: HTMLButtonElement | null = null;
  private bannerEl!: HTMLElement;

  constructor(app: App, plugin: Plugin, store: Store, opts: ShellOptions) {
    this.app = app;
    this.plugin = plugin as Plugin & { settings: Record<string, unknown> };
    this.store = store;
    this.opts = opts;
    this.index = new PageIndex(app);
    this.mode = (localStorage.getItem("nb-mode") as Mode) || "read";
    this.expanded = new Set(JSON.parse(localStorage.getItem(`nb-open:${store.name}`) ?? "[]") as string[]);
    app.workspace.host = this;
    this.host = {
      app,
      index: this.index,
      openLink: (l, s) => void this.openLink(l, s),
      searchTag: (t) => void this.navigate(`#!search=${encodeURIComponent(t)}`),
      toggleTask: (path, line) => void this.toggleTask(path, line),
    };
  }

  // ---------------------------------------------------------------- layout

  mount(): void {
    document.body.empty();
    this.root = document.body.createDiv({ cls: "nb-app" });
    this.root.toggleClass("right-open", localStorage.getItem("nb-right") !== "0" && window.innerWidth > 1180);
    this.root.toggleClass("left-closed", window.innerWidth < 900);
    this.buildHeader();
    const body = this.root.createDiv("nb-body");
    this.buildSidebar(body);
    this.buildMain(body);
    this.buildRight(body);
    this.registerAppCommands();
    this.wireEvents();
    this.renderTree();
    void this.route();
    this.updateReminders();
    window.setInterval(() => this.updateReminders(), 10 * 60_000);
  }

  /** Daily check-in and weekly-update reminders: a dot on the Check-in button and a banner once a day. */
  private updateReminders(): void {
    const p = this.plugin as unknown as { settings: { checkinReminder: boolean; weekEndDay: number; weekEndHour: number; reportsFolder: string }; needsCheckin(): boolean; openWeek(): Promise<void> };
    if (typeof p.needsCheckin !== "function") return;
    const need = p.needsCheckin();
    this.checkinBtn?.toggleClass("has-dot", need);
    this.bannerEl.empty();
    this.bannerEl.removeClass("is-shown");
    if (!p.settings.checkinReminder || this.routed.startsWith("#!view=chem-notebook-week")) return;
    const now = new Date();
    const today = formatPattern(now, "YYYY-MM-DD");
    const endDay = now.getDay() === p.settings.weekEndDay && now.getHours() < p.settings.weekEndHour;
    const report = this.app.vault.getAbstractFileByPath(`${p.settings.reportsFolder}/Weekly update ${today}.md`);
    let text = "";
    let key = "";
    if (endDay && !report && now.getHours() >= 12) {
      text = `Your weekly update is due today at ${p.settings.weekEndHour % 12 || 12}:00 ${p.settings.weekEndHour < 12 ? "am" : "pm"}. It is written for you from this week's check-ins.`;
      key = `nb-banner-weekly-${today}`;
    } else if (need) {
      text = "Daily check-in: 5 quick questions (what you completed, what you are working on, challenges, support needed, priorities). They fill your weekly update.";
      key = `nb-banner-checkin-${today}`;
    }
    if (!text || localStorage.getItem(key)) return;
    this.bannerEl.addClass("is-shown");
    this.bannerEl.createSpan({ text });
    const go = this.bannerEl.createEl("button", { cls: "mod-cta", text: key.includes("weekly") ? "Write it now" : "Answer now", attr: { type: "button" } });
    go.addEventListener("click", () => void p.openWeek());
    const later = this.bannerEl.createEl("button", { text: "Not now", attr: { type: "button" } });
    later.addEventListener("click", () => {
      localStorage.setItem(key, "1");
      this.updateReminders();
    });
  }

  private buildHeader(): void {
    const h = this.root.createEl("header", { cls: "nb-header" });
    iconButton(h, "sidebar", "Show or hide the file list", () => this.root.toggleClass("left-closed", !this.root.hasClass("left-closed")));
    const brand = h.createDiv("nb-brand");
    brand.innerHTML = icon("flask", 20);
    brand.createSpan({ cls: "nb-brand-name", text: "Chem Notebook" });
    const where = brand.createSpan({ cls: "nb-brand-where", text: this.store.name, attr: { title: this.store.kind === "folder" ? `Folder on this computer: ${this.store.name}` : "Kept in this browser" } });
    where.addEventListener("click", () => void this.navigate("#!settings"));
    const search = h.createEl("button", { cls: "nb-search-trigger", attr: { type: "button" } });
    search.innerHTML = icon("search", 16);
    search.createSpan({ text: "Search or jump to a note" });
    search.createEl("kbd", { text: "Ctrl O" });
    search.addEventListener("click", () => this.quickSwitcher());
    const actions = h.createDiv("nb-header-actions");
    for (const r of this.app.ribbon) {
      const b = iconButton(actions, r.icon, r.title, (e) => void r.callback(e));
      if (r.icon === "calendar-check") {
        b.addClass("nb-checkin-btn");
        b.createSpan({ cls: "nb-checkin-label", text: "Check-in" });
        this.checkinBtn = b;
      }
    }
    iconButton(actions, "calendar", "Today's journal", () => void this.openToday());
    iconButton(actions, "file-plus", "New note", () => void this.newNote());
    iconButton(actions, "command", "All commands (Ctrl P)", () => this.palette());
    iconButton(actions, "settings", "Settings", () => void this.navigate("#!settings"));
    const theme = iconButton(actions, document.body.hasClass("theme-dark") ? "sun" : "moon", "Light or dark", () => {
      const dark = !document.body.hasClass("theme-dark");
      localStorage.setItem("nb-theme", dark ? "dark" : "light");
      applyTheme();
      theme.innerHTML = icon(dark ? "sun" : "moon");
    });
  }

  private buildSidebar(body: HTMLElement): void {
    const side = body.createEl("nav", { cls: "nb-sidebar", attr: { "aria-label": "Files" } });
    const bar = side.createDiv("nb-side-actions");
    iconButton(bar, "file-plus", "New note", () => void this.newNote());
    iconButton(bar, "folder-plus", "New folder", () => void this.newFolder(""));
    iconButton(bar, "upload", "Add files (instrument data, images, PDFs)", () => this.upload(String(this.plugin.settings.dataFolder ?? "Data")));
    iconButton(bar, "refresh", "Check the folder for changes made elsewhere", () => void this.rescan(true));
    iconButton(bar, "list", "Collapse all folders", () => {
      this.expanded.clear();
      this.saveExpanded();
      this.renderTree();
    });
    this.treeEl = side.createDiv({ cls: "nb-tree", attr: { role: "tree" } });
    this.treeEl.addEventListener("dragover", (e) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    });
    this.treeEl.addEventListener("drop", (e) => {
      if (!e.dataTransfer?.files.length || (e.target as HTMLElement).closest(".nb-tree-folder")) return;
      e.preventDefault();
      void this.addFiles([...e.dataTransfer.files], "");
    });
    const foot = side.createDiv("nb-side-foot");
    foot.innerHTML = icon(this.store.kind === "folder" ? "folder" : "box", 15);
    foot.createSpan({ text: this.store.kind === "folder" ? `Saved to the folder “${this.store.name}”` : "Saved in this browser" });
    foot.addEventListener("click", () => void this.navigate("#!settings"));
  }

  private buildMain(body: HTMLElement): void {
    const main = body.createEl("main", { cls: "nb-main" });
    // on a phone the file list floats over the page: tapping the page closes it
    main.addEventListener("pointerdown", () => {
      if (window.innerWidth < 900) this.root.addClass("left-closed");
    });
    this.bannerEl = main.createDiv({ cls: "nb-banner", attr: { role: "region", "aria-label": "Reminder" } });
    const bar = main.createDiv("nb-viewbar");
    iconButton(bar, "back", "Back", () => history.back());
    iconButton(bar, "forward", "Forward", () => history.forward());
    this.titleEl = bar.createDiv({ cls: "nb-view-title" });
    const modes = bar.createDiv({ cls: "nb-modes", attr: { role: "group", "aria-label": "View" } });
    for (const [m, ic, label] of [["read", "read", "Read"], ["edit", "edit", "Edit"], ["split", "split", "Side by side"]] as [Mode, string, string][]) {
      const b = modes.createEl("button", { cls: "nb-mode", attr: { type: "button", "aria-pressed": "false", title: `${label}${m === "read" || m === "edit" ? " (Ctrl E)" : ""}` } });
      b.innerHTML = icon(ic, 16);
      b.createSpan({ text: label });
      b.addEventListener("click", () => void this.setMode(m));
      this.modeButtons[m] = b;
    }
    iconButton(bar, "panel", "Outline and backlinks", () => {
      const open = !this.root.hasClass("right-open");
      this.root.toggleClass("right-open", open);
      localStorage.setItem("nb-right", open ? "1" : "0");
    });
    const more = iconButton(bar, "more", "More actions", (e) => {
      e.stopPropagation();
      showMenu(this.noteMenu(), more);
    });
    this.viewEl = main.createDiv({ cls: "nb-view" });
    this.editorWrap = this.viewEl.createDiv({ cls: "nb-editor" });
    this.previewEl = this.viewEl.createDiv({ cls: "nb-preview markdown-rendered", attr: { tabindex: "-1" } });
    this.otherEl = this.viewEl.createDiv({ cls: "nb-other" });
    const status = main.createDiv("nb-status");
    this.statusEl = status.createSpan({ cls: "nb-save", attr: { role: "status" } });
    this.countEl = status.createSpan({ cls: "nb-count" });
    this.editor = createEditor(this.editorWrap, this.app, {
      onChange: () => this.onEdit(),
      sourcePath: () => this.file?.path ?? "",
      extraKeys: [{ key: "Mod-s", run: () => (void this.save(), true) }],
    });
    this.adapter = new EditorAdapter(this.editor);
    this.editor.dom.addEventListener("paste", (e) => void this.pasteImage(e), true);
    this.editor.dom.addEventListener("drop", (e) => void this.dropOnEditor(e), true);
  }

  private buildRight(body: HTMLElement): void {
    this.rightEl = body.createEl("aside", { cls: "nb-right", attr: { "aria-label": "Outline and backlinks" } });
  }

  // ---------------------------------------------------------------- events

  private wireEvents(): void {
    window.addEventListener("popstate", () => void this.route());
    window.addEventListener("hashchange", () => void this.route());
    const treeLater = debounce(() => this.renderTree(), 120);
    const refreshPreview = debounce(() => {
      if (this.file && this.mode !== "edit" && this.previewEl.querySelector(".block-language-dataview, .bases-view")) void this.renderPreview();
    }, 900);
    this.app.vault.on("create", treeLater);
    this.app.vault.on("create", debounce(() => this.updateReminders(), 300));
    this.app.vault.on("delete", (f: TAbstractFile) => {
      treeLater();
      if (this.file && (f === this.file || this.file.path.startsWith(f.path + "/"))) {
        this.file = null;
        void this.navigate("#", true);
      }
    });
    this.app.vault.on("rename", (f: TAbstractFile) => {
      treeLater();
      if (this.file && (f === this.file || this.file.path.startsWith(f.path + "/"))) {
        const h = hashFor(this.file.path);
        history.replaceState(null, "", h);
        this.routed = h;
        this.updateTitle();
      }
    });
    this.app.vault.on("modify", (f: TFile) => {
      if (f !== this.file) return;
      const disk = this.app.vault.cachedText(f);
      if (disk !== this.editor.state.doc.toString() && !this.dirty) setDoc(this.editor, disk, true);
      if (this.mode !== "edit") void this.renderPreview();
      this.renderRight();
    });
    this.app.metadataCache.on("changed", (f: TFile) => {
      if (f !== this.file) refreshPreview();
      else this.renderRight();
    });
    document.addEventListener("keydown", (e) => this.onKey(e));
    // pick up edits made in Obsidian, Box or another tab
    let lastScan = Date.now();
    const scan = () => {
      if (document.visibilityState !== "visible" || Date.now() - lastScan < 4000) return;
      lastScan = Date.now();
      void this.rescan(false);
    };
    window.addEventListener("focus", scan);
    document.addEventListener("visibilitychange", scan);
    window.addEventListener("beforeunload", (e) => {
      if (this.dirty) {
        void this.save();
        e.preventDefault();
      }
    });
    // files dropped anywhere else go to the data folder
    document.addEventListener("dragover", (e) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    });
    document.addEventListener("drop", (e) => {
      if (!e.dataTransfer?.files.length || e.defaultPrevented) return;
      e.preventDefault();
      void this.addFiles([...e.dataTransfer.files], String(this.plugin.settings.dataFolder ?? "Data"));
    });
  }

  private onKey(e: KeyboardEvent): void {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    const k = e.key.toLowerCase();
    if (k === "p" && !e.shiftKey) {
      e.preventDefault();
      this.palette();
    } else if (k === "o" && !e.shiftKey) {
      e.preventDefault();
      this.quickSwitcher();
    } else if (k === "e" && !e.shiftKey) {
      e.preventDefault();
      void this.setMode(this.mode === "read" ? "edit" : "read");
    } else if (k === "f" && e.shiftKey) {
      e.preventDefault();
      void this.navigate("#!search=");
    } else if (k === "s") {
      e.preventDefault();
      void this.save();
    } else if (k === "\\") {
      e.preventDefault();
      void this.setMode("split");
    }
  }

  private async rescan(manual: boolean): Promise<void> {
    try {
      await this.flush();
      const changed = await this.app.vault.rescan();
      if (manual) new Notice(changed ? "Updated from the folder" : "No changes found");
    } catch (e) {
      if (manual) new Notice(`Could not read the folder: ${(e as Error).message}`);
    }
  }

  // ---------------------------------------------------------------- routing

  async navigate(hash: string, replace = false): Promise<void> {
    if (location.hash !== hash && !(hash === "#" && location.hash === "")) {
      if (replace) history.replaceState(null, "", hash);
      else history.pushState(null, "", hash);
    }
    await this.route();
  }

  private async route(): Promise<void> {
    const h = location.hash;
    if (h === this.routed) return;
    this.routed = h;
    await this.flush();
    window.setTimeout(() => this.updateReminders(), 0);
    this.root.removeClass("left-overlay");
    if (h.startsWith("#!search=")) return this.showSearch(decodeURIComponent(h.slice(9)));
    if (h === "#!settings") return this.showSettings();
    if (h.startsWith("#!view=")) {
      await this.showView(decodeURIComponent(h.slice(7)));
      return;
    }
    if (h.startsWith("#/")) {
      const path = decodeURIComponent(h.slice(2));
      const f = this.app.vault.getAbstractFileByPath(path);
      if (f instanceof TFile) return this.showFile(f);
      this.showMessage("Not found", `There is no note “${path}” in this notebook.`);
      return;
    }
    const start = ["Start here.md", "Home.md", "Dashboards/Lab dashboard.md"].map((p) => this.app.vault.getFileByPath(p)).find(Boolean) ?? this.app.vault.getMarkdownFiles()[0];
    if (start) {
      history.replaceState(null, "", hashFor(start.path));
      this.routed = location.hash;
      return this.showFile(start);
    }
    this.showMessage("An empty notebook", "Create a note with the + button, or a new experiment with the flask.");
  }

  private setLayout(kind: "note" | "other", title: string): void {
    this.root.toggleClass("showing-note", kind === "note");
    this.root.toggleClass("showing-other", kind === "other");
    this.titleEl.setText(title);
    document.title = `${title} · Chem Notebook`;
  }

  private closeView(): void {
    if (this.view && !(this.view instanceof MarkdownView)) {
      void this.view.onClose();
      this.view.unload();
    }
    this.view = null;
    this.app.workspace.leaf.view = null;
    this.file = null;
    this.otherEl.empty();
    this.renderRight();
  }

  private showMessage(title: string, text: string): void {
    this.closeView();
    this.setLayout("other", title);
    const box = this.otherEl.createDiv("nb-empty-state");
    box.createEl("h2", { text: title });
    box.createEl("p", { text });
    this.highlightTree();
  }

  // ---------------------------------------------------------------- files

  private async showFile(file: TFile): Promise<void> {
    this.closeView();
    this.file = file;
    this.highlightTree();
    this.revealInTree(file.path);
    if (file.extension === "md" || file.extension === "base") {
      this.setLayout("note", file.extension === "md" ? file.basename : file.name);
      const text = await this.app.vault.read(file);
      setDoc(this.editor, text);
      this.dirty = false;
      this.setStatus("");
      const mv = new MarkdownView(this.app.workspace.leaf, file, this.adapter);
      this.view = mv;
      this.app.workspace.leaf.view = mv;
      this.root.toggleClass("is-base", file.extension === "base");
      await this.applyMode(true);
      this.renderRight();
      this.updateTitle();
      this.app.workspace.trigger("file-open", file);
      return;
    }
    this.setLayout("other", file.name);
    const box = this.otherEl.createDiv("nb-file-view");
    const actions = box.createDiv("nb-file-actions");
    actions.createSpan({ cls: "nb-muted", text: `${file.path} · ${formatSize(file.stat.size)}` });
    const dl = actions.createEl("button", { text: "Download", attr: { type: "button" } });
    dl.addEventListener("click", async () => downloadBlob(file.name, new Blob([await this.app.vault.readBinary(file)])));
    if (IMAGE_EXT.has(file.extension)) {
      box.createEl("img", { cls: "nb-image", attr: { alt: file.name, src: await fileUrl(this.app, file, this.otherEl) } });
    } else if (file.extension === "pdf") {
      box.createEl("iframe", { cls: "nb-pdf nb-pdf-full", attr: { title: file.name, src: await fileUrl(this.app, file, this.otherEl) } });
    } else if (TEXT_EXT.has(file.extension) && file.stat.size < 5_000_000) {
      const text = await this.app.vault.read(file);
      if (/^(csv|tsv|txt|dat|asc|mpt)$/.test(file.extension)) this.dataPreview(box, file, text);
      box.createEl("pre", { cls: "nb-text-file" }).createEl("code", { text: text.length > 200_000 ? text.slice(0, 200_000) + "\n…" : text });
    } else box.createEl("p", { cls: "nb-muted", text: "This kind of file cannot be shown here; download it to open it." });
  }

  /** For instrument files: a ready-made block to paste into a note. */
  private dataPreview(box: HTMLElement, file: TFile, text: string): void {
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    const hint = box.createDiv("nb-data-hint");
    hint.createEl("p", { text: `${lines.length} lines. Plot it in a note with one of these blocks (copy, then paste into an experiment):` });
    const kinds: [string, string][] = [
      ["Voltammogram", "```cv\nfile: " + file.path + "\nlabel: " + file.basename + "\npeaks: true\n```"],
      ["Electrolysis (current vs time)", "```ca\nfile: " + file.path + "\n```"],
      ["Spectrum or x–y data", "```plot\nfile: " + file.path + "\nlabel: " + file.basename + "\npeaks: 3\n```"],
    ];
    const row = hint.createDiv("nb-data-kinds");
    for (const [label, block] of kinds) {
      const b = row.createEl("button", { text: `Copy ${label.toLowerCase()} block`, attr: { type: "button" } });
      b.addEventListener("click", async () => {
        await navigator.clipboard.writeText(block + "\n");
        new Notice("Copied; paste it into a note");
      });
    }
    const out = hint.createDiv();
    void renderMarkdown(this.host, kinds[2][1], out, file.path);
  }

  private updateTitle(): void {
    if (!this.file) return;
    const f = this.file;
    this.titleEl.empty();
    const parts = f.parent && !f.parent.isRoot() ? f.parent.path.split("/") : [];
    for (const p of parts) {
      this.titleEl.createSpan({ cls: "nb-crumb", text: p });
      this.titleEl.createSpan({ cls: "nb-crumb-sep", text: "/" });
    }
    this.titleEl.createSpan({ cls: "nb-crumb-file", text: f.extension === "md" ? f.basename : f.name });
    document.title = `${f.basename} · Chem Notebook`;
  }

  private async setMode(m: Mode): Promise<void> {
    this.mode = m;
    localStorage.setItem("nb-mode", m);
    await this.applyMode(false);
  }

  private async applyMode(opening: boolean): Promise<void> {
    const m = this.mode;
    for (const [k, b] of Object.entries(this.modeButtons)) b.setAttribute("aria-pressed", String(k === m));
    this.root.toggleClass("mode-read", m === "read");
    this.root.toggleClass("mode-edit", m === "edit");
    this.root.toggleClass("mode-split", m === "split");
    if (!this.file) return;
    if (m !== "edit") await this.renderPreview(!opening);
    if (m !== "read") {
      this.editor.requestMeasure();
      if (!opening) this.editor.focus();
    }
    if (opening && this.pendingHeading) {
      this.scrollToHeading(this.pendingHeading);
      this.pendingHeading = "";
    } else if (opening) {
      this.previewEl.scrollTop = 0;
      this.editor.scrollDOM.scrollTop = 0;
    }
    this.updateCount();
  }

  private renderSeq = 0;
  private async renderPreview(keepScroll = true): Promise<void> {
    const file = this.file;
    if (!file) return;
    const seq = ++this.renderSeq;
    const text = this.editor.state.doc.toString();
    const next = createDiv();
    next.className = "nb-preview-inner";
    if (file.extension === "base") {
      next.addClass("markdown-preview-section");
      renderBase(text, next, { app: this.app, index: this.index, sourcePath: file.path, viewKey: file.path });
      wireLinks(next, this.host, file.path);
    } else await renderNote(this.host, file, text, next);
    if (seq !== this.renderSeq || this.file !== file) return;
    const top = this.previewEl.scrollTop;
    this.previewEl.empty();
    this.previewEl.appendChild(next);
    if (keepScroll) this.previewEl.scrollTop = top;
  }

  private onEditPreview = debounce(() => {
    if (this.mode === "split") void this.renderPreview();
  }, 450);
  private onEditSave = debounce(() => void this.save(), 800);

  private onEdit(): void {
    this.dirty = true;
    this.setStatus("Unsaved changes");
    this.onEditSave();
    this.onEditPreview();
    this.updateCount();
  }

  private setStatus(s: string): void {
    this.statusEl.setText(s);
  }

  private updateCount(): void {
    if (!this.file || this.file.extension !== "md") {
      this.countEl.setText("");
      return;
    }
    const body = splitFrontmatter(this.editor.state.doc.toString()).body;
    const words = (body.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
    this.countEl.setText(`${words.toLocaleString()} words`);
  }

  /** Writes the editor's text to the notebook. */
  async save(): Promise<void> {
    this.saving = this.saving.then(async () => {
      const file = this.file;
      if (!this.dirty || !file) return;
      const text = this.editor.state.doc.toString();
      this.dirty = false;
      this.setStatus("Saving…");
      try {
        const st = await this.store.stat(file.path);
        if (st && st.mtime > file.stat.mtime + 2000 && st.size !== file.stat.size) {
          const ok = await confirmDialog(this.app, "Changed somewhere else", `“${file.basename}” was changed outside this page (in Obsidian, Box or another tab) since you opened it. Save your version over it?`, "Save mine", true);
          if (!ok) {
            this.setStatus("Not saved");
            await this.app.vault.rescan();
            return;
          }
        }
        await this.app.vault.modify(file, text);
        this.setStatus("Saved");
      } catch (e) {
        this.dirty = true;
        this.setStatus("Not saved");
        new Notice(`Could not save: ${(e as Error).message}`);
      }
    });
    return this.saving;
  }

  private async flush(): Promise<void> {
    this.onEditSave.cancel();
    if (this.dirty) await this.save();
    else await this.saving;
  }

  private scrollToHeading(heading: string): void {
    const want = heading.replace(/^#/, "").trim().toLowerCase();
    if (this.mode !== "edit") {
      const h = [...this.previewEl.querySelectorAll<HTMLElement>("[data-heading]")].find((x) => (x.dataset.heading ?? "").trim().toLowerCase() === want);
      h?.scrollIntoView({ block: "start" });
    }
    if (this.mode !== "read" && this.file) {
      const hd = this.app.metadataCache.getFileCache(this.file)?.headings?.find((x) => x.heading.trim().toLowerCase() === want);
      if (hd) this.adapter.setCursor({ line: hd.position.start.line, ch: 0 });
    }
  }

  private async toggleTask(path: string, line: number): Promise<void> {
    const f = this.app.vault.getFileByPath(path);
    if (!f) return;
    if (f === this.file) {
      await this.flush();
      const text = toggleTask(this.editor.state.doc.toString(), line);
      setDoc(this.editor, text, true);
      this.dirty = true;
      await this.save();
    } else await this.app.vault.process(f, (t) => toggleTask(t, line));
  }

  // ---------------------------------------------------------------- WorkspaceHost

  activeFile(): TFile | null {
    return this.file;
  }
  activeView(): View | null {
    return this.view;
  }
  async openFile(file: TFile): Promise<void> {
    await this.navigate(hashFor(file.path));
  }
  async openView(type: string): Promise<View | null> {
    await this.navigate(`#!view=${encodeURIComponent(type)}`);
    return this.view;
  }
  async openLink(linktext: string, sourcePath: string): Promise<void> {
    const hash = linktext.indexOf("#");
    const path = hash >= 0 ? linktext.slice(0, hash) : linktext;
    const heading = hash >= 0 ? linktext.slice(hash + 1) : "";
    if (!path && heading) {
      this.scrollToHeading(heading);
      return;
    }
    let f = this.app.metadataCache.getFirstLinkpathDest(path, sourcePath) ?? this.app.vault.getFileByPath(path);
    if (!f) {
      const ok = await confirmDialog(this.app, "Create note?", `“${path}” does not exist yet. Create it?`, "Create");
      if (!ok) return;
      const dir = sourcePath.includes("/") ? sourcePath.slice(0, sourcePath.lastIndexOf("/")) : "";
      const target = path.includes("/") ? `${path}.md` : `${dir ? dir + "/" : ""}${path}.md`;
      f = await this.app.vault.create(normalizePath(target.replace(/\.md\.md$/, ".md")), `# ${path.split("/").pop()}\n\n`);
    }
    this.pendingHeading = heading;
    if (f === this.file && heading) {
      this.scrollToHeading(heading);
      this.pendingHeading = "";
      return;
    }
    await this.navigate(hashFor(f.path));
  }
  async editorForCommand(): Promise<{ editor: Editor; view: MarkdownView } | null> {
    if (!(this.view instanceof MarkdownView) || this.file?.extension !== "md") {
      new Notice("Open a note first");
      return null;
    }
    if (this.mode === "read") await this.setMode(window.innerWidth > 1100 ? "split" : "edit");
    this.editor.focus();
    return { editor: this.adapter, view: this.view };
  }

  private async showView(type: string): Promise<void> {
    this.closeView();
    const factory = this.app.viewRegistry.get(type);
    if (!factory) return this.showMessage("Not available", `No view called ${type}.`);
    const v = factory(this.app.workspace.leaf);
    this.view = v;
    this.app.workspace.leaf.view = v;
    this.setLayout("other", v.getDisplayText());
    this.otherEl.appendChild(v.containerEl);
    v.load();
    await v.onOpen();
    this.highlightTree();
  }

  // ---------------------------------------------------------------- tree

  private saveExpanded(): void {
    localStorage.setItem(`nb-open:${this.store.name}`, JSON.stringify([...this.expanded]));
  }

  private revealInTree(path: string): void {
    const parts = path.split("/");
    let changed = false;
    for (let i = 1; i < parts.length; i++) {
      const p = parts.slice(0, i).join("/");
      if (!this.expanded.has(p)) {
        this.expanded.add(p);
        changed = true;
      }
    }
    if (changed) {
      this.saveExpanded();
      this.renderTree();
    }
    this.treeEl.querySelector(".nb-tree-item.is-active")?.scrollIntoView({ block: "nearest" });
  }

  private highlightTree(): void {
    for (const el of this.treeEl.querySelectorAll(".nb-tree-item.is-active")) el.removeClass("is-active");
    if (this.file) this.treeEl.querySelector(`.nb-tree-item[data-path="${CSS.escape(this.file.path)}"]`)?.addClass("is-active");
  }

  renderTree(): void {
    const scroll = this.treeEl.scrollTop;
    this.treeEl.empty();
    this.renderFolder(this.app.vault.getRoot(), this.treeEl, 0);
    this.highlightTree();
    this.treeEl.scrollTop = scroll;
  }

  private renderFolder(folder: TFolder, parent: HTMLElement, depth: number): void {
    const kids = [...folder.children].sort((a, b) => {
      const fa = a instanceof TFolder ? 0 : 1;
      const fb = b instanceof TFolder ? 0 : 1;
      return fa - fb || a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
    });
    for (const k of kids) {
      const isFolder = k instanceof TFolder;
      const open = isFolder && this.expanded.has(k.path);
      const item = parent.createEl("button", {
        cls: `nb-tree-item ${isFolder ? "nb-tree-folder" : "nb-tree-file"}`,
        attr: { type: "button", "data-path": k.path, role: "treeitem", draggable: "true", style: `--depth:${depth}`, ...(isFolder ? { "aria-expanded": String(open) } : {}) },
      });
      if (isFolder) {
        const ch = item.createSpan({ cls: `nb-tree-chevron${open ? " is-open" : ""}` });
        ch.innerHTML = icon("chevron", 14);
        item.createSpan({ cls: "nb-tree-name", text: k.name });
      } else {
        const f = k as TFile;
        item.createSpan({ cls: "nb-tree-name", text: f.extension === "md" ? f.basename : f.name });
        if (f.extension !== "md") item.createSpan({ cls: "nb-tree-ext", text: f.extension });
      }
      item.addEventListener("click", () => {
        if (isFolder) {
          if (open) this.expanded.delete(k.path);
          else this.expanded.add(k.path);
          this.saveExpanded();
          this.renderTree();
        } else {
          void this.navigate(hashFor(k.path));
          if (window.innerWidth < 900) this.root.addClass("left-closed");
        }
      });
      item.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        showMenu(this.itemMenu(k), e);
      });
      item.addEventListener("dragstart", (e) => e.dataTransfer?.setData("application/x-nb-path", k.path));
      if (isFolder) {
        item.addEventListener("dragover", (e) => {
          if (e.dataTransfer?.types.includes("application/x-nb-path") || e.dataTransfer?.types.includes("Files")) {
            e.preventDefault();
            item.addClass("is-drop");
          }
        });
        item.addEventListener("dragleave", () => item.removeClass("is-drop"));
        item.addEventListener("drop", (e) => {
          e.preventDefault();
          e.stopPropagation();
          item.removeClass("is-drop");
          if (e.dataTransfer?.files.length) return void this.addFiles([...e.dataTransfer.files], k.path);
          const from = e.dataTransfer?.getData("application/x-nb-path");
          const src = from ? this.app.vault.getAbstractFileByPath(from) : null;
          if (src && src !== k && !k.path.startsWith(src.path + "/")) void this.move(src, `${k.path}/${src.name}`);
        });
      }
      if (open) this.renderFolder(k as TFolder, parent, depth + 1);
    }
  }

  private itemMenu(k: TAbstractFile): (MenuItem | "-")[] {
    const items: (MenuItem | "-")[] = [];
    if (k instanceof TFolder) {
      items.push({ title: "New note here", icon: "file-plus", action: () => this.newNote(k.path) });
      items.push({ title: "New folder here", icon: "folder-plus", action: () => this.newFolder(k.path) });
      items.push({ title: "Add files here", icon: "upload", action: () => this.upload(k.path) });
      items.push("-");
    } else {
      items.push({ title: "Open", icon: "file", action: () => this.navigate(hashFor(k.path)) });
      items.push({ title: "Download", icon: "download", action: async () => downloadBlob(k.name, new Blob([await this.app.vault.readBinary(k as TFile)])) });
      if ((k as TFile).extension === "md") items.push({ title: "Copy link", icon: "link", action: () => navigator.clipboard.writeText(`[[${this.app.metadataCache.fileToLinktext(k as TFile, "")}]]`).then(() => new Notice("Link copied")) });
    }
    items.push({ title: "Rename…", icon: "edit", action: () => this.rename(k) });
    items.push({ title: "Move to folder…", icon: "folder", action: () => this.moveTo(k) });
    items.push("-");
    items.push({ title: "Delete", icon: "trash", danger: true, action: () => this.remove(k) });
    return items;
  }

  private noteMenu(): (MenuItem | "-")[] {
    const items: (MenuItem | "-")[] = [];
    const f = this.file;
    if (f) {
      items.push({ title: "Print or save as PDF", icon: "printer", action: () => this.print() });
      items.push({ title: "Download this note", icon: "download", action: async () => downloadBlob(f.name, new Blob([await this.app.vault.read(f)], { type: "text/markdown" })) });
      items.push({ title: "Copy link", icon: "link", action: () => navigator.clipboard.writeText(`[[${this.app.metadataCache.fileToLinktext(f, "")}]]`).then(() => new Notice("Link copied")) });
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      if (fm?.type === "experiment") {
        items.push("-");
        items.push({ title: "Set status…", icon: "board", action: () => this.app.commands.executeCommandById("chem-notebook:set-status") });
        items.push({ title: "Repeat this experiment", icon: "refresh", action: () => this.app.commands.executeCommandById("chem-notebook:repeat-experiment") });
        items.push({ title: "Copy SI text", icon: "report", action: () => this.app.commands.executeCommandById("chem-notebook:copy-si") });
      }
      items.push("-");
      items.push({ title: "Rename…", icon: "edit", action: () => this.rename(f) });
      items.push({ title: "Move to folder…", icon: "folder", action: () => this.moveTo(f) });
      items.push({ title: "Delete", icon: "trash", danger: true, action: () => this.remove(f) });
    } else items.push({ title: "New note", icon: "file-plus", action: () => this.newNote() });
    return items;
  }

  // ---------------------------------------------------------------- file actions

  private currentFolder(): string {
    const p = this.file?.parent;
    return p && !p.isRoot() ? p.path : "";
  }

  private async uniquePath(folder: string, name: string, ext: string): Promise<string> {
    const base = normalizePath(`${folder ? folder + "/" : ""}${name}`);
    let path = `${base}.${ext}`;
    for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = `${base} ${n}.${ext}`;
    return path;
  }

  async newNote(folder = this.currentFolder()): Promise<void> {
    const name = await promptText(this.app, "New note", { label: "Title", placeholder: "e.g. Group meeting notes", action: "Create", desc: folder ? `In ${folder}/` : "At the top of the notebook" });
    if (!name) return;
    const clean = name.replace(/[\\/:*?"<>|#^[\]]/g, "-").trim();
    const f = await this.app.vault.create(await this.uniquePath(folder, clean, "md"), `# ${name}\n\n`);
    this.mode = this.mode === "read" ? (window.innerWidth > 1100 ? "split" : "edit") : this.mode;
    localStorage.setItem("nb-mode", this.mode);
    await this.navigate(hashFor(f.path));
    this.adapter.setCursor({ line: 2, ch: 0 });
    this.editor.focus();
  }

  private async newFolder(parent: string): Promise<void> {
    const name = await promptText(this.app, "New folder", { label: "Name", action: "Create", desc: parent ? `Inside ${parent}/` : undefined });
    if (!name) return;
    const path = normalizePath(`${parent ? parent + "/" : ""}${name.replace(/[\\:*?"<>|]/g, "-")}`);
    try {
      await this.app.vault.createFolder(path);
      this.expanded.add(path);
      this.saveExpanded();
      this.renderTree();
    } catch (e) {
      new Notice((e as Error).message);
    }
  }

  private async rename(k: TAbstractFile): Promise<void> {
    const isMd = k instanceof TFile && k.extension === "md";
    const current = isMd ? (k as TFile).basename : k.name;
    const name = await promptText(this.app, "Rename", { label: "New name", value: current, action: "Rename", select: isMd ? "all" : "name", desc: isMd ? "Links to this note in other notes are updated." : undefined });
    if (!name || name === current) return;
    const dir = k.parent && !k.parent.isRoot() ? k.parent.path + "/" : "";
    const target = normalizePath(dir + name.replace(/[\\/:*?"<>|]/g, "-") + (isMd ? ".md" : ""));
    await this.move(k, target);
  }

  private async moveTo(k: TAbstractFile): Promise<void> {
    const folders = this.app.vault.getAllLoadedFiles().filter((f): f is TFolder => f instanceof TFolder && f !== k && !f.path.startsWith(k.path + "/")).map((f) => (f.isRoot() ? "/" : f.path)).sort();
    const choice = await chooseOne(this.app, folders, "Move to which folder?");
    if (!choice) return;
    await this.move(k, normalizePath(`${choice === "/" ? "" : choice + "/"}${k.name}`));
  }

  private async move(k: TAbstractFile, target: string): Promise<void> {
    try {
      await this.flush();
      const n = await this.app.fileManager.renameFile(k, target);
      new Notice(n ? `Renamed; updated links in ${n} note${n === 1 ? "" : "s"}` : "Done");
    } catch (e) {
      new Notice(`Could not move: ${(e as Error).message}`);
    }
  }

  private async remove(k: TAbstractFile): Promise<void> {
    const what = k instanceof TFolder ? `the folder “${k.name}” and everything in it` : `“${k.name}”`;
    const ok = await confirmDialog(this.app, "Delete?", `Move ${what} to the notebook's .trash folder? You can get it back from there with Obsidian or your file explorer.`, "Delete", true);
    if (!ok) return;
    try {
      if (k === this.file) {
        this.dirty = false;
        this.onEditSave.cancel();
      }
      await this.app.vault.trash(k);
      new Notice("Moved to .trash");
    } catch (e) {
      new Notice(`Could not delete: ${(e as Error).message}`);
    }
  }

  private upload(folder: string): void {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.addEventListener("change", () => void this.addFiles([...(input.files ?? [])], folder));
    input.click();
  }

  /** Copies files from the computer into the notebook. Returns the created paths. */
  private async addFiles(files: File[], folder: string): Promise<string[]> {
    const done: string[] = [];
    for (const file of files) {
      const dot = file.name.lastIndexOf(".");
      const base = dot > 0 ? file.name.slice(0, dot) : file.name;
      const ext = dot > 0 ? file.name.slice(dot + 1) : "";
      let path = normalizePath(`${folder ? folder + "/" : ""}${file.name}`);
      for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = normalizePath(`${folder ? folder + "/" : ""}${base} ${n}${ext ? "." + ext : ""}`);
      try {
        await this.app.vault.createBinary(path, await file.arrayBuffer());
        done.push(path);
      } catch (e) {
        new Notice(`${file.name}: ${(e as Error).message}`);
      }
    }
    if (done.length) {
      new Notice(done.length === 1 ? `Added ${done[0]}` : `Added ${done.length} files to ${folder || "the notebook"}`);
      if (folder) {
        this.expanded.add(folder);
        this.saveExpanded();
        this.renderTree();
      }
    }
    return done;
  }

  private async pasteImage(e: ClipboardEvent): Promise<void> {
    const item = [...(e.clipboardData?.items ?? [])].find((i) => i.kind === "file" && i.type.startsWith("image/"));
    if (!item || !this.file) return;
    e.preventDefault();
    e.stopPropagation();
    const blob = item.getAsFile();
    if (!blob) return;
    const ext = item.type.split("/")[1].replace("jpeg", "jpg").replace("svg+xml", "svg");
    const name = `Pasted image ${formatPattern(new Date(), "yyyyMMddHHmmss")}.${ext}`;
    const [path] = await this.addFiles([new File([blob], name, { type: item.type })], String(this.plugin.settings.dataFolder ?? "Data"));
    if (path) this.adapter.replaceSelection(`![[${path.split("/").pop()}]]`);
  }

  private async dropOnEditor(e: DragEvent): Promise<void> {
    if (!e.dataTransfer?.files.length || !this.file) return;
    e.preventDefault();
    e.stopPropagation();
    const paths = await this.addFiles([...e.dataTransfer.files], String(this.plugin.settings.dataFolder ?? "Data"));
    const pos = this.editor.posAtCoords({ x: e.clientX, y: e.clientY });
    if (pos !== null) this.editor.dispatch({ selection: { anchor: pos } });
    const text = paths
      .map((p) => {
        const name = p.split("/").pop()!;
        return /\.(png|jpe?g|gif|svg|webp|pdf)$/i.test(name) ? `![[${name}]]` : /\.(csv|txt|dat|tsv|mpt|asc)$/i.test(name) ? "```plot\nfile: " + p + "\n```" : `[[${name}]]`;
      })
      .join("\n");
    if (text) this.adapter.replaceSelection(text + "\n");
  }

  private async print(): Promise<void> {
    if (this.mode === "edit") await this.setMode("read");
    window.setTimeout(() => window.print(), 300);
  }

  async openToday(): Promise<void> {
    let cfg: { folder?: string; format?: string; template?: string } = {};
    try {
      cfg = JSON.parse(await this.app.vault.adapter.read(".obsidian/daily-notes.json"));
    } catch {
      /* defaults */
    }
    const now = new Date();
    const name = formatPattern(now, cfg.format || "YYYY-MM-DD");
    const folder = cfg.folder ?? "Journal";
    const path = normalizePath(`${folder ? folder + "/" : ""}${name}.md`);
    let f = this.app.vault.getFileByPath(path);
    if (!f) {
      let tpl = `# ${name}\n\n`;
      const tf = cfg.template ? this.app.vault.getFileByPath(cfg.template.endsWith(".md") ? cfg.template : `${cfg.template}.md`) : null;
      if (tf) tpl = await this.app.vault.read(tf);
      const filled = tpl
        .replace(/\{\{\s*date:([^}]+)\}\}/g, (_m, fmt: string) => formatPattern(now, fmt.trim()))
        .replace(/\{\{\s*time:([^}]+)\}\}/g, (_m, fmt: string) => formatPattern(now, fmt.trim()))
        .replace(/\{\{\s*date\s*\}\}/g, formatPattern(now, "YYYY-MM-DD"))
        .replace(/\{\{\s*time\s*\}\}/g, formatPattern(now, "HH:mm"))
        .replace(/\{\{\s*title\s*\}\}/g, name);
      f = await this.app.vault.create(path, filled);
    }
    await this.navigate(hashFor(f.path));
  }

  // ---------------------------------------------------------------- right panel

  private renderRight(): void {
    const el = this.rightEl;
    if (!el) return;
    el.empty();
    const f = this.file;
    if (!f || f.extension !== "md") {
      el.createDiv({ cls: "nb-muted nb-right-empty", text: "Open a note to see its outline and backlinks." });
      return;
    }
    const cache = this.app.metadataCache.getFileCache(f);
    const outline = el.createDiv("nb-panel");
    outline.createEl("h3", { text: "Outline" });
    const heads = cache?.headings ?? [];
    if (!heads.length) outline.createDiv({ cls: "nb-muted", text: "No headings" });
    for (const h of heads) {
      const b = outline.createEl("button", { cls: "nb-outline-item", text: plainHeading(h.heading), attr: { type: "button", style: `--level:${h.level}` } });
      b.addEventListener("click", () => this.scrollToHeading(h.heading));
    }
    const back = el.createDiv("nb-panel");
    const links = this.app.metadataCache.backlinks(f);
    back.createEl("h3", { text: `Linked from (${links.length})` });
    if (!links.length) back.createDiv({ cls: "nb-muted", text: "No notes link here yet" });
    for (const [p] of links) {
      const src = this.app.vault.getFileByPath(p);
      if (!src) continue;
      const fm = this.app.metadataCache.getFileCache(src)?.frontmatter;
      const b = back.createEl("button", { cls: "nb-backlink", attr: { type: "button" } });
      b.createDiv({ cls: "nb-backlink-name", text: src.basename });
      if (fm?.title && fm.title !== src.basename) b.createDiv({ cls: "nb-muted", text: String(fm.title) });
      b.addEventListener("click", () => void this.navigate(hashFor(p)));
    }
    const tags = allTags(cache);
    if (tags.length) {
      const t = el.createDiv("nb-panel");
      t.createEl("h3", { text: "Tags" });
      const row = t.createDiv("nb-tag-row");
      for (const tag of tags) {
        const a = row.createEl("button", { cls: "tag", text: tag, attr: { type: "button" } });
        a.addEventListener("click", () => void this.navigate(`#!search=${encodeURIComponent(tag)}`));
      }
    }
  }

  // ---------------------------------------------------------------- search

  private showSearch(query: string): void {
    this.closeView();
    this.setLayout("other", "Search");
    this.highlightTree();
    const box = this.otherEl.createDiv("nb-search");
    const input = box.createEl("input", { cls: "nb-search-input", type: "search", placeholder: "Words, a #tag, or a property like status:running", value: query, attr: { "aria-label": "Search the notebook" } });
    const info = box.createDiv("nb-muted");
    const results = box.createDiv("nb-search-results");
    const run = () => {
      results.empty();
      const q = input.value.trim();
      history.replaceState(null, "", `#!search=${encodeURIComponent(q)}`);
      this.routed = location.hash;
      if (!q) {
        info.setText("Type to search all notes.");
        return;
      }
      const terms = q.split(/\s+/).filter(Boolean);
      const hits: { f: TFile; score: number; lines: string[] }[] = [];
      for (const f of this.app.vault.getMarkdownFiles()) {
        const text = this.app.vault.cachedText(f);
        const cache = this.app.metadataCache.getFileCache(f);
        const lower = text.toLowerCase();
        let ok = true;
        let score = 0;
        for (const term of terms) {
          const prop = /^([\w-]+):(.+)$/.exec(term);
          if (term.startsWith("#")) {
            const tags = allTags(cache).map((x) => x.toLowerCase());
            if (!tags.some((x) => x === term.toLowerCase() || x.startsWith(term.toLowerCase() + "/"))) ok = false;
          } else if (prop && prop[1] !== "http" && prop[1] !== "https") {
            const v = cache?.frontmatter?.[prop[1]];
            if (v === undefined || !String(Array.isArray(v) ? v.join(" ") : v).toLowerCase().includes(prop[2].toLowerCase())) ok = false;
          } else if (!lower.includes(term.toLowerCase()) && !f.basename.toLowerCase().includes(term.toLowerCase())) ok = false;
          if (f.basename.toLowerCase().includes(term.toLowerCase())) score += 5;
        }
        if (!ok) continue;
        const lines = text
          .split("\n")
          .filter((l) => terms.some((t) => !t.startsWith("#") && !t.includes(":") && l.toLowerCase().includes(t.toLowerCase())))
          .slice(0, 3);
        hits.push({ f, score: score + lines.length, lines });
      }
      hits.sort((a, b) => b.score - a.score || a.f.basename.localeCompare(b.f.basename));
      info.setText(`${hits.length} note${hits.length === 1 ? "" : "s"}`);
      for (const h of hits.slice(0, 200)) {
        const card = results.createEl("button", { cls: "nb-search-hit", attr: { type: "button" } });
        card.createDiv({ cls: "nb-search-name", text: h.f.basename });
        card.createDiv({ cls: "nb-muted nb-search-path", text: h.f.parent && !h.f.parent.isRoot() ? h.f.parent.path : "" });
        for (const l of h.lines) highlight(card.createDiv("nb-search-line"), l.trim().slice(0, 220), terms);
        card.addEventListener("click", () => void this.navigate(hashFor(h.f.path)));
      }
    };
    input.addEventListener("input", debounce(run, 150));
    run();
    window.setTimeout(() => input.focus(), 0);
  }

  // ---------------------------------------------------------------- palette, switcher

  private palette(): void {
    const app = this.app;
    const m = new (class extends SuggestModal<{ id: string; name: string }> {
      getSuggestions(q: string) {
        const words = q.toLowerCase().split(/\s+/).filter(Boolean);
        return app.commands
          .available()
          .filter((c) => words.every((w) => c.name.toLowerCase().includes(w)))
          .sort((a, b) => a.name.localeCompare(b.name));
      }
      renderSuggestion(c: { id: string; name: string }, el: HTMLElement) {
        el.setText(c.name);
      }
      onChooseSuggestion(c: { id: string }) {
        void app.commands.executeCommandById(c.id);
      }
    })(app);
    m.setPlaceholder("Type a command (new experiment, insert NMR, export…)");
    m.open();
  }

  quickSwitcher(): void {
    const app = this.app;
    const shell = this;
    type Item = { file?: TFile; create?: string; label: string; detail: string };
    const m = new (class extends SuggestModal<Item> {
      getSuggestions(q: string): Item[] {
        const words = q.toLowerCase().split(/\s+/).filter(Boolean);
        const out: (Item & { score: number })[] = [];
        for (const f of app.vault.getFiles()) {
          const fm = f.extension === "md" ? app.metadataCache.getFileCache(f)?.frontmatter : undefined;
          const aliases = Array.isArray(fm?.aliases) ? (fm!.aliases as unknown[]).map(String) : [];
          const hay = [f.basename, f.path, String(fm?.title ?? ""), ...aliases].join(" ").toLowerCase();
          if (!words.every((w) => hay.includes(w))) continue;
          const score = words.length ? (f.basename.toLowerCase().startsWith(words[0]) ? 3 : f.basename.toLowerCase().includes(words[0]) ? 2 : 1) : 0;
          out.push({ file: f, label: f.extension === "md" ? f.basename : f.name, detail: [fm?.title && fm.title !== f.basename ? String(fm.title) : "", f.parent && !f.parent.isRoot() ? f.parent.path : ""].filter(Boolean).join(" · "), score: score + (f.extension === "md" ? 0.5 : 0) });
        }
        out.sort((a, b) => b.score - a.score || (b.file!.stat.mtime - a.file!.stat.mtime));
        const items: Item[] = out.slice(0, 60);
        if (q.trim()) items.push({ create: q.trim(), label: `Create note “${q.trim()}”`, detail: "Enter" });
        return items;
      }
      renderSuggestion(it: Item, el: HTMLElement) {
        el.createDiv({ cls: "suggestion-title", text: it.label });
        if (it.detail) el.createDiv({ cls: "suggestion-note", text: it.detail });
      }
      onChooseSuggestion(it: Item) {
        if (it.file) void shell.navigate(hashFor(it.file.path));
        else if (it.create) void (async () => {
          const f = await app.vault.create(await shell.uniquePath(shell.currentFolder(), it.create!.replace(/[\\/:*?"<>|#^[\]]/g, "-"), "md"), `# ${it.create}\n\n`);
          await shell.navigate(hashFor(f.path));
        })();
      }
    })(app);
    m.setPlaceholder("Find a note by name, title or alias");
    m.open();
  }

  private registerAppCommands(): void {
    const add = (id: string, name: string, callback: () => unknown) => this.app.commands.add({ id: `app:${id}`, name, callback });
    add("new-note", "New note", () => this.newNote());
    add("new-folder", "New folder", () => this.newFolder(this.currentFolder()));
    add("today", "Open today's journal note", () => this.openToday());
    add("search", "Search all notes", () => this.navigate("#!search="));
    add("switcher", "Jump to a note", () => this.quickSwitcher());
    add("read", "Reading view", () => this.setMode("read"));
    add("edit", "Editing view", () => this.setMode("edit"));
    add("split", "Side-by-side view", () => this.setMode("split"));
    add("settings", "Settings", () => this.navigate("#!settings"));
    add("backup", "Download a backup of the whole notebook (ZIP)", () => this.backup());
    add("rescan", "Reload changes made outside this page", () => this.rescan(true));
    add("switch", "Open another notebook", () => this.opts.onSwitchNotebook());
    add("upload", "Add files to the notebook", () => this.upload(String(this.plugin.settings.dataFolder ?? "Data")));
    add("print", "Print or save this note as PDF", () => this.print());
    this.app.commands.add({ id: "app:rename", name: "Rename this note", checkCallback: (c) => (this.file ? (c || void this.rename(this.file), true) : false) });
    this.app.commands.add({ id: "app:delete", name: "Delete this note", checkCallback: (c) => (this.file ? (c || void this.remove(this.file), true) : false) });
  }

  // ---------------------------------------------------------------- backup

  async backup(): Promise<void> {
    new Notice("Collecting files…");
    const entries = (await this.store.list(true)).filter((e) => e.kind === "file" && !e.path.includes("/rdkit/"));
    const files: Record<string, Uint8Array> = {};
    for (const e of entries) files[`${this.store.name}/${e.path}`] = new Uint8Array(await this.store.readBinary(e.path));
    files[`${this.store.name}/.backup-info.txt`] = strToU8(`Chem Notebook backup, ${new Date().toISOString()}\n${entries.length} files. Unzip and open the folder in the website (Open a folder) or in Obsidian.\n`);
    zip(files, { level: 6 }, (err, data) => {
      if (err) return void new Notice(`Backup failed: ${err.message}`);
      downloadBlob(`${this.store.name} ${formatPattern(new Date(), "yyyy-MM-dd")}.zip`, new Blob([data], { type: "application/zip" }));
    });
  }

  // ---------------------------------------------------------------- settings

  private showSettings(): void {
    this.closeView();
    this.setLayout("other", "Settings");
    this.highlightTree();
    const page = this.otherEl.createDiv("nb-settings");
    new Setting(page).setName("Notebook").setHeading();
    const where = new Setting(page).setName(this.store.kind === "folder" ? `Folder: ${this.store.name}` : "Kept in this browser");
    where.setDesc(
      this.store.kind === "folder"
        ? "Every change is saved straight into this folder on your computer. If it is inside Box Drive or OneDrive, it is also backed up to that cloud. Obsidian can open the same folder."
        : "Notes live in this browser's storage for this site, on this computer only. Download a backup now and then, or move to a folder (Box Drive, OneDrive) with “Open another notebook”.",
    );
    where.addButton((b) => b.setButtonText("Open another notebook").onClick(() => this.opts.onSwitchNotebook()));
    new Setting(page)
      .setName("Backup")
      .setDesc("A ZIP of every note, data file and setting in this notebook.")
      .addButton((b) => b.setButtonText("Download backup").setCta().onClick(() => void this.backup()));
    new Setting(page)
      .setName("Changes made elsewhere")
      .setDesc("The page checks the folder when you come back to it. Check now after editing in Obsidian or syncing.")
      .addButton((b) => b.setButtonText("Check now").onClick(() => void this.rescan(true)));

    new Setting(page).setName("Appearance").setHeading();
    new Setting(page).setName("Theme").addDropdown((d) =>
      d
        .addOptions({ auto: "Same as the computer", light: "Light", dark: "Dark" })
        .setValue(localStorage.getItem("nb-theme") ?? "auto")
        .onChange((v) => {
          localStorage.setItem("nb-theme", v);
          applyTheme();
        }),
    );
    new Setting(page).setName("Text size").addDropdown((d) =>
      d
        .addOptions({ "14": "Small", "16": "Normal", "18": "Large", "20": "Larger" })
        .setValue(localStorage.getItem("nb-font") ?? "16")
        .onChange((v) => {
          localStorage.setItem("nb-font", v);
          applyTheme();
        }),
    );
    new Setting(page)
      .setName("Readable line length")
      .setDesc("Keeps lines to a comfortable width on wide screens.")
      .addToggle((t) =>
        t.setValue(localStorage.getItem("nb-wide") !== "1").onChange((v) => {
          localStorage.setItem("nb-wide", v ? "0" : "1");
          applyTheme();
        }),
      );
    const install = this.opts.installPrompt();
    if (install) new Setting(page).setName("Install as an app").setDesc("Adds Chem Notebook to the Start menu with its own window. It keeps working without internet.").addButton((b) => b.setButtonText("Install").setCta().onClick(() => void install()));

    for (const tab of this.app.settingTabs) {
      tab.display();
      page.appendChild(tab.containerEl);
    }
    new Setting(page).setName("About").setHeading();
    const about = page.createDiv("nb-about");
    about.createEl("p", { text: `Chem Notebook ${this.opts.version}. The website only delivers the program: your notes are read and written on this computer and are never uploaded by it. The one exception is the optional DOI look-up at Crossref (switch above).` });
    const p = about.createEl("p");
    p.appendText("Open source: ");
    p.createEl("a", { text: "source code on GitHub", href: "https://github.com/sahilsaharan-chemistry/chem-lab-notebook", attr: { target: "_blank", rel: "noopener" } });
    p.appendText(" · ");
    p.createEl("a", { text: "third-party licenses", href: "./THIRD-PARTY-NOTICES.txt", attr: { target: "_blank" } });
  }
}

// ---------------------------------------------------------------- helpers

export function hashFor(path: string): string {
  return "#/" + path.split("/").map(encodeURIComponent).join("/");
}

/** Heading text without Markdown marks, for the outline. */
function plainHeading(s: string): string {
  return s
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~=]/g, "")
    .trim();
}

function formatSize(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function highlight(el: HTMLElement, text: string, terms: string[]): void {
  const plain = terms.filter((t) => !t.startsWith("#") && !t.includes(":"));
  if (!plain.length) {
    el.setText(text);
    return;
  }
  const re = new RegExp(`(${plain.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  for (const part of text.split(re)) {
    if (re.test(part)) el.createEl("mark", { text: part });
    else el.appendText(part);
    re.lastIndex = 0;
  }
}

function createDiv(): HTMLDivElement {
  return document.createElement("div");
}

export function applyTheme(): void {
  const pref = localStorage.getItem("nb-theme") ?? "auto";
  const dark = pref === "dark" || (pref === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.body.toggleClass("theme-dark", dark);
  document.body.toggleClass("theme-light", !dark);
  document.documentElement.style.setProperty("--editor-font-size", `${localStorage.getItem("nb-font") ?? "16"}px`);
  document.documentElement.style.setProperty("--line-width", localStorage.getItem("nb-wide") === "1" ? "none" : "760px");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#1e1e1e" : "#ffffff");
}
