/** Runs ```dataview TABLE / LIST / TASK queries against the notebook (the commonly used part of Dataview). */
import { allTags, toggleTask } from "./meta.ts";
import { DateValue, evaluate, isObj, Link, linkFromText, linkName, member, Parser, parseDate, sanitizeKey, tokenize, toText, compare, type Node, type Scope, type Value, truthy } from "./expr.ts";
import { type App, TFile } from "./obsidian.ts";

// ---------------------------------------------------------------- pages

const startOfDay = (ms: number) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export class PageIndex {
  private pages = new Map<string, { [k: string]: Value }>();
  private dirty = true;
  private app: App;

  constructor(app: App) {
    this.app = app;
    const mark = () => (this.dirty = true);
    app.metadataCache.on("changed", mark);
    app.metadataCache.on("resolved", mark);
    for (const e of ["create", "delete", "rename", "modify"]) app.vault.on(e, mark);
  }

  private convert(v: unknown, sourcePath: string): Value {
    if (v === null || v === undefined) return null;
    if (typeof v === "number" || typeof v === "boolean") return v;
    if (typeof v === "string") {
      const link = /^\s*\[\[([^\]]+)\]\]\s*$/.exec(v);
      if (link) return this.link(linkFromText(link[1]), sourcePath);
      const d = parseDate(v);
      if (d) return d;
      return v;
    }
    if (Array.isArray(v)) return v.map((x) => this.convert(x, sourcePath));
    if (typeof v === "object") return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, this.convert(x, sourcePath)]));
    return String(v);
  }

  /** A link with its path resolved when the target exists. */
  link(l: Link, sourcePath: string): Link {
    const f = this.app.metadataCache.getFirstLinkpathDest(l.path, sourcePath);
    return f ? new Link(f.path, l.display, l.subpath, l.embed) : l;
  }

  private build(): void {
    this.pages.clear();
    const mc = this.app.metadataCache;
    const inlinks = new Map<string, Link[]>();
    for (const [src, dests] of Object.entries(mc.resolvedLinks)) {
      for (const d of Object.keys(dests)) {
        const list = inlinks.get(d) ?? [];
        list.push(new Link(src));
        inlinks.set(d, list);
      }
    }
    for (const file of this.app.vault.getMarkdownFiles()) {
      const cache = mc.getFileCache(file);
      const fm = cache?.frontmatter ?? {};
      const page: { [k: string]: Value } = {};
      for (const [k, v] of Object.entries(fm)) {
        const val = this.convert(v, file.path);
        page[k] = val;
        const s = sanitizeKey(k);
        if (s !== k && !(s in page)) page[s] = val;
      }
      const explicit = allTags(cache);
      const expanded = new Set<string>();
      for (const t of explicit) {
        const parts = t.slice(1).split("/");
        for (let i = 1; i <= parts.length; i++) expanded.add("#" + parts.slice(0, i).join("/"));
      }
      const nameDay = /(\d{4})-?(\d{2})-?(\d{2})/.exec(file.basename);
      const day = nameDay ? parseDate(`${nameDay[1]}-${nameDay[2]}-${nameDay[3]}`) : page.date instanceof DateValue ? new DateValue(startOfDay((page.date as DateValue).ms)) : null;
      const self = new Link(file.path);
      const tasks: Value[] = (cache?.tasks ?? []).map((t) => ({
        text: t.text,
        status: t.status,
        completed: t.status.toLowerCase() === "x",
        checked: t.status !== " ",
        fullyCompleted: t.status.toLowerCase() === "x",
        line: t.line,
        path: file.path,
        link: self,
        task: true,
        tags: [...t.text.matchAll(/(^|\s)(#[\p{L}\p{N}_/-]+)/gu)].map((m) => m[2]),
      }));
      const fmLinks = (cache?.frontmatterLinks ?? []).map((l) => this.link(new Link(l.link), file.path));
      const outlinks = [...(cache?.links ?? []), ...(cache?.embeds ?? [])].map((l) => this.link(new Link(l.link, undefined, l.subpath), file.path));
      page.file = {
        name: file.basename,
        path: file.path,
        folder: file.parent && !file.parent.isRoot() ? file.parent.path : "",
        ext: file.extension,
        link: self,
        size: file.stat.size,
        ctime: new DateValue(file.stat.ctime, true),
        cday: new DateValue(startOfDay(file.stat.ctime)),
        mtime: new DateValue(file.stat.mtime, true),
        mday: new DateValue(startOfDay(file.stat.mtime)),
        tags: [...expanded],
        etags: explicit,
        inlinks: inlinks.get(file.path) ?? [],
        outlinks: [...outlinks, ...fmLinks],
        aliases: Array.isArray(fm.aliases) ? (fm.aliases as Value[]) : typeof fm.aliases === "string" ? [fm.aliases] : [],
        tasks,
        lists: tasks,
        frontmatter: this.convert(fm, file.path),
        day,
        starred: false,
      };
      this.pages.set(file.path, page);
    }
    this.dirty = false;
  }

  all(): { [k: string]: Value }[] {
    if (this.dirty) this.build();
    return [...this.pages.values()];
  }

  get(path: string): { [k: string]: Value } | undefined {
    if (this.dirty) this.build();
    return this.pages.get(path);
  }

  byLink(l: Link, sourcePath: string): { [k: string]: Value } | undefined {
    if (this.dirty) this.build();
    return this.pages.get(l.path) ?? this.pages.get(this.link(l, sourcePath).path);
  }
}

// ---------------------------------------------------------------- query

type Source =
  | { k: "all" }
  | { k: "folder"; path: string }
  | { k: "tag"; tag: string }
  | { k: "link"; link: Link; outgoing: boolean }
  | { k: "and" | "or"; a: Source; b: Source }
  | { k: "not"; a: Source };

type Op =
  | { k: "from"; src: Source }
  | { k: "where"; e: Node }
  | { k: "sort"; keys: { e: Node; desc: boolean }[] }
  | { k: "group"; e: Node; name: string }
  | { k: "flatten"; e: Node; name: string }
  | { k: "limit"; n: number };

export interface Query {
  type: "table" | "list" | "task" | "calendar";
  withoutId: boolean;
  fields: { e: Node; name: string }[];
  ops: Op[];
}

const COMMANDS = new Set(["from", "where", "sort", "group", "flatten", "limit"]);

export function parseQuery(src: string): Query {
  const text = src.replace(/^\s*\/\/.*$/gm, "");
  const toks = tokenize(text);
  const p = new Parser(toks);
  const word = () => (p.peek().t === "id" ? String(p.peek().v).toLowerCase() : "");
  const type = word();
  if (!["table", "list", "task", "calendar"].includes(type)) throw new Error("A query starts with TABLE, LIST or TASK");
  p.i++;
  const q: Query = { type: type as Query["type"], withoutId: false, fields: [], ops: [] };
  if (word() === "without" && p.isWord("id", 1)) {
    p.i += 2;
    q.withoutId = true;
  }
  if (type !== "task" && type !== "calendar") {
    while (p.peek().t !== "eof" && !COMMANDS.has(word())) {
      const start = p.peek().s;
      const e = p.expr();
      const end = p.peek().s;
      let name = text.slice(start, end).trim();
      if (word() === "as") {
        p.i++;
        const t = p.next();
        name = String(t.v);
      }
      q.fields.push({ e, name });
      if (p.isOp(",")) p.i++;
      else break;
    }
  } else if (type === "calendar") {
    q.fields.push({ e: p.expr(), name: "date" });
  }
  while (p.peek().t !== "eof") {
    const w = word();
    if (!COMMANDS.has(w)) throw new Error(`Unexpected "${String(p.peek().v)}"`);
    p.i++;
    if (w === "from") q.ops.push({ k: "from", src: parseSource(p, word) });
    else if (w === "where") q.ops.push({ k: "where", e: p.expr() });
    else if (w === "sort") {
      const keys: { e: Node; desc: boolean }[] = [];
      do {
        const e = p.expr();
        let desc = false;
        const d = word();
        if (["asc", "ascending", "desc", "descending"].includes(d)) {
          p.i++;
          desc = d.startsWith("desc");
        }
        keys.push({ e, desc });
      } while (p.isOp(",") && p.next());
      q.ops.push({ k: "sort", keys });
    } else if (w === "group" || w === "flatten") {
      if (w === "group") {
        if (word() !== "by") throw new Error("Expected GROUP BY");
        p.i++;
      }
      const start = p.peek().s;
      const e = p.expr();
      let name = text.slice(start, p.peek().s).trim();
      if (word() === "as") {
        p.i++;
        name = String(p.next().v);
      }
      q.ops.push(w === "group" ? { k: "group", e, name } : { k: "flatten", e, name });
    } else if (w === "limit") {
      const t = p.next();
      if (t.t !== "num") throw new Error("LIMIT needs a number");
      q.ops.push({ k: "limit", n: t.v });
    }
  }
  return q;
}

function parseSource(p: Parser, word: () => string): Source {
  const atom = (): Source => {
    if (p.isOp("-") || p.isOp("!")) {
      p.i++;
      return { k: "not", a: atom() };
    }
    if (p.isOp("(")) {
      p.i++;
      const s = or();
      p.expectOp(")");
      return s;
    }
    const t = p.next();
    if (t.t === "str") return { k: "folder", path: t.v.replace(/^\/+|\/+$/g, "") };
    if (t.t === "tag") return { k: "tag", tag: t.v };
    if (t.t === "link") return { k: "link", link: linkFromText(t.v), outgoing: false };
    if (t.t === "id" && (t.v.toLowerCase() === "outgoing" || t.v.toLowerCase() === "incoming") && p.isOp("(")) {
      p.i++;
      const l = p.next();
      if (l.t !== "link") throw new Error("outgoing() needs a [[link]]");
      p.expectOp(")");
      return { k: "link", link: linkFromText(l.v), outgoing: t.v.toLowerCase() === "outgoing" };
    }
    throw new Error(`FROM: unexpected "${String(t.v)}"`);
  };
  const and = (): Source => {
    let a = atom();
    while (word() === "and" || p.isOp("&") || p.isOp("&&")) {
      p.i++;
      a = { k: "and", a, b: atom() };
    }
    return a;
  };
  const or = (): Source => {
    let a = and();
    while (word() === "or" || p.isOp("|") || p.isOp("||")) {
      p.i++;
      a = { k: "or", a, b: and() };
    }
    return a;
  };
  return or();
}

type Row = { [k: string]: Value };
interface Group {
  key: Value;
  rows: Row[];
}

export interface QueryResult {
  query: Query;
  rows: Row[];
  groups: Group[] | null;
  groupName: string;
  thisPage: Row | undefined;
}

export function runQuery(index: PageIndex, src: string, sourcePath: string): QueryResult {
  const query = parseQuery(src);
  const thisPage = index.get(sourcePath);
  const pageScope = (row: Row, extra?: Record<string, Value>): Scope => ({
    get: (name) => {
      if (extra && name in extra) return extra[name];
      if (name === "this") return thisPage ?? null;
      return member(row, name, pageScope(row));
    },
    page: (l) => index.byLink(l, sourcePath),
  });
  const matches = (src: Source, page: Row): boolean => {
    const file = page.file as Row;
    switch (src.k) {
      case "all":
        return true;
      case "folder": {
        const path = String(file.path);
        return src.path === "" || path.startsWith(src.path + "/") || path === src.path || path === `${src.path}.md`;
      }
      case "tag": {
        const tags = (file.tags as string[]).map((t) => t.toLowerCase());
        return tags.includes(src.tag.toLowerCase());
      }
      case "link": {
        const target = src.link.path === "" ? sourcePath : index.link(src.link, sourcePath).path;
        if (src.outgoing) {
          const t = index.get(target);
          return !!t && ((t.file as Row).outlinks as Link[]).some((l) => l.path === file.path);
        }
        return ((file.outlinks as Link[]) ?? []).some((l) => l.path === target);
      }
      case "and":
        return matches(src.a, page) && matches(src.b, page);
      case "or":
        return matches(src.a, page) || matches(src.b, page);
      case "not":
        return !matches(src.a, page);
    }
  };
  let pages = index.all();
  const from = query.ops.find((o) => o.k === "from") as { k: "from"; src: Source } | undefined;
  if (from) pages = pages.filter((p) => matches(from.src, p));
  let rows: Row[] =
    query.type === "task"
      ? pages.flatMap((p) => ((p.file as Row).tasks as Row[]).map((t) => ({ ...p, ...t })))
      : pages;
  let groups: Group[] | null = null;
  let groupName = "";
  const scopeFor = (r: Row | Group): Scope => (groups ? { get: (n) => (n === "key" || n === groupName ? (r as Group).key : n === "rows" ? (r as Group).rows : n === "this" ? thisPage ?? null : null), page: (l) => index.byLink(l, sourcePath) } : pageScope(r as Row));
  for (const op of query.ops) {
    if (op.k === "from") continue;
    if (op.k === "where") {
      if (groups) groups = groups.filter((g) => truthy(evaluate(op.e, scopeFor(g))));
      else rows = rows.filter((r) => truthy(evaluate(op.e, scopeFor(r))));
    } else if (op.k === "sort") {
      const cmp = (a: Row | Group, b: Row | Group) => {
        for (const k of op.keys) {
          const c = compare(evaluate(k.e, scopeFor(a)), evaluate(k.e, scopeFor(b)));
          if (c) return k.desc ? -c : c;
        }
        return 0;
      };
      if (groups) groups.sort(cmp);
      else rows.sort(cmp);
    } else if (op.k === "group") {
      const map: Group[] = [];
      for (const r of rows) {
        const key = evaluate(op.e, scopeFor(r));
        const g = map.find((x) => compare(x.key, key) === 0 && (x.key instanceof Link ? key instanceof Link && x.key.path === key.path : true));
        if (g) g.rows.push(r);
        else map.push({ key, rows: [r] });
      }
      map.sort((a, b) => compare(a.key, b.key));
      groups = map;
      groupName = op.name;
    } else if (op.k === "flatten") {
      const out: Row[] = [];
      for (const r of rows) {
        const v = evaluate(op.e, scopeFor(r));
        const list = Array.isArray(v) ? v : [v];
        for (const x of list) out.push({ ...r, [op.name]: x });
      }
      rows = out;
    } else if (op.k === "limit") {
      if (groups) groups = groups.slice(0, op.n);
      else rows = rows.slice(0, op.n);
    }
  }
  return { query, rows, groups, groupName, thisPage };
}

// ---------------------------------------------------------------- rendering

export interface RenderOptions {
  app: App;
  sourcePath: string;
  index: PageIndex;
}

export function renderValue(el: HTMLElement, v: Value | undefined, o: RenderOptions): void {
  if (v === null || v === undefined || (Array.isArray(v) && v.length === 0)) {
    el.createSpan({ cls: "dataview-null", text: "–" });
    return;
  }
  if (v instanceof Link) {
    const f = o.app.vault.getAbstractFileByPath(v.path);
    const a = el.createEl("a", { cls: "internal-link", text: v.display ?? linkName(v), href: "#", attr: { "data-href": v.path + v.subpath } });
    if (!(f instanceof TFile)) a.addClass("is-unresolved");
    return;
  }
  if (Array.isArray(v)) {
    if (v.length === 1) return renderValue(el, v[0], o);
    const ul = el.createEl("ul", { cls: "dataview-list" });
    for (const x of v) renderValue(ul.createEl("li"), x, o);
    return;
  }
  if (typeof v === "string") {
    // [[links]] inside text
    let last = 0;
    for (const m of v.matchAll(/\[\[([^\]]+)\]\]/g)) {
      el.appendText(v.slice(last, m.index));
      renderValue(el, o.index.link(linkFromText(m[1]), o.sourcePath), o);
      last = m.index! + m[0].length;
    }
    el.appendText(v.slice(last));
    return;
  }
  if (isObj(v)) {
    for (const [k, x] of Object.entries(v)) {
      const d = el.createDiv();
      d.createSpan({ cls: "dataview-key", text: `${k}: ` });
      renderValue(d, x, o);
    }
    return;
  }
  el.appendText(toText(v));
}

export function renderResult(el: HTMLElement, res: QueryResult, o: RenderOptions, onToggleTask: (path: string, line: number) => void): void {
  const q = res.query;
  const ctxScope = (r: Row): Scope => ({
    get: (n) => (n === "this" ? res.thisPage ?? null : member(r, n, { get: () => null, page: (l) => o.index.byLink(l, o.sourcePath) })),
    page: (l) => o.index.byLink(l, o.sourcePath),
  });
  const groupScope = (g: Group): Scope => ({
    get: (n) => (n === "key" || n === res.groupName ? g.key : n === "rows" ? g.rows : n === "this" ? res.thisPage ?? null : null),
    page: (l) => o.index.byLink(l, o.sourcePath),
  });
  const items: (Row | Group)[] = res.groups ?? res.rows;
  if (!items.length) {
    el.createDiv({ cls: "dataview-empty", text: `No results to show for this ${q.type} query.` });
    return;
  }
  const evalField = (e: Node, item: Row | Group) => {
    try {
      return evaluate(e, res.groups ? groupScope(item as Group) : ctxScope(item as Row));
    } catch (err) {
      return `⚠ ${(err as Error).message}`;
    }
  };
  if (q.type === "table") {
    const wrap = el.createDiv({ cls: "table-view-wrap" });
    const table = wrap.createEl("table", { cls: "dataview table-view-table" });
    const hr = table.createEl("thead").createEl("tr");
    if (!q.withoutId) hr.createEl("th", { text: `${res.groups ? "Group" : "File"} (${items.length})` });
    for (const f of q.fields) hr.createEl("th", { text: f.name });
    const tb = table.createEl("tbody");
    for (const item of items) {
      const tr = tb.createEl("tr");
      if (!q.withoutId) renderValue(tr.createEl("td"), res.groups ? (item as Group).key : ((item as Row).file as Row).link, o);
      for (const f of q.fields) renderValue(tr.createEl("td"), evalField(f.e, item), o);
    }
    return;
  }
  if (q.type === "list") {
    const ul = el.createEl("ul", { cls: "dataview list-view-ul" });
    for (const item of items) {
      const li = ul.createEl("li");
      if (res.groups) {
        renderValue(li, (item as Group).key, o);
        const sub = li.createEl("ul");
        for (const r of (item as Group).rows) {
          const sli = sub.createEl("li");
          if (q.fields[0]) renderValue(sli, evaluate(q.fields[0].e, ctxScope(r)), o);
          else renderValue(sli, (r.file as Row).link, o);
        }
        continue;
      }
      if (!q.withoutId) renderValue(li, ((item as Row).file as Row).link, o);
      if (q.fields[0]) {
        if (!q.withoutId) li.appendText(": ");
        renderValue(li, evalField(q.fields[0].e, item), o);
      }
    }
    return;
  }
  if (q.type === "task") {
    const taskList = (parent: HTMLElement, rows: Row[]) => {
      const ul = parent.createEl("ul", { cls: "contains-task-list dataview" });
      for (const r of rows) {
        const li = ul.createEl("li", { cls: "task-list-item" });
        const box = li.createEl("input", { type: "checkbox", cls: "task-list-item-checkbox" });
        box.checked = r.status !== " ";
        box.addEventListener("click", (e) => {
          e.stopPropagation();
          onToggleTask(String(r.path), Number(r.line));
        });
        renderValue(li.createSpan(), String(r.text), o);
        if (!res.groups) {
          li.appendText(" ");
          const src = li.createSpan({ cls: "dataview-task-source" });
          renderValue(src, (r.file as Row).link, o);
        }
      }
    };
    if (res.groups) {
      for (const g of res.groups as Group[]) {
        const h = el.createEl("h4", { cls: "dataview-group" });
        renderValue(h, g.key, o);
        taskList(el, g.rows);
      }
    } else taskList(el, res.rows);
    return;
  }
  el.createDiv({ cls: "dataview-empty", text: "CALENDAR views are shown in Obsidian only." });
}

export function renderDataview(source: string, el: HTMLElement, o: RenderOptions): void {
  const box = el.createDiv({ cls: "block-language-dataview" });
  try {
    const res = runQuery(o.index, source, o.sourcePath);
    renderResult(box, res, o, async (path, line) => {
      const f = o.app.vault.getFileByPath(path);
      if (f) await o.app.vault.process(f, (t) => toggleTask(t, line));
    });
  } catch (e) {
    box.createDiv({ cls: "dataview-error", text: `Dataview: ${(e as Error).message}` });
  }
}

