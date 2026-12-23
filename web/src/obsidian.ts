/**
 * A small stand-in for the part of the Obsidian API the Chem Notebook plugin uses, so the
 * same plugin code runs in the website. The build maps `import ... from "obsidian"` here.
 */
import { analyze, type CachedMetadata, updateFrontmatter } from "./meta.ts";
import type { Store } from "./store.ts";

// ---------------------------------------------------------------- DOM helpers

export interface DomElementInfo {
  cls?: string | string[];
  text?: string | DocumentFragment;
  attr?: Record<string, string | number | boolean | null>;
  title?: string;
  parent?: Node;
  value?: string;
  type?: string;
  prepend?: boolean;
  placeholder?: string;
  href?: string;
}

declare global {
  interface Node {
    createEl<K extends keyof HTMLElementTagNameMap>(tag: K, o?: DomElementInfo | string, callback?: (el: HTMLElementTagNameMap[K]) => void): HTMLElementTagNameMap[K];
    createDiv(o?: DomElementInfo | string, callback?: (el: HTMLDivElement) => void): HTMLDivElement;
    createSpan(o?: DomElementInfo | string, callback?: (el: HTMLSpanElement) => void): HTMLSpanElement;
    empty(): void;
    appendText(val: string): void;
  }
  interface Element {
    addClass(...classes: string[]): void;
    removeClass(...classes: string[]): void;
    toggleClass(classes: string | string[], value: boolean): void;
    hasClass(cls: string): boolean;
    setAttr(name: string, value: string | number | boolean | null): void;
    setText(val: string | DocumentFragment): void;
    getText(): string;
  }
  interface HTMLElement {
    show(): void;
    hide(): void;
    toggle(show: boolean): void;
    isShown(): boolean;
  }
}

function classes(c: string | string[]): string[] {
  return (Array.isArray(c) ? c : c.split(/\s+/)).flatMap((x) => x.split(/\s+/)).filter(Boolean);
}

function applyInfo(el: HTMLElement, o: DomElementInfo | string | undefined): void {
  if (!o) return;
  if (typeof o === "string") o = { cls: o };
  if (o.cls) el.classList.add(...classes(o.cls));
  if (o.text !== undefined) {
    if (typeof o.text === "string") el.textContent = o.text;
    else el.appendChild(o.text);
  }
  if (o.attr) for (const [k, v] of Object.entries(o.attr)) if (v !== null && v !== false) el.setAttribute(k, v === true ? "" : String(v));
  if (o.title !== undefined) el.title = o.title;
  if (o.type !== undefined) el.setAttribute("type", o.type);
  if (o.placeholder !== undefined) el.setAttribute("placeholder", o.placeholder);
  if (o.href !== undefined) el.setAttribute("href", o.href);
  if (o.value !== undefined) (el as HTMLInputElement).value = o.value;
}

function installDom(): void {
  const N = Node.prototype as Node;
  const E = Element.prototype as Element;
  if ((N as { createEl?: unknown }).createEl) return;
  N.createEl = function <K extends keyof HTMLElementTagNameMap>(this: Node, tag: K, o?: DomElementInfo | string, cb?: (el: HTMLElementTagNameMap[K]) => void) {
    const el = document.createElement(tag);
    applyInfo(el, o);
    const parent = (typeof o === "object" && o.parent) || this;
    if (typeof o === "object" && o.prepend) parent.insertBefore(el, parent.firstChild);
    else parent.appendChild(el);
    cb?.(el);
    return el;
  };
  N.createDiv = function (this: Node, o?: DomElementInfo | string, cb?: (el: HTMLDivElement) => void) {
    return this.createEl("div", o, cb);
  };
  N.createSpan = function (this: Node, o?: DomElementInfo | string, cb?: (el: HTMLSpanElement) => void) {
    return this.createEl("span", o, cb);
  };
  N.empty = function (this: Node) {
    while (this.firstChild) this.removeChild(this.firstChild);
  };
  N.appendText = function (this: Node, val: string) {
    this.appendChild(document.createTextNode(val));
  };
  E.addClass = function (this: Element, ...c: string[]) {
    this.classList.add(...classes(c));
  };
  E.removeClass = function (this: Element, ...c: string[]) {
    this.classList.remove(...classes(c));
  };
  E.toggleClass = function (this: Element, c: string | string[], value: boolean) {
    for (const x of classes(c)) this.classList.toggle(x, value);
  };
  E.hasClass = function (this: Element, c: string) {
    return this.classList.contains(c);
  };
  E.setAttr = function (this: Element, name: string, value: string | number | boolean | null) {
    if (value === null || value === false) this.removeAttribute(name);
    else this.setAttribute(name, value === true ? "" : String(value));
  };
  E.setText = function (this: Element, val: string | DocumentFragment) {
    if (typeof val === "string") this.textContent = val;
    else {
      this.textContent = "";
      this.appendChild(val);
    }
  };
  E.getText = function (this: Element) {
    return this.textContent ?? "";
  };
  const H = HTMLElement.prototype as HTMLElement;
  H.show = function (this: HTMLElement) {
    this.style.removeProperty("display");
  };
  H.hide = function (this: HTMLElement) {
    this.style.display = "none";
  };
  H.toggle = function (this: HTMLElement, show: boolean) {
    if (show) this.show();
    else this.hide();
  };
  H.isShown = function (this: HTMLElement) {
    return this.style.display !== "none" && this.isConnected;
  };
}
if (typeof Node !== "undefined") installDom();

export function createDiv(o?: DomElementInfo | string): HTMLDivElement {
  const el = document.createElement("div");
  applyInfo(el, o);
  return el;
}

// ---------------------------------------------------------------- events, components

type Fn = (...args: any[]) => unknown; // eslint-disable-line @typescript-eslint/no-explicit-any
export interface EventRef {
  e: Events;
  name: string;
  fn: Fn;
}

export class Events {
  private handlers = new Map<string, Set<Fn>>();
  on(name: string, fn: Fn): EventRef {
    if (!this.handlers.has(name)) this.handlers.set(name, new Set());
    this.handlers.get(name)!.add(fn);
    return { e: this, name, fn };
  }
  off(name: string, fn: Fn): void {
    this.handlers.get(name)?.delete(fn);
  }
  offref(ref: EventRef): void {
    this.off(ref.name, ref.fn);
  }
  trigger(name: string, ...data: unknown[]): void {
    for (const fn of [...(this.handlers.get(name) ?? [])]) {
      try {
        fn(...data);
      } catch (e) {
        console.error(e);
      }
    }
  }
}

