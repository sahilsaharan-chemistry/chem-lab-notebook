/** Renders a note the way Obsidian's reading view does: properties, Markdown, [[links]], callouts, tasks, embeds and code blocks. */
import DOMPurify from "dompurify";
import { Marked, type Tokens } from "marked";
import { renderBase } from "./bases.ts";
import { type PageIndex, renderDataview } from "./dataview.ts";
import { analyze, sectionText, splitFrontmatter, splitLinkTarget } from "./meta.ts";
import { type App, type MarkdownPostProcessorContext, TFile } from "./obsidian.ts";

export interface RenderHost {
  app: App;
  index: PageIndex;
  openLink(linktext: string, sourcePath: string, newTab: boolean): void;
  searchTag(tag: string): void;
  toggleTask(path: string, line: number): void;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

interface ParseState {
  blocks: { lang: string; text: string }[];
  special: (lang: string) => boolean;
}
let state: ParseState = { blocks: [], special: () => false };

const marked = new Marked({ gfm: true, breaks: true });
marked.use({
  extensions: [
    {
      name: "wikilink",
      level: "inline",
      start(src: string) {
        const i = src.search(/!?\[\[/);
        return i < 0 ? undefined : i;
      },
      tokenizer(src: string) {
        const m = /^(!?)\[\[([^\]\n]+?)\]\]/.exec(src);
        if (m) return { type: "wikilink", raw: m[0], embed: !!m[1], inner: m[2] };
        return undefined;
      },
      renderer(tok: Tokens.Generic) {
        if (tok.embed) return `<span class="nb-embed" data-target="${esc(tok.inner)}"></span>`;
        const p = splitLinkTarget(tok.inner);
        const text = p.display ?? (p.link ? p.link + (p.subpath ? ` > ${p.subpath.slice(1)}` : "") : p.subpath.slice(1));
        return `<a class="internal-link" href="#" data-href="${esc(p.link + p.subpath)}">${esc(text)}</a>`;
      },
    },
    {
      name: "highlight",
      level: "inline",
      start(src: string) {
        const i = src.indexOf("==");
        return i < 0 ? undefined : i;
      },
      tokenizer(this: { lexer: { inlineTokens(s: string): Tokens.Generic[] } }, src: string) {
        const m = /^==(?=\S)([\s\S]*?\S)==/.exec(src);
        if (m) return { type: "highlight", raw: m[0], tokens: this.lexer.inlineTokens(m[1]) };
        return undefined;
      },
      renderer(this: { parser: { parseInline(t: Tokens.Generic[]): string } }, tok: Tokens.Generic) {
        return `<mark>${this.parser.parseInline(tok.tokens ?? [])}</mark>`;
      },
    },
  ],
  renderer: {
    code(tok: Tokens.Code) {
      const lang = (tok.lang ?? "").trim().split(/\s+/)[0].toLowerCase();
      if (lang && state.special(lang)) {
        state.blocks.push({ lang, text: tok.text });
        return `<div class="nb-codeblock" data-cb="${state.blocks.length - 1}"></div>`;
      }
      return false;
    },
    heading(this: { parser: { parseInline(t: Tokens.Generic[]): string } }, tok: Tokens.Heading) {
      return `<h${tok.depth} data-heading="${esc(tok.text)}">${this.parser.parseInline(tok.tokens)}</h${tok.depth}>\n`;
    },
  },
});

/** Removes %%comments%% outside code. */
function stripComments(md: string): string {
  if (!md.includes("%%")) return md;
  const parts = md.split(/(^\s*(?:```|~~~)[^\n]*\n[\s\S]*?^\s*(?:```|~~~)\s*$)/m);
  return parts.map((p, i) => (i % 2 ? p : p.replace(/%%[\s\S]*?%%/g, ""))).join("");
}

const IMAGE = /\.(png|jpe?g|gif|svg|webp|bmp|avif)$/i;
const VIDEO = /\.(mp4|webm|ogv|mov)$/i;
const AUDIO = /\.(mp3|wav|m4a|ogg|flac)$/i;
const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", svg: "image/svg+xml", webp: "image/webp", bmp: "image/bmp", avif: "image/avif", pdf: "application/pdf", mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime", mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", ogg: "audio/ogg", flac: "audio/flac" };

/** Object URLs made for a container, freed on its next render. */
const blobs = new WeakMap<HTMLElement, string[]>();

export async function fileUrl(app: App, file: TFile, owner: HTMLElement): Promise<string> {
  const buf = await app.vault.readBinary(file);
  const url = URL.createObjectURL(new Blob([buf], { type: MIME[file.extension] ?? "application/octet-stream" }));
  const list = blobs.get(owner) ?? [];
  list.push(url);
  blobs.set(owner, list);
  return url;
}

function freeBlobs(el: HTMLElement): void {
  for (const u of blobs.get(el) ?? []) URL.revokeObjectURL(u);
  blobs.delete(el);
}

const CALLOUT_ALIASES: Record<string, string> = { summary: "abstract", tldr: "abstract", hint: "tip", important: "tip", check: "success", done: "success", help: "question", faq: "question", caution: "warning", attention: "warning", fail: "failure", missing: "failure", error: "danger", cite: "quote" };

function callouts(root: HTMLElement): void {
  for (const bq of [...root.querySelectorAll("blockquote")]) {
    const p = bq.firstElementChild;
    if (!p || p.tagName !== "P") continue;
    const first = p.firstChild;
    if (!first || first.nodeType !== Node.TEXT_NODE) continue;
    const m = /^\[!([\w-]+)\]([+-]?)[ \t]*/.exec(first.textContent ?? "");
    if (!m) continue;
    first.textContent = (first.textContent ?? "").slice(m[0].length);
    const type = m[1].toLowerCase();
    const box = document.createElement("div");
    box.className = "callout";
    box.dataset.callout = CALLOUT_ALIASES[type] ?? type;
    const title = box.createDiv("callout-title");
    const inner = title.createDiv("callout-title-inner");
    const content = box.createDiv("callout-content");
    // title: nodes before the first <br>
    let node: ChildNode | null = p.firstChild;
    while (node && !(node.nodeType === Node.ELEMENT_NODE && (node as Element).tagName === "BR")) {
      const next: ChildNode | null = node.nextSibling;
      inner.appendChild(node);
      node = next;
    }
    if (node) node.remove(); // the <br>
    if (!inner.textContent?.trim()) inner.setText(type.charAt(0).toUpperCase() + type.slice(1));
    if (p.childNodes.length) {
      const rest = content.createEl("p");
      while (p.firstChild) rest.appendChild(p.firstChild);
    }
    p.remove();
    while (bq.firstChild) content.appendChild(bq.firstChild);
    if (m[2]) {
      box.addClass("is-collapsible");
      if (m[2] === "-") box.addClass("is-collapsed");
      title.addEventListener("click", () => box.toggleClass("is-collapsed", !box.hasClass("is-collapsed")));
    }
    bq.replaceWith(box);
  }
}

const TAG_RE = /(^|[\s(,;])#([\p{L}\p{N}_\-/]*[\p{L}_\-/][\p{L}\p{N}_\-/]*)/gu;

function tags(root: HTMLElement, host: RenderHost): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => ((n.parentElement?.closest("code, pre, a, .nb-codeblock, h1, h2, h3, h4, h5, h6") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)),
  });
  const nodes: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if ((n.textContent ?? "").includes("#")) nodes.push(n as Text);
  for (const n of nodes) {
    const text = n.textContent ?? "";
    TAG_RE.lastIndex = 0;
    if (!TAG_RE.test(text)) continue;
    TAG_RE.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of text.matchAll(TAG_RE)) {
      const start = m.index! + m[1].length;
      frag.append(text.slice(last, start));
      const a = document.createElement("a");
      a.className = "tag";
      a.href = "#";
      a.textContent = `#${m[2]}`;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        host.searchTag(`#${m[2]}`);
      });
      frag.append(a);
      last = start + m[2].length + 1;
    }
    frag.append(text.slice(last));
    n.replaceWith(frag);
  }
}

