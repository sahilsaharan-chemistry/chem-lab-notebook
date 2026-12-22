/** Pure helpers for exports: CSV, BibTeX, SI compilation, note sections. */
import { nmrSentence, parseNmr } from "../blocks/nmr.ts";
import { composition, hillFormula, parseFormula } from "../chem/formula.ts";
import { computeHrms, hrmsSentence } from "../chem/hrms.ts";
import { halfUp } from "../chem/units.ts";

export function csvCell(v: unknown): string {
  if (v === undefined || v === null) return "";
  let s = Array.isArray(v) ? v.join("; ") : typeof v === "object" ? JSON.stringify(v) : String(v);
  s = s.replace(/^\[\[(.*?)(\|.*)?\]\]$/, "$1");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: Record<string, unknown>[], columns: string[]): string {
  return [columns.join(","), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(","))].join("\n") + "\n";
}

export function stripFrontmatter(md: string): string {
  return md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

/** The body of the first `## heading` matching `re`, up to the next heading of the same or higher level. */
export function extractSection(md: string, re: RegExp): string | undefined {
  const lines = stripFrontmatter(md).split(/\r?\n/);
  let start = -1;
  let level = 0;
  let fence = false;
  for (let k = 0; k < lines.length; k++) {
    if (/^\s*(```|~~~)/.test(lines[k])) fence = !fence;
    if (fence) continue;
    const m = /^(#{1,6})\s+(.*)$/.exec(lines[k]);
    if (!m) continue;
    if (start >= 0 && m[1].length <= level) return lines.slice(start + 1, k).join("\n").trim();
    if (start < 0 && re.test(m[2])) {
      start = k;
      level = m[1].length;
    }
  }
  return start >= 0 ? lines.slice(start + 1).join("\n").trim() : undefined;
}

export interface CodeBlock {
  lang: string;
  body: string;
  /** Index range in the text. */
  start: number;
  end: number;
}

export function codeBlocks(md: string): CodeBlock[] {
  const out: CodeBlock[] = [];
  const re = /^(```+|~~~+)\s*([\w-]*)[^\n]*\n([\s\S]*?)^\1\s*$/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) out.push({ lang: m[2].toLowerCase(), body: m[3], start: m.index, end: m.index + m[0].length });
  return out;
}

/** "Anal. Calcd for …" sentence from a formula block body. */
export function eaSentence(body: string): string | undefined {
  const lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let formula: string | undefined, found: string | undefined;
  for (const l of lines) {
    const kv = /^(\w+)\s*:\s*(.*)$/.exec(l);
    if (kv?.[1] === "formula") formula = kv[2];
    else if (kv?.[1] === "found") found = kv[2];
    else if (!kv && !formula) formula = l;
  }
  if (!formula) return undefined;
  try {
    const p = parseFormula(formula);
    const hill = hillFormula(p.counts);
    const ea = composition(p.counts).filter((c) => ["C", "H", "N", "S"].includes(c.element));
    if (!ea.length) return undefined;
    let s = `Anal. Calcd for ${hill}: ${ea.map((c) => `${c.element}, ${halfUp(c.percent, 2)}`).join("; ")}.`;
    if (found && found.trim()) {
      const f: Record<string, number> = {};
      const re = /([A-Z][a-z]?)\s*[,:=]?\s*(\d+(?:\.\d+)?)/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(found))) f[m[1]] = parseFloat(m[2]);
      const rows = ea.filter((c) => f[c.element] !== undefined);
      if (rows.length) s += ` Found: ${rows.map((c) => `${c.element}, ${f[c.element].toFixed(2)}`).join("; ")}.`;
    }
    return s;
  } catch {
    return undefined;
  }
}

function keyValues(body: string): Record<string, string> {
  const kv: Record<string, string> = {};
  for (const l of body.split(/\r?\n/)) {
    const m = /^\s*(\w+)\s*:\s*(.*)$/.exec(l);
    if (m) kv[m[1].toLowerCase()] = m[2].trim();
  }
  return kv;
}

/**
 * Characterization text of one note for an SI: the section's prose with nmr, hrms
 * and formula blocks replaced by their sentences; other code blocks dropped.
 */
export function siText(md: string, defaults: { freq?: number; solvent?: string } = {}): string {
  const section = extractSection(md, /characteri[sz]ation|analytical data|data/i) ?? "";
  let out = "";
  let last = 0;
  for (const b of codeBlocks(section)) {
    out += section.slice(last, b.start);
    last = b.end;
    try {
      if (b.lang === "nmr") {
        const spec = parseNmr(b.body, defaults);
        if (spec.peaks.length) out += nmrSentence(spec) + "\n";
      } else if (b.lang === "hrms") {
        const kv = keyValues(b.body);
        if (kv.formula) out += hrmsSentence(computeHrms(kv.formula, kv.ion, kv.found), kv.method || "ESI") + "\n";
      } else if (b.lang === "formula") {
        const s = eaSentence(b.body);
        if (s) out += s + "\n";
      }
    } catch {
      // leave the block out
    }
  }
  out += section.slice(last);
  return out
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-*]\s+/, "").trimEnd())
    .filter((l) => l.trim() && !/^(δ|found:?)\s*$/i.test(l.trim()) && !/δ\s*$/.test(l.trim()))
    .join("\n\n");
}

function lastName(author: string): string {
  const a = author.trim();
  if (a.includes(",")) return a.split(",")[0].trim();
  const parts = a.split(/\s+/);
  return parts[parts.length - 1] ?? a;
}

function authorList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v !== "string") return [];
  return v.split(/\s*;\s*|\s+and\s+|,\s+(?=[A-Z][a-z]*\.?\s)/).filter(Boolean);
}

export function citeKey(fm: Record<string, unknown>): string {
  const authors = authorList(fm.authors);
  const first = authors.length ? lastName(authors[0]) : "anon";
  const word = String(fm.title ?? "").split(/\s+/).find((w) => w.length > 3 && !/^(the|and|with|from|into|via|for|of)$/i.test(w)) ?? "";
  return (first + (fm.year ?? "") + word).normalize("NFD").replace(/[^A-Za-z0-9]/g, "");
}

export function bibtex(fm: Record<string, unknown>): string {
  const field = (k: string, v: unknown) => (v === undefined || v === null || v === "" ? "" : `  ${k} = {${String(v).replace(/[{}]/g, "")}},\n`);
  const authors = authorList(fm.authors);
  return (
    `@article{${citeKey(fm)},\n` +
    field("author", authors.join(" and ")) +
    field("title", fm.title) +
    field("journal", fm.journal) +
    field("year", fm.year) +
    field("volume", fm.volume) +
    field("number", fm.issue) +
    field("pages", fm.pages) +
    field("doi", fm.doi) +
    "}\n"
  );
}

/** Replaces the old ID in an experiment's heading with the new one and title. */
export function retitleHeading(body: string, oldId: string, newId: string, newTitle: string): string {
  const lines = body.split("\n");
  const k = lines.findIndex((l) => /^#\s/.test(l));
  if (k >= 0 && (oldId === "" || lines[k].includes(oldId))) lines[k] = `# ${newId} · ${newTitle}`;
  return lines.join("\n");
}