export class Component {
  private cleanups: (() => void)[] = [];
  private children: Component[] = [];
  load(): void {
    this.onload();
  }
  onload(): void {}
  onunload(): void {}
  unload(): void {
    for (const c of this.children.splice(0)) c.unload();
    for (const c of this.cleanups.splice(0)) c();
    this.onunload();
  }
  register(cb: () => void): void {
    this.cleanups.push(cb);
  }
  registerEvent(ref: EventRef): void {
    this.register(() => ref.e.offref(ref));
  }
  registerDomEvent<K extends keyof HTMLElementEventMap>(el: HTMLElement | Window | Document, type: K, cb: (ev: HTMLElementEventMap[K]) => unknown): void {
    el.addEventListener(type, cb as EventListener);
    this.register(() => el.removeEventListener(type, cb as EventListener));
  }
  registerInterval(id: number): number {
    this.register(() => window.clearInterval(id));
    return id;
  }
  addChild<T extends Component>(c: T): T {
    this.children.push(c);
    c.load();
    return c;
  }
}

// ---------------------------------------------------------------- paths, files

export function normalizePath(path: string): string {
  let p = path.replace(/\\/g, "/").replace(/\u00A0|\u202F/g, " ").replace(/\/+/g, "/").replace(/^\/+|\/+$/g, "");
  p = p.normalize("NFC");
  return p === "" ? "/" : p;
}

export abstract class TAbstractFile {
  vault!: Vault;
  path = "";
  name = "";
  parent: TFolder | null = null;
}

export class TFile extends TAbstractFile {
  basename = "";
  extension = "";
  stat = { ctime: 0, mtime: 0, size: 0 };
}

export class TFolder extends TAbstractFile {
  children: TAbstractFile[] = [];
  isRoot(): boolean {
    return this.path === "/";
  }
}

function setPath(f: TAbstractFile, path: string): void {
  f.path = path;
  f.name = path === "/" ? "" : path.slice(path.lastIndexOf("/") + 1);
  if (f instanceof TFile) {
    const dot = f.name.lastIndexOf(".");
    f.basename = dot > 0 ? f.name.slice(0, dot) : f.name;
    f.extension = dot > 0 ? f.name.slice(dot + 1).toLowerCase() : "";
  }
}

const parentPath = (p: string) => (p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "/");

/** Files served by the website instead of the notebook folder (the bundled RDKit). */
export interface AssetMount {
  prefix: string;
  base: string;
}

export class DataAdapter {
  private store: Store;
  private mounts: AssetMount[];
  constructor(store: Store, mounts: AssetMount[]) {
    this.store = store;
    this.mounts = mounts;
  }
  private mount(path: string): string | null {
    const p = normalizePath(path);
    for (const m of this.mounts) if (p.startsWith(m.prefix)) return m.base + p.slice(m.prefix.length);
    return null;
  }
  getName(): string {
    return this.store.name;
  }
  async read(path: string): Promise<string> {
    const url = this.mount(path);
    if (url) {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.text();
    }
    return this.store.readText(normalizePath(path));
  }
  async readBinary(path: string): Promise<ArrayBuffer> {
    const url = this.mount(path);
    if (url) {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.arrayBuffer();
    }
    return this.store.readBinary(normalizePath(path));
  }
  async write(path: string, data: string): Promise<void> {
    await this.store.write(normalizePath(path), data);
  }
  async writeBinary(path: string, data: ArrayBuffer): Promise<void> {
    await this.store.write(normalizePath(path), data);
  }
  async exists(path: string): Promise<boolean> {
    if (this.mount(path)) return true;
    return this.store.exists(normalizePath(path));
  }
  async mkdir(path: string): Promise<void> {
    await this.store.mkdir(normalizePath(path));
  }
  async remove(path: string): Promise<void> {
    await this.store.remove(normalizePath(path));
  }
}

export class Vault extends Events {
  readonly configDir = ".obsidian";
  readonly adapter: DataAdapter;
  readonly store: Store;
  private files = new Map<string, TAbstractFile>();
  private root = new TFolder();
  private text = new Map<string, string>();
  metadataCache!: MetadataCache;

  constructor(store: Store, mounts: AssetMount[]) {
    super();
    this.store = store;
    this.adapter = new DataAdapter(store, mounts);
    this.root.vault = this;
    setPath(this.root, "/");
    this.files.set("/", this.root);
  }

  getName(): string {
    return this.store.name;
  }
  getRoot(): TFolder {
    return this.root;
  }

  private attach(f: TAbstractFile): void {
    const pp = parentPath(f.path);
    let parent = this.files.get(pp);
    if (!(parent instanceof TFolder)) {
      const folder = new TFolder();
      folder.vault = this;
      setPath(folder, pp);
      this.files.set(pp, folder);
      this.attach(folder);
      parent = folder;
    }
    f.parent = parent as TFolder;
    if (!(parent as TFolder).children.includes(f)) (parent as TFolder).children.push(f);
  }

  private detach(f: TAbstractFile): void {
    if (f.parent) f.parent.children = f.parent.children.filter((c) => c !== f);
    f.parent = null;
  }

  private addFile(path: string, mtime: number, size: number): TFile {
    const f = new TFile();
    f.vault = this;
    setPath(f, path);
    f.stat = { ctime: mtime, mtime, size };
    this.files.set(path, f);
    this.attach(f);
    return f;
  }

  private addFolder(path: string): TFolder {
    const existing = this.files.get(path);
    if (existing instanceof TFolder) return existing;
    const f = new TFolder();
    f.vault = this;
    setPath(f, path);
    this.files.set(path, f);
    this.attach(f);
    return f;
  }

