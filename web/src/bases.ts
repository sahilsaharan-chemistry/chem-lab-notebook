/** Shows Obsidian Bases (.base files and ```base blocks) as table or card views. */
import { parse as parseYamlText } from "yaml";
import { compare, evaluate, isObj, Link, member, parseExpr, toText, truthy, type Scope, type Value } from "./expr.ts";
import type { PageIndex } from "./dataview.ts";
import { renderValue } from "./dataview.ts";
import type { App } from "./obsidian.ts";

type Filter = string | { and?: Filter[]; or?: Filter[]; not?: Filter[] };

interface ViewSpec {
  type?: string;
  name?: string;
  filters?: Filter;
  order?: string[];
  sort?: { property: string; direction?: string }[];
  groupBy?: { property: string; direction?: string };
  limit?: number;
}

interface BaseSpec {
  filters?: Filter;
  formulas?: Record<string, string>;
  properties?: Record<string, { displayName?: string }>;
  views?: ViewSpec[];
}

type Row = { [k: string]: Value };

const FILE_KEY = "__file";

function fileObject(page: Row): Row {
  const f = page.file as Row;
  return {
    [FILE_KEY]: f.path,
    name: f.name,
    basename: f.name,
    path: f.path,
    folder: f.folder,
    ext: f.ext,
    size: f.size,
    ctime: f.ctime,
    mtime: f.mtime,
    tags: f.tags,
    links: f.outlinks,
    backlinks: f.inlinks,
    file: f.link,
  };
}