/** Click handling for internal links anywhere inside `root` (also links made later by blocks). */
export function wireLinks(root: HTMLElement, host: RenderHost, sourcePath: string): void {
  root.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest("a");
    if (!a || !root.contains(a)) return;
    if (a.classList.contains("internal-link")) {
      e.preventDefault();
      const href = a.getAttribute("data-href") ?? a.getAttribute("href") ?? "";
      host.openLink(href, sourcePath, e.ctrlKey || e.metaKey);
    }
  });
}

function markLinks(root: HTMLElement, host: RenderHost, sourcePath: string): void {
  for (const a of root.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    if (a.classList.contains("internal-link") || a.classList.contains("tag")) continue;
    const href = a.getAttribute("href") ?? "";
    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.classList.add("external-link");
    } else if (href && !href.startsWith("#")) {
      let target = href;
      try {
        target = decodeURIComponent(href);
      } catch {
        /* keep */
      }
      a.classList.add("internal-link");
      a.setAttribute("data-href", target);
      a.setAttribute("href", "#");
    }
  }
  for (const a of root.querySelectorAll<HTMLAnchorElement>("a.internal-link")) {
    const target = (a.getAttribute("data-href") ?? "").replace(/#.*$/, "");
    if (target && !host.app.metadataCache.getFirstLinkpathDest(target, sourcePath)) a.classList.add("is-unresolved");
  }
}