  /** Reads the whole notebook: the file list and the text of every note. */
  async load(onProgress?: (done: number, total: number) => void): Promise<void> {
    const entries = await this.store.list();
    for (const e of entries.filter((x) => x.kind === "folder").sort((a, b) => a.path.length - b.path.length)) this.addFolder(e.path);
    const md: TFile[] = [];
    for (const e of entries.filter((x) => x.kind === "file")) {
      const f = this.addFile(e.path, e.mtime, e.size);
      if (f.extension === "md") md.push(f);
    }
    let done = 0;
    const queue = [...md];
    const worker = async () => {
      for (let f = queue.shift(); f; f = queue.shift()) {
        try {
          this.text.set(f.path, await this.store.readText(f.path));
        } catch {
          this.text.set(f.path, "");
        }
        onProgress?.(++done, md.length);
      }
    };
    await Promise.all(Array.from({ length: 12 }, worker));
    this.metadataCache.rebuild();
  }

  /** Picks up changes made outside the website (another app, another tab). Returns true if anything changed. */
  async rescan(): Promise<boolean> {
    const entries = await this.store.list();
    const seen = new Set<string>(["/"]);
    let changed = false;
    for (const e of entries) {
      seen.add(e.path);
      const cur = this.files.get(e.path);
      if (e.kind === "folder") {
        if (!cur) {
          this.trigger("create", this.addFolder(e.path));
          changed = true;
        }
        continue;
      }
      if (!cur) {
        const f = this.addFile(e.path, e.mtime, e.size);
        if (f.extension === "md") this.text.set(f.path, await this.store.readText(f.path));
        this.metadataCache.index(f);
        this.trigger("create", f);
        changed = true;
      } else if (cur instanceof TFile && (cur.stat.mtime !== e.mtime || cur.stat.size !== e.size)) {
        cur.stat = { ...cur.stat, mtime: e.mtime, size: e.size };
        if (cur.extension === "md") this.text.set(cur.path, await this.store.readText(cur.path));
        this.metadataCache.index(cur);
        this.trigger("modify", cur);
        changed = true;
      }
    }
    for (const [path, f] of [...this.files]) {
      if (seen.has(path)) continue;
      this.files.delete(path);
      this.detach(f);
      this.text.delete(path);
      this.metadataCache.remove(path);
      this.trigger("delete", f);
      changed = true;
    }
    if (changed) this.metadataCache.resolveAll();
    return changed;
  }

  getAbstractFileByPath(path: string): TAbstractFile | null {
    return this.files.get(normalizePath(path)) ?? null;
  }
  getFileByPath(path: string): TFile | null {
    const f = this.getAbstractFileByPath(path);
    return f instanceof TFile ? f : null;
  }
  getAllLoadedFiles(): TAbstractFile[] {
    return [...this.files.values()];
  }
  getFiles(): TFile[] {
    return [...this.files.values()].filter((f): f is TFile => f instanceof TFile);
  }
  getMarkdownFiles(): TFile[] {
    return this.getFiles().filter((f) => f.extension === "md");
  }

  async read(file: TFile): Promise<string> {
    const t = this.text.get(file.path);
    if (t !== undefined) return t;
    return this.store.readText(file.path);
  }
  cachedRead(file: TFile): Promise<string> {
    return this.read(file);
  }
  /** Note text already in memory (notes are read at start-up). */
  cachedText(file: TFile): string {
    return this.text.get(file.path) ?? "";
  }
  async readBinary(file: TFile): Promise<ArrayBuffer> {
    return this.store.readBinary(file.path);
  }

  private async ensureParent(path: string): Promise<void> {
    const pp = parentPath(path);
    if (pp === "/" || this.files.get(pp) instanceof TFolder) return;
    await this.store.mkdir(pp);
    let acc = "";
    for (const part of pp.split("/")) {
      acc = acc ? `${acc}/${part}` : part;
      if (!this.files.has(acc)) this.trigger("create", this.addFolder(acc));
    }
  }

  async create(path: string, data: string): Promise<TFile> {
    const p = normalizePath(path);
    if (this.files.has(p)) throw new Error("File already exists.");
    await this.ensureParent(p);
    const st = await this.store.write(p, data);
    const f = this.addFile(p, st.mtime, st.size);
    if (f.extension === "md") this.text.set(p, data);
    this.metadataCache.index(f);
    this.metadataCache.resolveAll();
    this.trigger("create", f);
    return f;
  }

  async createBinary(path: string, data: ArrayBuffer | Uint8Array): Promise<TFile> {
    const p = normalizePath(path);
    if (this.files.has(p)) throw new Error("File already exists.");
    await this.ensureParent(p);
    const st = await this.store.write(p, data);
    const f = this.addFile(p, st.mtime, st.size);
    if (f.extension === "md") this.text.set(p, new TextDecoder().decode(data));
    this.metadataCache.index(f);
    this.metadataCache.resolveAll();
    this.trigger("create", f);
    return f;
  }

  async createFolder(path: string): Promise<TFolder> {
    const p = normalizePath(path);
    if (this.files.has(p)) throw new Error("Folder already exists.");
    await this.store.mkdir(p);
    await this.ensureParent(p);
    const f = this.addFolder(p);
    this.trigger("create", f);
    return f;
  }

  async modify(file: TFile, data: string): Promise<void> {
    const st = await this.store.write(file.path, data);
    file.stat = { ...file.stat, mtime: st.mtime, size: st.size };
    if (file.extension === "md") this.text.set(file.path, data);
    this.metadataCache.index(file);
    this.trigger("modify", file);
  }

  async modifyBinary(file: TFile, data: ArrayBuffer): Promise<void> {
    const st = await this.store.write(file.path, data);
    file.stat = { ...file.stat, mtime: st.mtime, size: st.size };
    this.trigger("modify", file);
  }

  async append(file: TFile, data: string): Promise<void> {
    await this.modify(file, (await this.read(file)) + data);
  }

  async process(file: TFile, fn: (data: string) => string): Promise<string> {
    const data = fn(await this.read(file));
    await this.modify(file, data);
    return data;
  }

  private dropTree(f: TAbstractFile): void {
    if (f instanceof TFolder) for (const c of [...f.children]) this.dropTree(c);
    this.files.delete(f.path);
    this.text.delete(f.path);
    this.metadataCache.remove(f.path);
  }

  async delete(file: TAbstractFile): Promise<void> {
    await this.store.remove(file.path);
    this.detach(file);
    this.dropTree(file);
    this.metadataCache.resolveAll();
    this.trigger("delete", file);
  }