function scopeFor(page: Row, spec: BaseSpec, index: PageIndex, sourcePath: string): Scope {
  const file = fileObject(page);
  const note: Row = {};
  for (const [k, v] of Object.entries(page)) if (k !== "file") note[k] = v;
  const formulaCache = new Map<string, Value>();
  const scope: Scope = {
    get: (name) => {
      if (name === "file") return file;
      if (name === "note") return note;
      if (name === "this") return index.get(sourcePath) ?? null;
      if (name === "formula") {
        const out: Row = {};
        for (const k of Object.keys(spec.formulas ?? {})) out[k] = formula(k);
        return out;
      }
      return member(note, name);
    },
    page: (l) => index.byLink(l, sourcePath),
    method: (obj, name, args) => {
      if (isObj(obj) && FILE_KEY in obj) {
        const path = String(obj[FILE_KEY]);
        if (name === "inFolder") {
          const f = toText(args[0] ?? "").replace(/^\/+|\/+$/g, "");
          return f === "" || path.startsWith(f + "/");
        }
        if (name === "hasTag") {
          const tags = ((page.file as Row).tags as string[]).map((t) => t.toLowerCase());
          return args.some((a) => tags.includes("#" + toText(a).replace(/^#/, "").toLowerCase()));
        }
        if (name === "hasLink") {
          const target = args[0] instanceof Link ? index.link(args[0], sourcePath).path : toText(args[0]);
          return ((page.file as Row).outlinks as Link[]).some((l) => l.path === target || l.path.replace(/\.md$/, "").endsWith(target));
        }
        if (name === "hasProperty") return toText(args[0]) in note;
        if (name === "asLink") return (page.file as Row).link;
      }
      if (typeof obj === "string" || obj === null) {
        const s = obj ?? "";
        if (name === "contains") return s.includes(toText(args[0]));
        if (name === "startsWith") return s.startsWith(toText(args[0]));
        if (name === "endsWith") return s.endsWith(toText(args[0]));
        if (name === "isEmpty") return s === "";
        if (name === "lower") return s.toLowerCase();
        if (name === "upper") return s.toUpperCase();
      }
      if (Array.isArray(obj)) {
        if (name === "contains") return obj.some((x) => toText(x) === toText(args[0]) || (x instanceof Link && args[0] instanceof Link && x.path === index.link(args[0], sourcePath).path));
        if (name === "isEmpty") return obj.length === 0;
        if (name === "join") return obj.map(toText).join(args[0] === undefined ? ", " : toText(args[0]));
      }
      return undefined;
    },
  };
  function formula(name: string): Value {
    if (formulaCache.has(name)) return formulaCache.get(name)!;
    formulaCache.set(name, null);
    let v: Value = null;
    try {
      v = evaluate(parseExpr(spec.formulas![name]), scope);
    } catch {
      v = null;
    }
    formulaCache.set(name, v);
    return v;
  }
  return scope;
}

function passes(f: Filter | undefined, scope: Scope): boolean {
  if (f === undefined || f === null) return true;
  if (typeof f === "string") return truthy(evaluate(parseExpr(f), scope));
  if (f.and) return f.and.every((x) => passes(x, scope));
  if (f.or) return f.or.some((x) => passes(x, scope));
  if (f.not) return !f.not.some((x) => passes(x, scope));
  return true;
}

function columnValue(id: string, scope: Scope): Value {
  if (id === "file.name") return (scope.get("file") as Row).file;
  return evaluate(parseExpr(id), scope);
}

function label(id: string, spec: BaseSpec): string {
  const dn = spec.properties?.[id]?.displayName ?? spec.properties?.[id.replace(/^note\./, "")]?.displayName;
  if (dn) return dn;
  const names: Record<string, string> = { "file.name": "Name", "file.mtime": "Modified", "file.ctime": "Created", "file.folder": "Folder", "file.tags": "Tags", "file.ext": "Extension", "file.size": "Size" };
  return names[id] ?? id.replace(/^(note|formula)\./, "");
}

export interface BaseOptions {
  app: App;
  index: PageIndex;
  sourcePath: string;
  /** Remembers the chosen view between renders. */
  viewKey: string;
}

export function renderBase(source: string, el: HTMLElement, o: BaseOptions): void {
  const box = el.createDiv({ cls: "bases-view" });
  let spec: BaseSpec;
  try {
    spec = (parseYamlText(source) ?? {}) as BaseSpec;
  } catch (e) {
    box.createDiv({ cls: "dataview-error", text: `Base: ${(e as Error).message}` });
    return;
  }
  const views = spec.views?.length ? spec.views : [{ type: "table", name: "Table" }];
  const stored = Number(sessionStorage.getItem(`base-view:${o.viewKey}`) ?? 0);
  let current = Number.isInteger(stored) && stored < views.length ? stored : 0;
  const tabs = box.createDiv({ cls: "bases-tabs", attr: { role: "tablist" } });
  const body = box.createDiv({ cls: "bases-body" });
  const draw = () => {
    tabs.empty();
    views.forEach((v, i) => {
      const b = tabs.createEl("button", { cls: "bases-tab", text: v.name ?? `View ${i + 1}`, attr: { role: "tab", "aria-selected": String(i === current), type: "button" } });
      b.addEventListener("click", () => {
        current = i;
        sessionStorage.setItem(`base-view:${o.viewKey}`, String(i));
        draw();
      });
    });
    body.empty();
    try {
      drawView(body, views[current], spec, o);
    } catch (e) {
      body.createDiv({ cls: "dataview-error", text: `Base: ${(e as Error).message}` });
    }
  };
  draw();
}

function drawView(el: HTMLElement, view: ViewSpec, spec: BaseSpec, o: BaseOptions): void {
  const rows: { page: Row; scope: Scope }[] = [];
  for (const page of o.index.all()) {
    const scope = scopeFor(page, spec, o.index, o.sourcePath);
    if (passes(spec.filters, scope) && passes(view.filters, scope)) rows.push({ page, scope });
  }
  for (const s of [...(view.sort ?? [])].reverse()) {
    const desc = String(s.direction ?? "ASC").toUpperCase() === "DESC";
    rows.sort((a, b) => {
      const c = compare(columnValue(s.property, a.scope), columnValue(s.property, b.scope));
      return desc ? -c : c;
    });
  }
  const limited = view.limit ? rows.slice(0, view.limit) : rows;
  const order = view.order?.length ? view.order : ["file.name"];
  const rv = { app: o.app, sourcePath: o.sourcePath, index: o.index };
  el.createDiv({ cls: "bases-count", text: `${limited.length} result${limited.length === 1 ? "" : "s"}` });
  if (!limited.length) return;

  let groups: { key: Value; rows: typeof limited }[] = [{ key: null, rows: limited }];
  if (view.groupBy?.property) {
    const map: { key: Value; rows: typeof limited }[] = [];
    for (const r of limited) {
      const key = columnValue(view.groupBy.property, r.scope);
      const g = map.find((x) => compare(x.key, key) === 0);
      if (g) g.rows.push(r);
      else map.push({ key, rows: [r] });
    }
    const desc = String(view.groupBy.direction ?? "ASC").toUpperCase() === "DESC";
    map.sort((a, b) => (desc ? -1 : 1) * compare(a.key, b.key));
    groups = map;
  }

  if (view.type === "cards") {
    for (const g of groups) {
      if (view.groupBy) renderValue(el.createDiv({ cls: "bases-group-head" }), g.key ?? "(none)", rv);
      const grid = el.createDiv({ cls: "bases-cards" });
      for (const r of g.rows) {
        const card = grid.createDiv({ cls: "bases-card" });
        renderValue(card.createDiv({ cls: "bases-card-title" }), columnValue(order[0], r.scope), rv);
        for (const id of order.slice(1)) {
          const v = columnValue(id, r.scope);
          if (v === null || (Array.isArray(v) && !v.length)) continue;
          const line = card.createDiv({ cls: "bases-card-prop" });
          line.createSpan({ cls: "bases-card-key", text: `${label(id, spec)} ` });
          renderValue(line.createSpan(), v, rv);
        }
      }
    }
    return;
  }

  const wrap = el.createDiv({ cls: "table-view-wrap" });
  const table = wrap.createEl("table", { cls: "dataview table-view-table bases-table" });
  const hr = table.createEl("thead").createEl("tr");
  for (const id of order) hr.createEl("th", { text: label(id, spec) });
  const tb = table.createEl("tbody");
  for (const g of groups) {
    if (view.groupBy) {
      const gr = tb.createEl("tr", { cls: "bases-group-row" });
      const td = gr.createEl("td", { attr: { colspan: String(order.length) } });
      td.createSpan({ cls: "bases-group-label", text: `${label(view.groupBy.property, spec)}: ` });
      renderValue(td, g.key ?? "(none)", rv);
      td.createSpan({ cls: "bases-group-count", text: ` · ${g.rows.length}` });
    }
    for (const r of g.rows) {
      const tr = tb.createEl("tr");
      for (const id of order) {
        let v: Value;
        try {
          v = columnValue(id, r.scope);
        } catch (e) {
          v = `⚠ ${(e as Error).message}`;
        }
        renderValue(tr.createEl("td"), v, rv);
      }
    }
  }
}