async function images(root: HTMLElement, host: RenderHost, sourcePath: string, owner: HTMLElement): Promise<void> {
  for (const img of root.querySelectorAll<HTMLImageElement>("img")) {
    const src = img.getAttribute("src") ?? "";
    if (!src || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(src)) continue;
    let target = src;
    try {
      target = decodeURIComponent(src);
    } catch {
      /* keep */
    }
    const f = host.app.metadataCache.getFirstLinkpathDest(target, sourcePath);
    if (f) img.src = await fileUrl(host.app, f, owner);
  }
}

async function embeds(root: HTMLElement, host: RenderHost, sourcePath: string, depth: number, owner: HTMLElement): Promise<void> {
  for (const span of [...root.querySelectorAll<HTMLElement>("span.nb-embed")]) {
    const p = splitLinkTarget(span.dataset.target ?? "");
    const file = host.app.metadataCache.getFirstLinkpathDest(p.link || sourcePath, sourcePath) ?? (p.link ? null : host.app.vault.getFileByPath(sourcePath));
    if (!file) {
      span.replaceWith(Object.assign(document.createElement("span"), { className: "nb-embed-missing", textContent: `“${p.link}” not found` }));
      continue;
    }
    const size = /^(\d+)(?:x(\d+))?$/.exec(p.display ?? "");
    if (IMAGE.test(file.name)) {
      const img = document.createElement("img");
      img.alt = p.display && !size ? p.display : file.basename;
      if (size) {
        img.width = +size[1];
        if (size[2]) img.height = +size[2];
      }
      img.src = await fileUrl(host.app, file, owner);
      span.replaceWith(img);
    } else if (file.extension === "pdf") {
      const fr = document.createElement("iframe");
      fr.className = "nb-pdf";
      fr.title = file.name;
      fr.src = await fileUrl(host.app, file, owner);
      span.replaceWith(fr);
    } else if (VIDEO.test(file.name) || AUDIO.test(file.name)) {
      const m = document.createElement(VIDEO.test(file.name) ? "video" : "audio");
      m.controls = true;
      m.src = await fileUrl(host.app, file, owner);
      span.replaceWith(m);
    } else if (file.extension === "md" && depth < 2) {
      const box = document.createElement("div");
      box.className = "markdown-embed";
      const head = box.createDiv("markdown-embed-title");
      head.createEl("a", { cls: "internal-link", href: "#", text: file.basename + (p.subpath ? ` > ${p.subpath.slice(1)}` : ""), attr: { "data-href": file.path + p.subpath } });
      const text = await host.app.vault.cachedRead(file);
      let body = splitFrontmatter(text).body;
      if (p.subpath && !p.subpath.startsWith("#^")) body = sectionText(body, p.subpath.slice(1)) ?? `Heading “${p.subpath.slice(1)}” not found in ${file.basename}.`;
      const content = box.createDiv("markdown-embed-content");
      span.replaceWith(box);
      await renderMarkdown(host, body, content, file.path, { depth: depth + 1, owner, interactiveTasks: false });
    } else {
      const a = document.createElement("a");
      a.className = "internal-link";
      a.href = "#";
      a.dataset.href = file.path;
      a.textContent = file.name;
      span.replaceWith(a);
    }
  }
}

