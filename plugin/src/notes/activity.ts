/**
 * The activity record behind the weekly update: what changed, when, and in which section of which page.
 * Pure logic: diffing notes, and turning a week of events plus the notes as they are now into an update.
 */

export interface ActivityEvent {
  /** ISO time. */
  t: string;
  kind: "create" | "edit" | "rename" | "delete";
  path: string;
  /** rename: the old path. */
  from?: string;
  /** edit: headings whose text changed or that were added. */
  sections?: string[];
  /** edit: properties that changed, [before, after]. */
  props?: Record<string, [unknown, unknown]>;
}

/** Note as it is now, for the report. */
export interface NoteInfo {
  path: string;
  type?: string;
  id?: string;
  title?: string;
  notebook?: number;
  page?: number;
  status?: string;
  project?: string;
  date?: string;
  completed?: string;
  yield?: unknown;
  ctime?: number;
  mtime?: number;
}

const IGNORED_PROPS = new Set(["aliases", "cssclasses", "cssclass", "position"]);

/** Body text per heading ("" is the text before the first heading). Frontmatter is left out. */
export function sectionsOf(text: string): Map<string, string> {
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "");
  const out = new Map<string, string>();
  let current = "";
  let buf: string[] = [];
  let fence = "";
  const flush = () => {
    const key = out.has(current) ? `${current} (${[...out.keys()].filter((k) => k === current || k.startsWith(current + " (")).length + 1})` : current;
    out.set(key, buf.join("\n").trim());
  };
  for (const line of body.split(/\r?\n/)) {
    const f = /^\s*(```+|~~~+)/.exec(line);
    if (f) fence = fence ? (line.trim().startsWith(fence) ? "" : fence) : f[1];
    const h = !fence && /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (h) {
      flush();
      current = h[2].replace(/[`*_=]/g, "").trim();
      buf = [];
    } else buf.push(line);
  }
  flush();
  if (out.get("") === "") out.delete("");
  return out;
}

/** Headings whose text changed or that are new. Text before the first heading is reported as "top". */
export function changedSections(before: string, after: string): string[] {
  const a = sectionsOf(before);
  const b = sectionsOf(after);
  const out: string[] = [];
  for (const [k, v] of b) if (a.get(k) !== v) out.push(k || "top");
  return out;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Properties that differ, as [before, after]. */
export function changedProps(before: Record<string, unknown> | undefined, after: Record<string, unknown> | undefined): Record<string, [unknown, unknown]> {
  const out: Record<string, [unknown, unknown]> = {};
  const keys = new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})]);
  for (const k of keys) {
    if (IGNORED_PROPS.has(k)) continue;
    const x = before?.[k];
    const y = after?.[k];
    if (!same(x, y)) out[k] = [x ?? null, y ?? null];
  }
  return out;
}

/** Adds an edit to a pending one (several saves become one entry). The first value of a property is kept. */
export function mergeEdit(into: ActivityEvent, add: ActivityEvent): ActivityEvent {
  const sections = [...new Set([...(into.sections ?? []), ...(add.sections ?? [])])];
  const props: Record<string, [unknown, unknown]> = { ...(into.props ?? {}) };
  for (const [k, [x, y]] of Object.entries(add.props ?? {})) props[k] = k in props ? [props[k][0], y] : [x, y];
  for (const k of Object.keys(props)) if (same(props[k][0], props[k][1])) delete props[k];
  return { ...into, sections: sections.length ? sections : undefined, props: Object.keys(props).length ? props : undefined };
}

/** One JSON object per line; broken lines are skipped. */
export function parseLog(text: string): ActivityEvent[] {
  const out: ActivityEvent[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const e = JSON.parse(line) as ActivityEvent;
      if (e && typeof e.t === "string" && typeof e.path === "string") out.push(e);
    } catch {
      /* skip */
    }
  }
  return out;
}

/** Log files covering [from, to): activity/YYYY-MM.jsonl. */
export function logMonths(from: Date, to: Date): string[] {
  const out: string[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), 1);
  while (d < to) {
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}

// ---------------------------------------------------------------- the week

export interface PageActivity {
  note: NoteInfo;
  created: boolean;
  /** Days (YYYY-MM-DD) with edits. */
  days: string[];
  sections: string[];
  /** Property changes over the week: first before value, last after value. */
  props: Record<string, [unknown, unknown]>;
  finished: boolean;
}

export interface WeekReport {
  from: Date;
  to: Date;
  experiments: PageActivity[];
  otherNotes: PageActivity[];
  newCompounds: NoteInfo[];
  newPapers: NoteInfo[];
  papersRead: NoteInfo[];
  newNotebooks: NoteInfo[];
  dataFiles: string[];
  deleted: string[];
  /** Days with any activity. */
  activeDays: string[];
}

