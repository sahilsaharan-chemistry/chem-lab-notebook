/** Parsing of a note's frontmatter, links, tags, headings and tasks (what Obsidian's metadata cache holds). */
import { Document, parseDocument } from "yaml";

export interface Loc {
  line: number;
  col: number;
  offset: number;
}
export interface Position {
  start: Loc;
  end: Loc;
}
export interface LinkCache {
  link: string; // the link path, without #subpath
  subpath: string; // "#Heading" or ""
  original: string;
  displayText?: string;
  position: Position;
}
export interface FrontmatterLinkCache {
  key: string;
  link: string;
  original: string;
  displayText?: string;
}
export interface HeadingCache {
  heading: string;
  level: number;
  position: Position;
}
export interface TagCache {
  tag: string;
  position: Position;
}
export interface TaskCache {
  line: number; // line in the whole file
  status: string; // " " or "x" ...
  text: string;
  indent: number;
}
export interface CachedMetadata {
  frontmatter?: Record<string, unknown>;
  frontmatterError?: string;
  frontmatterPosition?: Position;
  links?: LinkCache[];
  embeds?: LinkCache[];
  tags?: TagCache[];
  headings?: HeadingCache[];
  tasks?: TaskCache[];
  frontmatterLinks?: FrontmatterLinkCache[];
}

const FM_RE = /^---\r?\n([\s\S]*?)\r?\n?---[ \t]*(\r?\n|$)/;

export function splitFrontmatter(text: string): { yaml: string | null; body: string; bodyOffset: number; bodyLine: number } {
  const m = FM_RE.exec(text);
  if (!m) return { yaml: null, body: text, bodyOffset: 0, bodyLine: 0 };
  const head = m[0];
  return { yaml: m[1], body: text.slice(head.length), bodyOffset: head.length, bodyLine: head.split("\n").length - 1 };
}