export interface MarkdownOptions {
  depth?: number;
  owner?: HTMLElement;
  /** Tick boxes write back to the note (only for the note's own body). */
  interactiveTasks?: boolean;
  /** The full note text, to map checkboxes to lines. */
  fullText?: string;
  frontmatter?: Record<string, unknown>;
}

/** Renders Markdown (without frontmatter) into `el`. */
export async function renderMarkdown(host: RenderHost, markdown: string, el: HTMLElement, sourcePath: string, opts: MarkdownOptions = {}): Promise<void> {
  const owner = opts.owner ?? el;
  const depth = opts.depth ?? 0;
  const special = (lang: string) => host.app.codeBlocks.has(lang) || lang === "dataview" || lang === "base" || lang === "dataviewjs";
  state = { blocks: [], special };
  const html = marked.parse(stripComments(markdown), { async: false }) as string;
  const blocks = state.blocks;
  el.innerHTML = DOMPurify.sanitize(html, { ADD_ATTR: ["target"], FORBID_TAGS: ["style", "form"], FORBID_ATTR: ["style"] });

  callouts(el);
  // task checkboxes, in document order, before blocks add their own
  const boxes = [...el.querySelectorAll<HTMLInputElement>("li > input[type=checkbox]")];
  if (opts.interactiveTasks && opts.fullText !== undefined) {
    const tasks = analyze(opts.fullText).tasks ?? [];
    boxes.forEach((b, i) => {
      b.disabled = false;
      b.classList.add("task-list-item-checkbox");
      b.closest("li")?.classList.add("task-list-item");
      const t = tasks[i];
      if (!t) return;
      if (b.checked) b.closest("li")?.classList.add("is-checked");
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        host.toggleTask(sourcePath, t.line);
      });
    });
  } else {
    for (const b of boxes) b.closest("li")?.classList.add("task-list-item");
  }
  tags(el, host);
  markLinks(el, host, sourcePath);
  if (depth === 0) wireLinks(el, host, sourcePath);
  await images(el, host, sourcePath, owner);
  await embeds(el, host, sourcePath, depth, owner);

  const fm = opts.frontmatter ?? (host.app.vault.getFileByPath(sourcePath) ? host.app.metadataCache.getCache(sourcePath)?.frontmatter : undefined);
  const jobs: Promise<unknown>[] = [];
  for (const div of el.querySelectorAll<HTMLElement>("div.nb-codeblock")) {
    const b = blocks[Number(div.dataset.cb)];
    if (!b) continue;
    div.className = `block-language-${b.lang}`;
    if (b.lang === "dataview") {
      renderDataview(b.text, div, { app: host.app, sourcePath, index: host.index });
      continue;
    }
    if (b.lang === "base") {
      renderBase(b.text, div, { app: host.app, index: host.index, sourcePath, viewKey: `${sourcePath}#${div.dataset.cb}` });
      continue;
    }
    if (b.lang === "dataviewjs") {
      div.createDiv({ cls: "dataview-error", text: "dataviewjs (JavaScript) queries run only in Obsidian." });
      div.createEl("pre").createEl("code", { text: b.text });
      continue;
    }
    const proc = host.app.codeBlocks.get(b.lang)!;
    const ctx: MarkdownPostProcessorContext = { docId: sourcePath, sourcePath, frontmatter: fm, addChild: () => undefined, getSectionInfo: () => null };
    jobs.push(Promise.resolve(proc(b.text, div, ctx)).catch((e) => div.createDiv({ cls: "chem-nb-errors", text: `${b.lang} block: ${(e as Error).message}` })));
  }
  await Promise.all(jobs);
  // links created by blocks (reagent tables, Dataview) still need the unresolved mark
  markLinks(el, host, sourcePath);
}