  /** Moves to the notebook's .trash folder, like Obsidian's "Move to Obsidian trash". */
  async trash(file: TAbstractFile): Promise<void> {
    let target = `.trash/${file.name}`;
    for (let n = 2; await this.store.exists(target); n++) target = `.trash/${file instanceof TFile ? `${file.basename} ${n}.${file.extension}` : `${file.name} ${n}`}`;
    await this.store.mkdir(".trash");
    await this.store.rename(file.path, target);
    this.detach(file);
    this.dropTree(file);
    this.metadataCache.resolveAll();
    this.trigger("delete", file);
  }

  async rename(file: TAbstractFile, newPath: string): Promise<void> {
    const to = normalizePath(newPath);
    if (this.files.has(to)) throw new Error(`${to} already exists`);
    const from = file.path;
    await this.ensureParent(to);
    await this.store.rename(from, to);
    this.detach(file);
    const moved: [TAbstractFile, string][] = [];
    const walk = (f: TAbstractFile) => {
      moved.push([f, f.path]);
      if (f instanceof TFolder) f.children.forEach(walk);
    };
    walk(file);
    for (const [f, old] of moved) {
      const np = to + old.slice(from.length);
      this.files.delete(old);
      setPath(f, np);
      this.files.set(np, f);
      const t = this.text.get(old);
      if (t !== undefined) {
        this.text.delete(old);
        this.text.set(np, t);
      }
      this.metadataCache.move(old, np);
    }
    this.attach(file);
    this.metadataCache.resolveAll();
    this.trigger("rename", file, from);
  }
}

// ---------------------------------------------------------------- metadata

export class MetadataCache extends Events {
  private caches = new Map<string, CachedMetadata>();
  resolvedLinks: Record<string, Record<string, number>> = {};
  unresolvedLinks: Record<string, Record<string, number>> = {};
  private byName = new Map<string, TFile[]>();
  private nameIndexStale = true;
  private vault: Vault;

  constructor(vault: Vault) {
    super();
    this.vault = vault;
    vault.metadataCache = this;
    for (const ev of ["create", "delete", "rename"]) vault.on(ev, () => (this.nameIndexStale = true));
  }

  rebuild(): void {
    this.caches.clear();
    this.nameIndexStale = true;
    for (const f of this.vault.getMarkdownFiles()) this.caches.set(f.path, analyze(this.vault.cachedText(f)));
    this.resolveAll();
    this.trigger("resolved");
  }

  index(file: TFile): void {
    if (file.extension !== "md") return;
    const text = this.vault.cachedText(file);
    const cache = analyze(text);
    this.caches.set(file.path, cache);
    this.resolveOne(file.path, cache);
    this.trigger("changed", file, text, cache);
  }

  remove(path: string): void {
    this.caches.delete(path);
    delete this.resolvedLinks[path];
    delete this.unresolvedLinks[path];
  }

  move(from: string, to: string): void {
    const c = this.caches.get(from);
    if (c) {
      this.caches.delete(from);
      this.caches.set(to, c);
    }
  }

  resolveAll(): void {
    this.nameIndexStale = true;
    this.resolvedLinks = {};
    this.unresolvedLinks = {};
    for (const [path, cache] of this.caches) this.resolveOne(path, cache);
  }

  private resolveOne(path: string, cache: CachedMetadata): void {
    const res: Record<string, number> = {};
    const unres: Record<string, number> = {};
    const all = [...(cache.links ?? []), ...(cache.embeds ?? []), ...(cache.frontmatterLinks ?? [])];
    for (const l of all) {
      if (!l.link) continue;
      const dest = this.getFirstLinkpathDest(l.link, path);
      if (dest) res[dest.path] = (res[dest.path] ?? 0) + 1;
      else unres[l.link] = (unres[l.link] ?? 0) + 1;
    }
    this.resolvedLinks[path] = res;
    this.unresolvedLinks[path] = unres;
  }

  getFileCache(file: TFile): CachedMetadata | null {
    return this.caches.get(file.path) ?? null;
  }
  getCache(path: string): CachedMetadata | null {
    return this.caches.get(normalizePath(path)) ?? null;
  }

  private names(): Map<string, TFile[]> {
    if (this.nameIndexStale) {
      this.byName.clear();
      for (const f of this.vault.getFiles()) {
        for (const key of [f.name.toLowerCase(), ...(f.extension === "md" ? [f.basename.toLowerCase()] : [])]) {
          const list = this.byName.get(key) ?? [];
          list.push(f);
          this.byName.set(key, list);
        }
      }
      this.nameIndexStale = false;
    }
    return this.byName;
  }