const dayOf = (t: string | number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/**
 * Builds the week from the log and from the notes themselves (so pages made or changed
 * without the log, e.g. before it existed, still count by their date and modified time).
 */
export function buildWeek(events: ActivityEvent[], notes: NoteInfo[], from: Date, to: Date, isData: (path: string) => boolean): WeekReport {
  const inWeek = (t: string | number | undefined) => {
    if (t === undefined || t === "") return false;
    const ms = typeof t === "number" ? t : Date.parse(t.length === 10 ? `${t}T12:00:00` : t);
    return ms >= from.getTime() && ms < to.getTime();
  };
  const byPath = new Map(notes.map((n) => [n.path, n]));
  // follow renames forward so old paths count for the note's current path
  const renamed = new Map<string, string>();
  for (const e of events) if (e.kind === "rename" && e.from) renamed.set(e.from, e.path);
  const current = (p: string) => {
    for (let i = 0; i < 20 && renamed.has(p); i++) p = renamed.get(p)!;
    return p;
  };
  const acts = new Map<string, PageActivity>();
  const act = (path: string): PageActivity | undefined => {
    const note = byPath.get(path);
    if (!note) return undefined;
    let a = acts.get(path);
    if (!a) acts.set(path, (a = { note, created: false, days: [], sections: [], props: {}, finished: false }));
    return a;
  };
  const dataFiles = new Set<string>();
  const deleted = new Set<string>();
  const days = new Set<string>();
  for (const e of events.filter((x) => inWeek(x.t)).sort((x, y) => x.t.localeCompare(y.t))) {
    days.add(dayOf(e.t));
    const path = current(e.path);
    if (e.kind === "delete") {
      if (!byPath.has(path)) deleted.add(e.path);
      continue;
    }
    if (isData(path) && e.kind === "create") {
      if (!path.endsWith(".md")) dataFiles.add(path);
      continue;
    }
    const a = act(path);
    if (!a) continue;
    if (e.kind === "create") a.created = true;
    if (!a.days.includes(dayOf(e.t))) a.days.push(dayOf(e.t));
    for (const s of e.sections ?? []) if (!a.sections.includes(s)) a.sections.push(s);
    for (const [k, [x, y]] of Object.entries(e.props ?? {})) a.props[k] = k in a.props ? [a.props[k][0], y] : [x, y];
  }
  // notes changed without the log
  for (const n of notes) {
    if (n.type === "template" || n.type === "checkin" || n.type === "report") continue;
    // creation times are not reliable everywhere (synced folders), so a page counts as new by its date
    const madeThisWeek = n.type === "experiment" && inWeek(n.date);
    if (madeThisWeek || inWeek(n.mtime) || inWeek(n.completed)) {
      const a = act(n.path)!;
      if (madeThisWeek) a.created = true;
      if (inWeek(n.mtime) && !a.days.includes(dayOf(n.mtime!))) a.days.push(dayOf(n.mtime!));
    }
  }
  for (const a of acts.values()) {
    for (const [k, [x, y]] of Object.entries(a.props)) if (same(x, y)) delete a.props[k];
    a.days.sort();
    for (const d of a.days) days.add(d);
    const status = a.props.status;
    a.finished = (status !== undefined && String(status[1]).toLowerCase() === "done") || inWeek(a.note.completed);
  }
  const all = [...acts.values()];
  const pageOrder = (x: PageActivity, y: PageActivity) => (x.note.notebook ?? 0) - (y.note.notebook ?? 0) || (x.note.page ?? 0) - (y.note.page ?? 0) || (x.note.id ?? x.note.path).localeCompare(y.note.id ?? y.note.path);
  const ofType = (t: string) => all.filter((a) => a.note.type === t);
  return {
    from,
    to,
    experiments: ofType("experiment").sort(pageOrder),
    otherNotes: all.filter((a) => !["experiment", "compound", "paper", "notebook", "checkin", "report"].includes(a.note.type ?? "") && a.note.path.endsWith(".md")).sort((x, y) => x.note.path.localeCompare(y.note.path)),
    newCompounds: ofType("compound").filter((a) => a.created).map((a) => a.note),
    newPapers: ofType("paper").filter((a) => a.created).map((a) => a.note),
    papersRead: ofType("paper").filter((a) => a.props.read && a.props.read[1] === true).map((a) => a.note),
    newNotebooks: ofType("notebook").filter((a) => a.created).map((a) => a.note),
    dataFiles: [...dataFiles].sort(),
    deleted: [...deleted].sort(),
    activeDays: [...days].sort(),
  };
}