/** The properties box above a note. */
export function renderProperties(fm: Record<string, unknown>, el: HTMLElement, host: RenderHost, sourcePath: string): void {
  const keys = Object.keys(fm);
  if (!keys.length) return;
  const box = el.createDiv("metadata-container");
  const collapsed = localStorage.getItem("nb-properties-collapsed") === "1";
  box.toggleClass("is-collapsed", collapsed);
  const head = box.createEl("button", { cls: "metadata-heading", text: "Properties", attr: { type: "button", "aria-expanded": String(!collapsed) } });
  head.addEventListener("click", () => {
    const now = !box.hasClass("is-collapsed");
    box.toggleClass("is-collapsed", now);
    head.setAttribute("aria-expanded", String(!now));
    localStorage.setItem("nb-properties-collapsed", now ? "1" : "0");
  });
  const table = box.createEl("table", { cls: "metadata-properties" });
  const value = (cell: HTMLElement, v: unknown, key: string) => {
    if (v === null || v === undefined || v === "") {
      cell.createSpan({ cls: "metadata-empty", text: "Empty" });
      return;
    }
    if (Array.isArray(v)) {
      for (const x of v) {
        const pill = cell.createSpan({ cls: key === "tags" ? "metadata-pill tag" : "metadata-pill" });
        value(pill, key === "tags" ? `#${String(x).replace(/^#/, "")}` : x, "");
      }
      return;
    }
    if (typeof v === "object") {
      cell.setText(JSON.stringify(v));
      return;
    }
    const s = String(v);
    let last = 0;
    for (const m of s.matchAll(/\[\[([^\]]+)\]\]/g)) {
      cell.appendText(s.slice(last, m.index));
      const p = splitLinkTarget(m[1]);
      const a = cell.createEl("a", { cls: "internal-link", href: "#", text: p.display ?? p.link, attr: { "data-href": p.link + p.subpath } });
      if (!host.app.metadataCache.getFirstLinkpathDest(p.link, sourcePath)) a.addClass("is-unresolved");
      last = m.index! + m[0].length;
    }
    const rest = s.slice(last);
    if (/^https?:\/\/\S+$/.test(rest)) cell.createEl("a", { cls: "external-link", href: rest, text: rest, attr: { target: "_blank", rel: "noopener noreferrer" } });
    else cell.appendText(rest);
  };
  for (const k of keys) {
    const tr = table.createEl("tr");
    tr.createEl("th", { text: k });
    value(tr.createEl("td"), fm[k], k);
  }
}

/** A whole note: properties then body. */
export async function renderNote(host: RenderHost, file: TFile, text: string, el: HTMLElement): Promise<void> {
  freeBlobs(el);
  el.empty();
  const sp = splitFrontmatter(text);
  const cache = host.app.metadataCache.getFileCache(file);
  if (cache?.frontmatterError) el.createDiv({ cls: "chem-nb-errors", text: `Properties could not be read: ${cache.frontmatterError}` });
  if (cache?.frontmatter) renderProperties(cache.frontmatter, el, host, file.path);
  const body = el.createDiv("markdown-preview-section");
  await renderMarkdown(host, sp.body, body, file.path, { owner: el, interactiveTasks: true, fullText: text, frontmatter: cache?.frontmatter });
  wireLinks(el.querySelector(".metadata-container") ?? document.createElement("div"), host, file.path);
}