  /** Resolves a link the way Obsidian does: exact path, then by file name, closest to the source note. */
  getFirstLinkpathDest(linkpath: string, sourcePath: string): TFile | null {
    let lp = linkpath.replace(/#.*$/, "").trim();
    if (!lp) return null;
    try {
      if (/%[0-9a-f]{2}/i.test(lp)) lp = decodeURIComponent(lp);
    } catch {
      /* keep */
    }
    lp = lp.replace(/^\.\//, "");
    if (lp.startsWith("../")) {
      const base = parentPath(sourcePath).split("/").filter((x) => x && x !== "/");
      for (const part of lp.split("/")) {
        if (part === "..") base.pop();
        else base.push(part);
      }
      lp = base.join("/");
    }
    const norm = normalizePath(lp);
    const direct = this.vault.getAbstractFileByPath(norm);
    if (direct instanceof TFile) return direct;
    const md = this.vault.getAbstractFileByPath(`${norm}.md`);
    if (md instanceof TFile) return md;
    const lower = norm.toLowerCase();
    const name = lower.includes("/") ? lower.slice(lower.lastIndexOf("/") + 1) : lower;
    let cands = this.names().get(name) ?? [];
    if (lower.includes("/")) cands = cands.filter((f) => f.path.toLowerCase().endsWith(`/${lower}`) || f.path.toLowerCase().endsWith(`/${lower}.md`) || f.path.toLowerCase() === lower || f.path.toLowerCase() === `${lower}.md`);
    if (!cands.length) return null;
    if (cands.length === 1) return cands[0];
    const srcDir = parentPath(sourcePath);
    const same = cands.find((f) => parentPath(f.path) === srcDir);
    if (same) return same;
    return [...cands].sort((a, b) => a.path.split("/").length - b.path.split("/").length || a.path.localeCompare(b.path))[0];
  }

  /** Shortest link text that resolves to `file` from `sourcePath`. */
  fileToLinktext(file: TFile, sourcePath: string, omitMdExtension = true): string {
    const name = file.extension === "md" && omitMdExtension ? file.basename : file.name;
    if (this.getFirstLinkpathDest(name, sourcePath) === file) return name;
    return file.extension === "md" && omitMdExtension ? file.path.replace(/\.md$/, "") : file.path;
  }

  /** Notes that link to `file`, with counts. */
  backlinks(file: TFile): [string, number][] {
    const out: [string, number][] = [];
    for (const [src, dests] of Object.entries(this.resolvedLinks)) if (dests[file.path] && src !== file.path) out.push([src, dests[file.path]]);
    return out.sort((a, b) => a[0].localeCompare(b[0]));
  }
}

export class FileManager {
  private app: App;
  constructor(app: App) {
    this.app = app;
  }

  async processFrontMatter(file: TFile, fn: (fm: Record<string, unknown>) => void): Promise<void> {
    const text = await this.app.vault.read(file);
    const next = updateFrontmatter(text, fn);
    if (next !== text) await this.app.vault.modify(file, next);
  }

  generateMarkdownLink(file: TFile, sourcePath: string, subpath = "", alias = ""): string {
    return `[[${this.app.metadataCache.fileToLinktext(file, sourcePath)}${subpath}${alias ? `|${alias}` : ""}]]`;
  }

  /** Renames and updates [[links]] to the file in other notes. Returns the number of notes changed. */
  async renameFile(file: TAbstractFile, newPath: string): Promise<number> {
    const oldBase = file instanceof TFile ? file.basename : "";
    const oldPathNoExt = file instanceof TFile ? file.path.replace(/\.md$/, "") : "";
    const linkers = file instanceof TFile && file.extension === "md" ? this.app.metadataCache.backlinks(file).map(([p]) => p) : [];
    await this.app.vault.rename(file, newPath);
    if (!(file instanceof TFile) || file.extension !== "md" || oldBase === file.basename) return 0;
    let n = 0;
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\[\\[(${esc(oldBase)}|${esc(oldPathNoExt)})((?:#[^\\]|]*)?)((?:\\\\?\\|[^\\]]*)?)\\]\\]`, "gi");
    for (const p of linkers) {
      const f = this.app.vault.getFileByPath(p);
      if (!f) continue;
      const text = await this.app.vault.read(f);
      const next = text.replace(re, (_m, _t, sub: string, alias: string) => `[[${this.app.metadataCache.fileToLinktext(file, p)}${sub}${alias}]]`);
      if (next !== text) {
        await this.app.vault.modify(f, next);
        n++;
      }
    }
    return n;
  }
}

// ---------------------------------------------------------------- editor, views, workspace

export interface EditorPosition {
  line: number;
  ch: number;
}

export abstract class Editor {
  abstract getValue(): string;
  abstract setValue(v: string): void;
  abstract getLine(line: number): string;
  abstract lineCount(): number;
  lastLine(): number {
    return this.lineCount() - 1;
  }
  abstract getCursor(which?: "from" | "to" | "head" | "anchor"): EditorPosition;
  abstract setCursor(pos: EditorPosition | number, ch?: number): void;
  abstract getSelection(): string;
  abstract replaceSelection(text: string): void;
  abstract replaceRange(text: string, from: EditorPosition, to?: EditorPosition): void;
  abstract getRange(from: EditorPosition, to: EditorPosition): string;
  abstract focus(): void;
  setLine(n: number, text: string): void {
    this.replaceRange(text, { line: n, ch: 0 }, { line: n, ch: this.getLine(n).length });
  }
}

export abstract class View extends Component {
  app: App;
  leaf: WorkspaceLeaf;
  containerEl: HTMLElement;
  navigation = true;
  constructor(leaf: WorkspaceLeaf) {
    super();
    this.leaf = leaf;
    this.app = leaf.app;
    this.containerEl = createDiv("workspace-leaf-content");
  }
  abstract getViewType(): string;
  abstract getDisplayText(): string;
  getIcon(): string {
    return "file";
  }
  async onOpen(): Promise<void> {}
  async onClose(): Promise<void> {}
}

export abstract class ItemView extends View {
  contentEl: HTMLElement;
  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
    this.contentEl = this.containerEl.createDiv("view-content");
  }
}

export class MarkdownView extends ItemView {
  file: TFile | null;
  editor: Editor;
  constructor(leaf: WorkspaceLeaf, file: TFile, editor: Editor) {
    super(leaf);
    this.file = file;
    this.editor = editor;
  }
  getViewType(): string {
    return "markdown";
  }
  getDisplayText(): string {
    return this.file?.basename ?? "";
  }
}

export interface ViewState {
  type: string;
  active?: boolean;
  state?: Record<string, unknown>;
}

/** What the website's layout does when the plugin asks to open things. */
export interface WorkspaceHost {
  activeFile(): TFile | null;
  activeView(): View | null;
  openFile(file: TFile, state?: unknown): Promise<void>;
  openView(type: string): Promise<View | null>;
  openLink(linktext: string, sourcePath: string): Promise<void>;
  /** The editor for an editor command; switches the note to editing. */
  editorForCommand(): Promise<{ editor: Editor; view: MarkdownView } | null>;
}

export class WorkspaceLeaf {
  app: App;
  view: View | null = null;
  constructor(app: App) {
    this.app = app;
  }
  async openFile(file: TFile, state?: unknown): Promise<void> {
    await this.app.workspace.host.openFile(file, state);
  }
  async setViewState(vs: ViewState): Promise<void> {
    this.view = await this.app.workspace.host.openView(vs.type);
  }
  getViewState(): ViewState {
    return { type: this.view?.getViewType() ?? "empty" };
  }
  detach(): void {}
}

export class Workspace extends Events {
  host!: WorkspaceHost;
  readonly leaf: WorkspaceLeaf;
  layoutReady = true;
  constructor(app: App) {
    super();
    this.leaf = new WorkspaceLeaf(app);
  }
  getActiveFile(): TFile | null {
    return this.host.activeFile();
  }
  getLeaf(_newLeaf?: boolean | "tab" | "split" | "window"): WorkspaceLeaf {
    return this.leaf;
  }
  getLeavesOfType(type: string): WorkspaceLeaf[] {
    const v = this.host.activeView();
    return v && v.getViewType() === type ? [this.leaf] : [];
  }
  revealLeaf(_leaf: WorkspaceLeaf): void {}
  getActiveViewOfType<T extends View>(type: abstract new (...args: never[]) => T): T | null {
    const v = this.host.activeView();
    return v instanceof type ? v : null;
  }
  async openLinkText(linktext: string, sourcePath: string, _newLeaf?: boolean): Promise<void> {
    await this.host.openLink(linktext, sourcePath);
  }
  onLayoutReady(cb: () => void): void {
    cb();
  }
}

// ---------------------------------------------------------------- app, commands, plugin

export interface Command {
  id: string;
  name: string;
  icon?: string;
  callback?: () => unknown;
  checkCallback?: (checking: boolean) => boolean | void;
  editorCallback?: (editor: Editor, view: MarkdownView) => unknown;
  editorCheckCallback?: (checking: boolean, editor: Editor, view: MarkdownView) => boolean | void;
  hotkeys?: unknown[];
}

export class Commands {
  commands: Record<string, Command> = {};
  private app: App;
  constructor(app: App) {
    this.app = app;
  }
  add(cmd: Command): void {
    this.commands[cmd.id] = cmd;
  }
  /** Commands that can run now (editor commands need an open note). */
  available(): Command[] {
    const hasNote = !!this.app.workspace.getActiveFile();
    return Object.values(this.commands).filter((c) => {
      if (c.checkCallback) {
        try {
          return c.checkCallback(true) !== false;
        } catch {
          return false;
        }
      }
      if (c.editorCallback || c.editorCheckCallback) return hasNote && this.app.workspace.getActiveFile()?.extension === "md";
      return true;
    });
  }
  async executeCommandById(id: string): Promise<boolean> {
    const c = this.commands[id];
    if (!c) return false;
    if (c.checkCallback) {
      if (c.checkCallback(true) === false) return false;
      c.checkCallback(false);
      return true;
    }
    if (c.callback) {
      await c.callback();
      return true;
    }
    if (c.editorCallback || c.editorCheckCallback) {
      const ed = await this.app.workspace.host.editorForCommand();
      if (!ed) return false;
      if (c.editorCallback) await c.editorCallback(ed.editor, ed.view);
      else c.editorCheckCallback?.(false, ed.editor, ed.view);
      return true;
    }
    return false;
  }
}

export interface MarkdownPostProcessorContext {
  docId: string;
  sourcePath: string;
  frontmatter: Record<string, unknown> | undefined;
  addChild(child: Component): void;
  getSectionInfo(el: HTMLElement): null;
}

export type CodeBlockProcessor = (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => Promise<unknown> | void;

export interface RibbonItem {
  icon: string;
  title: string;
  callback: (evt: MouseEvent) => unknown;
}

export class App {
  vault: Vault;
  metadataCache: MetadataCache;
  workspace: Workspace;
  fileManager: FileManager;
  commands: Commands;
  ribbon: RibbonItem[] = [];
  settingTabs: PluginSettingTab[] = [];
  viewRegistry = new Map<string, (leaf: WorkspaceLeaf) => View>();
  codeBlocks = new Map<string, CodeBlockProcessor>();
  /** Lets the plugin tell the website from Obsidian (the website shows its own reminders). */
  readonly isWebApp = true;

  constructor(store: Store, mounts: AssetMount[]) {
    this.vault = new Vault(store, mounts);
    this.metadataCache = new MetadataCache(this.vault);
    this.workspace = new Workspace(this);
    this.fileManager = new FileManager(this);
    this.commands = new Commands(this);
  }
}

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  minAppVersion?: string;
  description?: string;
  author?: string;
  dir?: string;
}

export class Plugin extends Component {
  app: App;
  manifest: PluginManifest;
  constructor(app: App, manifest: PluginManifest) {
    super();
    this.app = app;
    this.manifest = manifest;
  }
  addCommand(cmd: Command): Command {
    const full = { ...cmd, id: `${this.manifest.id}:${cmd.id}` };
    this.app.commands.add(full);
    return full;
  }
  addRibbonIcon(icon: string, title: string, callback: (evt: MouseEvent) => unknown): HTMLElement {
    this.app.ribbon.push({ icon, title, callback });
    return createDiv();
  }
  addSettingTab(tab: PluginSettingTab): void {
    this.app.settingTabs.push(tab);
  }
  addStatusBarItem(): HTMLElement {
    return createDiv();
  }
  registerView(type: string, factory: (leaf: WorkspaceLeaf) => View): void {
    this.app.viewRegistry.set(type, factory);
  }
  registerMarkdownCodeBlockProcessor(language: string, handler: CodeBlockProcessor): void {
    this.app.codeBlocks.set(language, handler);
  }
  private get dataPath(): string {
    return `${this.manifest.dir ?? `.obsidian/plugins/${this.manifest.id}`}/data.json`;
  }
  async loadData(): Promise<unknown> {
    try {
      return JSON.parse(await this.app.vault.adapter.read(this.dataPath));
    } catch {
      return null;
    }
  }
  async saveData(data: unknown): Promise<void> {
    await this.app.vault.adapter.write(this.dataPath, JSON.stringify(data, null, 2));
  }
}

export abstract class PluginSettingTab {
  app: App;
  plugin: Plugin;
  containerEl: HTMLElement;
  constructor(app: App, plugin: Plugin) {
    this.app = app;
    this.plugin = plugin;
    this.containerEl = createDiv("vertical-tab-content");
  }
  abstract display(): void;
  hide(): void {}
}

// ---------------------------------------------------------------- notices, modals, settings

let noticeBox: HTMLElement | null = null;
export class Notice {
  noticeEl: HTMLElement;
  constructor(message: string | DocumentFragment, timeout = 4500) {
    if (!noticeBox || !noticeBox.isConnected) noticeBox = document.body.createDiv("notice-container");
    this.noticeEl = noticeBox.createDiv({ cls: "notice", attr: { role: "status" } });
    this.noticeEl.setText(message);
    this.noticeEl.addEventListener("click", () => this.hide());
    if (timeout > 0) window.setTimeout(() => this.hide(), timeout);
  }
  setMessage(message: string | DocumentFragment): this {
    this.noticeEl.setText(message);
    return this;
  }
  hide(): void {
    this.noticeEl.remove();
  }
}

const openModals: Modal[] = [];
globalThis.document?.addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape" && openModals.length) {
      e.preventDefault();
      e.stopPropagation();
      openModals[openModals.length - 1].close();
    }
  },
  true,
);

export class Modal {
  app: App;
  containerEl: HTMLElement;
  modalEl: HTMLElement;
  titleEl: HTMLElement;
  contentEl: HTMLElement;
  private isOpen = false;
  private returnFocus: Element | null = null;

  constructor(app: App) {
    this.app = app;
    this.containerEl = createDiv("modal-container");
    const bg = this.containerEl.createDiv("modal-bg");
    bg.addEventListener("click", () => this.close());
    this.modalEl = this.containerEl.createDiv({ cls: "modal", attr: { role: "dialog", "aria-modal": "true" } });
    const close = this.modalEl.createEl("button", { cls: "modal-close-button", attr: { "aria-label": "Close" }, text: "×" });
    close.addEventListener("click", () => this.close());
    this.titleEl = this.modalEl.createDiv("modal-title");
    this.contentEl = this.modalEl.createDiv("modal-content");
  }
  setTitle(title: string): this {
    this.titleEl.setText(title);
    return this;
  }
  setContent(content: string | DocumentFragment): this {
    this.contentEl.setText(content);
    return this;
  }
  open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.returnFocus = document.activeElement;
    document.body.appendChild(this.containerEl);
    openModals.push(this);
    this.onOpen();
    if (!this.modalEl.contains(document.activeElement)) {
      window.setTimeout(() => {
        if (!this.modalEl.contains(document.activeElement)) this.modalEl.querySelector<HTMLElement>("input, select, textarea, button:not(.modal-close-button)")?.focus();
      }, 0);
    }
  }
  close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    const i = openModals.indexOf(this);
    if (i >= 0) openModals.splice(i, 1);
    this.containerEl.remove();
    this.onClose();
    (this.returnFocus as HTMLElement | null)?.focus?.();
  }
  onOpen(): void {}
  onClose(): void {}
}