export function parseYaml(yaml: string): { data?: Record<string, unknown>; error?: string } {
  try {
    const doc = parseDocument(yaml, { uniqueKeys: false });
    if (doc.errors.length) return { error: doc.errors[0].message.split("\n")[0] };
    const data = doc.toJS({ maxAliasCount: 50 }) as unknown;
    if (data === null || data === undefined) return { data: {} };
    if (typeof data !== "object" || Array.isArray(data)) return { error: "Properties must be key: value lines" };
    return { data: data as Record<string, unknown> };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

const WIKI_RE = /(!?)\[\[([^\]\n]+?)\]\]/g;
const MDLINK_RE = /(!?)\[([^\]\n]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const TAG_RE = /(^|[\s(,;])#([\p{L}\p{N}_\-/]*[\p{L}_\-/][\p{L}\p{N}_\-/]*)/gu;

/** "Note#Head|Alias" → parts. Accepts "\|" (inside tables). */
export function splitLinkTarget(inner: string): { link: string; subpath: string; display?: string } {
  const raw = inner.replace(/\\\|/g, "|");
  const bar = raw.indexOf("|");
  const target = bar >= 0 ? raw.slice(0, bar) : raw;
  const display = bar >= 0 ? raw.slice(bar + 1) : undefined;
  const hash = target.indexOf("#");
  return {
    link: (hash >= 0 ? target.slice(0, hash) : target).trim(),
    subpath: hash >= 0 ? target.slice(hash).trim() : "",
    display: display?.trim() || undefined,
  };
}

/** Replaces inline code spans by spaces, keeping offsets. */
function maskInlineCode(line: string): string {
  return line.replace(/(`+)([\s\S]*?)\1/g, (m) => " ".repeat(m.length));
}

export function analyze(text: string): CachedMetadata {
  const out: CachedMetadata = {};
  const sp = splitFrontmatter(text);
  if (sp.yaml !== null) {
    const r = parseYaml(sp.yaml);
    if (r.data) out.frontmatter = r.data;
    if (r.error) out.frontmatterError = r.error;
    out.frontmatterPosition = { start: { line: 0, col: 0, offset: 0 }, end: { line: sp.bodyLine - 1, col: 3, offset: sp.bodyOffset } };
    if (r.data) {
      const fl: FrontmatterLinkCache[] = [];
      const visit = (key: string, v: unknown) => {
        if (typeof v === "string") {
          for (const m of v.matchAll(WIKI_RE)) {
            const p = splitLinkTarget(m[2]);
            fl.push({ key, link: p.link, original: m[0], displayText: p.display });
          }
        } else if (Array.isArray(v)) v.forEach((x) => visit(key, x));
      };
      for (const [k, v] of Object.entries(r.data)) visit(k, v);
      if (fl.length) out.frontmatterLinks = fl;
    }
  }
  const links: LinkCache[] = [];
  const embeds: LinkCache[] = [];
  const tags: TagCache[] = [];
  const headings: HeadingCache[] = [];
  const tasks: TaskCache[] = [];
  const lines = sp.body.split("\n");
  let fence: string | null = null;
  let offset = sp.bodyOffset;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\r$/, "");
    const lineNo = sp.bodyLine + i;
    const lineStart = offset;
    offset += lines[i].length + 1;
    const f = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length && line.trim() === f[1]) fence = null;
      continue;
    }
    if (f) {
      fence = f[1];
      continue;
    }
    const pos = (col: number, len: number): Position => ({
      start: { line: lineNo, col, offset: lineStart + col },
      end: { line: lineNo, col: col + len, offset: lineStart + col + len },
    });
    const h = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (h) headings.push({ heading: h[2], level: h[1].length, position: pos(0, line.length) });
    const t = /^((?:\s*>)*\s*)(?:[-*+]|\d+[.)])\s+\[(.)\]\s?(.*)$/.exec(line);
    if (t) tasks.push({ line: lineNo, status: t[2], text: t[3], indent: t[1].replace(/>/g, "").replace(/\t/g, "    ").length });
    const masked = maskInlineCode(line);
    for (const m of masked.matchAll(WIKI_RE)) {
      const p = splitLinkTarget(line.slice(m.index! + m[1].length + 2, m.index! + m[0].length - 2));
      const entry: LinkCache = { link: p.link, subpath: p.subpath, original: line.slice(m.index!, m.index! + m[0].length), displayText: p.display, position: pos(m.index!, m[0].length) };
      (m[1] ? embeds : links).push(entry);
    }
    for (const m of masked.matchAll(MDLINK_RE)) {
      const href = line.slice(m.index! + m[0].indexOf("(") + 1, m.index! + m[0].length - 1).split(/\s+"/)[0];
      if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("#")) continue;
      let target = href;
      try {
        target = decodeURIComponent(href);
      } catch {
        /* keep */
      }
      const hash = target.indexOf("#");
      const entry: LinkCache = {
        link: (hash >= 0 ? target.slice(0, hash) : target).replace(/^\.\//, ""),
        subpath: hash >= 0 ? target.slice(hash) : "",
        original: m[0],
        displayText: m[2],
        position: pos(m.index!, m[0].length),
      };
      (m[1] ? embeds : links).push(entry);
    }
    const scan = h ? masked.replace(/^#{1,6}\s/, (x) => " ".repeat(x.length)) : masked;
    for (const m of scan.matchAll(TAG_RE)) {
      const col = m.index! + m[1].length;
      tags.push({ tag: `#${m[2]}`, position: pos(col, m[2].length + 1) });
    }
  }
  if (links.length) out.links = links;
  if (embeds.length) out.embeds = embeds;
  if (tags.length) out.tags = tags;
  if (headings.length) out.headings = headings;
  if (tasks.length) out.tasks = tasks;
  return out;
}

/** Tags from the frontmatter (tags/tag) and the body, with "#". */
export function allTags(cache: CachedMetadata | null | undefined): string[] {
  if (!cache) return [];
  const out = new Set<string>();
  const fm = cache.frontmatter;
  for (const key of ["tags", "tag"]) {
    const v = fm?.[key];
    const list = Array.isArray(v) ? v : typeof v === "string" ? v.split(/[,\s]+/) : [];
    for (const x of list) if (typeof x === "string" && x.trim()) out.add("#" + x.trim().replace(/^#/, ""));
  }
  for (const t of cache.tags ?? []) out.add(t.tag);
  return [...out];
}

/** Applies `fn` to the frontmatter object and writes back only what changed, keeping comments and order. */
export function updateFrontmatter(text: string, fn: (fm: Record<string, unknown>) => void): string {
  const sp = splitFrontmatter(text);
  const parsed = sp.yaml !== null && sp.yaml.trim() ? parseDocument(sp.yaml) : null;
  if (parsed?.errors.length) throw new Error(`The properties of this note are not valid YAML: ${parsed.errors[0].message.split("\n")[0]}`);
  const doc = parsed && parsed.contents !== null ? parsed : new Document({});
  const before = (doc.toJS() ?? {}) as Record<string, unknown>;
  const obj = JSON.parse(JSON.stringify(before)) as Record<string, unknown>;
  fn(obj);
  let changed = false;
  for (const k of Object.keys(before)) {
    if (!(k in obj) || obj[k] === undefined) {
      doc.delete(k);
      changed = true;
    }
  }
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (JSON.stringify(v) !== JSON.stringify(before[k])) {
      doc.set(k, v);
      changed = true;
    }
  }
  if (!changed) return text;
  const yaml = Object.keys(obj).length ? doc.toString({ lineWidth: 0 }) : "";
  return `---\n${yaml}---\n${sp.yaml !== null ? sp.body : text}`;
}

/** Toggles the checkbox of the task on `line` (0-based, whole file). */
export function toggleTask(text: string, line: number): string {
  const lines = text.split("\n");
  const l = lines[line];
  if (l === undefined) return text;
  lines[line] = l.replace(/^((?:\s*>)*\s*(?:[-*+]|\d+[.)])\s+\[)(.)(\])/, (_m, a: string, s: string, b: string) => a + (s === " " ? "x" : " ") + b);
  return lines.join("\n");
}

/** The text of a heading's section (the heading line to the next heading of the same or higher level). */
export function sectionText(body: string, heading: string): string | null {
  const lines = body.split("\n");
  const want = heading.replace(/^#/, "").trim().toLowerCase();
  let start = -1;
  let level = 0;
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) fence = !fence;
    if (fence) continue;
    const h = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(lines[i]);
    if (!h) continue;
    if (start >= 0 && h[1].length <= level) return lines.slice(start, i).join("\n");
    if (start < 0 && h[2].trim().toLowerCase() === want) {
      start = i;
      level = h[1].length;
    }
  }
  return start >= 0 ? lines.slice(start).join("\n") : null;
}