export abstract class SuggestModal<T> extends Modal {
  inputEl: HTMLInputElement;
  resultContainerEl: HTMLElement;
  limit = 100;
  emptyStateText = "No results.";
  private items: T[] = [];
  private selected = 0;
  private seq = 0;

  constructor(app: App) {
    super(app);
    this.modalEl.addClass("prompt");
    this.titleEl.remove();
    this.inputEl = this.modalEl.createEl("input", { cls: "prompt-input", type: "text", attr: { "aria-label": "Search", autocomplete: "off", spellcheck: "false" } });
    this.resultContainerEl = this.modalEl.createDiv({ cls: "prompt-results", attr: { role: "listbox" } });
    this.contentEl.remove();
    this.modalEl.appendChild(this.contentEl);
    this.inputEl.addEventListener("input", () => void this.update());
    this.inputEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        this.select(this.selected + (e.key === "ArrowDown" ? 1 : -1));
      } else if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        this.choose(this.selected, e);
      }
    });
  }
  setPlaceholder(text: string): void {
    this.inputEl.placeholder = text;
  }
  setInstructions(_i: unknown[]): void {}
  abstract getSuggestions(query: string): T[] | Promise<T[]>;
  abstract renderSuggestion(value: T, el: HTMLElement): void;
  abstract onChooseSuggestion(item: T, evt: MouseEvent | KeyboardEvent): void;

  onOpen(): void {
    void this.update();
    window.setTimeout(() => this.inputEl.focus(), 0);
  }

  private async update(): Promise<void> {
    const seq = ++this.seq;
    const items = (await this.getSuggestions(this.inputEl.value)).slice(0, this.limit);
    if (seq !== this.seq) return;
    this.items = items;
    this.resultContainerEl.empty();
    if (!items.length) {
      this.resultContainerEl.createDiv({ cls: "suggestion-empty", text: this.emptyStateText });
      return;
    }
    items.forEach((item, k) => {
      const el = this.resultContainerEl.createDiv({ cls: "suggestion-item", attr: { role: "option" } });
      this.renderSuggestion(item, el);
      el.addEventListener("mousemove", () => this.select(k, false));
      el.addEventListener("click", (e) => this.choose(k, e));
    });
    this.select(0);
  }

  private select(k: number, scroll = true): void {
    if (!this.items.length) return;
    this.selected = (k + this.items.length) % this.items.length;
    const els = this.resultContainerEl.querySelectorAll(".suggestion-item");
    els.forEach((el, i) => el.toggleClass("is-selected", i === this.selected));
    if (scroll) els[this.selected]?.scrollIntoView({ block: "nearest" });
  }

  private choose(k: number, e: MouseEvent | KeyboardEvent): void {
    const item = this.items[k];
    if (item === undefined) return;
    this.close();
    this.onChooseSuggestion(item, e);
  }
}

abstract class ValueComponent<T> {
  protected changeHandlers: ((v: T) => unknown)[] = [];
  onChange(cb: (v: T) => unknown): this {
    this.changeHandlers.push(cb);
    return this;
  }
  protected fire(v: T): void {
    for (const cb of this.changeHandlers) void cb(v);
  }
}

export class TextComponent extends ValueComponent<string> {
  inputEl: HTMLInputElement;
  constructor(parent: HTMLElement) {
    super();
    this.inputEl = parent.createEl("input", { type: "text", attr: { spellcheck: "false" } });
    this.inputEl.addEventListener("input", () => this.fire(this.inputEl.value));
  }
  getValue(): string {
    return this.inputEl.value;
  }
  setValue(v: string): this {
    this.inputEl.value = v;
    return this;
  }
  setPlaceholder(p: string): this {
    this.inputEl.placeholder = p;
    return this;
  }
  setDisabled(d: boolean): this {
    this.inputEl.disabled = d;
    return this;
  }
}

export class TextAreaComponent extends ValueComponent<string> {
  inputEl: HTMLTextAreaElement;
  constructor(parent: HTMLElement) {
    super();
    this.inputEl = parent.createEl("textarea");
    this.inputEl.addEventListener("input", () => this.fire(this.inputEl.value));
  }
  getValue(): string {
    return this.inputEl.value;
  }
  setValue(v: string): this {
    this.inputEl.value = v;
    return this;
  }
  setPlaceholder(p: string): this {
    this.inputEl.placeholder = p;
    return this;
  }
}

export class DropdownComponent extends ValueComponent<string> {
  selectEl: HTMLSelectElement;
  constructor(parent: HTMLElement) {
    super();
    this.selectEl = parent.createEl("select", { cls: "dropdown" });
    this.selectEl.addEventListener("change", () => this.fire(this.selectEl.value));
  }
  addOption(value: string, display: string): this {
    this.selectEl.createEl("option", { value, text: display });
    return this;
  }
  addOptions(options: Record<string, string>): this {
    for (const [v, d] of Object.entries(options)) this.addOption(v, d);
    return this;
  }
  getValue(): string {
    return this.selectEl.value;
  }
  setValue(v: string): this {
    this.selectEl.value = v;
    return this;
  }
  setDisabled(d: boolean): this {
    this.selectEl.disabled = d;
    return this;
  }
}

export class ToggleComponent extends ValueComponent<boolean> {
  toggleEl: HTMLElement;
  private value = false;
  constructor(parent: HTMLElement) {
    super();
    this.toggleEl = parent.createEl("button", { cls: "checkbox-container", attr: { role: "switch", "aria-checked": "false", type: "button" } });
    this.toggleEl.addEventListener("click", () => {
      this.setValue(!this.value);
      this.fire(this.value);
    });
  }
  getValue(): boolean {
    return this.value;
  }
  setValue(v: boolean): this {
    this.value = v;
    this.toggleEl.toggleClass("is-enabled", v);
    this.toggleEl.setAttribute("aria-checked", String(v));
    return this;
  }
  setDisabled(d: boolean): this {
    (this.toggleEl as HTMLButtonElement).disabled = d;
    return this;
  }
}

export class ButtonComponent {
  buttonEl: HTMLButtonElement;
  constructor(parent: HTMLElement) {
    this.buttonEl = parent.createEl("button", { attr: { type: "button" } });
  }
  setButtonText(t: string): this {
    this.buttonEl.setText(t);
    return this;
  }
  setCta(): this {
    this.buttonEl.addClass("mod-cta");
    return this;
  }
  setWarning(): this {
    this.buttonEl.addClass("mod-warning");
    return this;
  }
  setTooltip(t: string): this {
    this.buttonEl.title = t;
    return this;
  }
  setIcon(_i: string): this {
    return this;
  }
  setDisabled(d: boolean): this {
    this.buttonEl.disabled = d;
    return this;
  }
  onClick(cb: (evt: MouseEvent) => unknown): this {
    this.buttonEl.addEventListener("click", (e) => void cb(e));
    return this;
  }
}

export class Setting {
  settingEl: HTMLElement;
  infoEl: HTMLElement;
  nameEl: HTMLElement;
  descEl: HTMLElement;
  controlEl: HTMLElement;
  constructor(containerEl: HTMLElement) {
    this.settingEl = containerEl.createDiv("setting-item");
    this.infoEl = this.settingEl.createDiv("setting-item-info");
    this.nameEl = this.infoEl.createDiv("setting-item-name");
    this.descEl = this.infoEl.createDiv("setting-item-description");
    this.controlEl = this.settingEl.createDiv("setting-item-control");
  }
  setName(name: string | DocumentFragment): this {
    this.nameEl.setText(name);
    return this;
  }
  setDesc(desc: string | DocumentFragment): this {
    this.descEl.setText(desc);
    return this;
  }
  setClass(cls: string): this {
    this.settingEl.addClass(cls);
    return this;
  }
  setHeading(): this {
    this.settingEl.addClass("setting-item-heading");
    return this;
  }
  setTooltip(t: string): this {
    this.settingEl.title = t;
    return this;
  }
  setDisabled(d: boolean): this {
    this.settingEl.toggleClass("is-disabled", d);
    return this;
  }
  private label(el: HTMLElement): void {
    const name = this.nameEl.textContent;
    if (name) el.setAttribute("aria-label", name);
  }
  addText(cb: (c: TextComponent) => unknown): this {
    const c = new TextComponent(this.controlEl);
    this.label(c.inputEl);
    cb(c);
    return this;
  }
  addTextArea(cb: (c: TextAreaComponent) => unknown): this {
    const c = new TextAreaComponent(this.controlEl);
    this.label(c.inputEl);
    cb(c);
    return this;
  }
  addDropdown(cb: (c: DropdownComponent) => unknown): this {
    const c = new DropdownComponent(this.controlEl);
    this.label(c.selectEl);
    cb(c);
    return this;
  }
  addToggle(cb: (c: ToggleComponent) => unknown): this {
    const c = new ToggleComponent(this.controlEl);
    this.label(c.toggleEl);
    cb(c);
    return this;
  }
  addButton(cb: (c: ButtonComponent) => unknown): this {
    cb(new ButtonComponent(this.controlEl));
    return this;
  }
  addExtraButton(cb: (c: ButtonComponent) => unknown): this {
    return this.addButton(cb);
  }
}

// ---------------------------------------------------------------- network

export interface RequestUrlParam {
  url: string;
  method?: string;
  contentType?: string;
  body?: string | ArrayBuffer;
  headers?: Record<string, string>;
  throw?: boolean;
}
export interface RequestUrlResponse {
  status: number;
  headers: Record<string, string>;
  text: string;
  json: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  arrayBuffer: ArrayBuffer;
}

export async function requestUrl(req: string | RequestUrlParam): Promise<RequestUrlResponse> {
  const r = typeof req === "string" ? { url: req } : req;
  const headers: Record<string, string> = { ...(r.headers ?? {}) };
  if (r.contentType) headers["Content-Type"] = r.contentType;
  const res = await fetch(r.url, { method: r.method ?? "GET", headers, body: r.body });
  const buf = await res.arrayBuffer();
  const text = new TextDecoder().decode(buf);
  const out: RequestUrlResponse = {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
    text,
    arrayBuffer: buf,
    get json() {
      return JSON.parse(text);
    },
  };
  if (res.status >= 400 && r.throw !== false) throw new Error(`Request failed, status ${res.status}`);
  return out;
}
