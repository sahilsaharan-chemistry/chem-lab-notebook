/**
 * The ```hazards``` block: a hazard summary for the chemicals of an experiment.
 *
 *   THF | H225, H302, H319, H335, H351, EUH019
 *   nBuLi (1.6 M in hexanes) | H225, H250, H260, H304, H314, H336, H361, H373, H411
 *   [[Ferrocene]]                  (codes from the compound note's hazards property)
 *
 * Pure logic: the renderer looks the linked notes up.
 */
import { H_STATEMENTS, normalizeCode, summarizeHazards, type HazardSummary } from "../chem/ghs.ts";
import { blockLines, cells, keyValue } from "./common.ts";

export interface HazardRow {
  line: number;
  name: string;
  /** Link target when the name is [[a note]]. */
  link?: string;
  codes: string[];
  summary: HazardSummary;
}

export interface HazardTable {
  rows: HazardRow[];
  total: HazardSummary;
  /** Statement code → text, for every code in the table. */
  statements: { code: string; text: string }[];
  ppe?: string;
  messages: string[];
}

export function splitCodes(text: string): string[] {
  return text.split(/[,;\s]+(?=(?:EUH|H|P|GHS)\s*\d)|[,;]\s*/i).map((s) => s.trim()).filter(Boolean);
}

export function parseHazardRows(source: string): { rows: Omit<HazardRow, "summary">[]; ppe?: string; messages: string[] } {
  const rows: Omit<HazardRow, "summary">[] = [];
  const messages: string[] = [];
  let ppe: string | undefined;
  for (const { n, text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && !text.includes("|") && !/^\[\[/.test(text)) {
      if (kv.key === "ppe" || kv.key === "precautions") ppe = kv.value;
      else messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text);
    const link = /^\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]$/.exec(parts[0]);
    const name = link ? (/\|([^\]]+)\]\]$/.exec(parts[0])?.[1] ?? link[1]) : parts[0];
    rows.push({ line: n, name, link: link?.[1], codes: parts.slice(1).flatMap(splitCodes) });
  }
  return { rows, ppe, messages };
}

/** Builds the table once linked notes have contributed their codes. */
export function buildHazards(rows: Omit<HazardRow, "summary">[], ppe?: string, messages: string[] = []): HazardTable {
  const out: HazardRow[] = rows.map((r) => ({ ...r, summary: summarizeHazards(r.codes) }));
  const all = out.flatMap((r) => r.codes);
  const total = summarizeHazards(all);
  const statements = total.codes.map((code) => ({ code, text: H_STATEMENTS[code] ?? "(statement not in the built-in list)" }));
  const unknown = new Set(out.flatMap((r) => r.summary.unknown));
  if (unknown.size) messages.push(`not read as hazard codes: ${[...unknown].join(", ")}`);
  for (const r of out) if (r.codes.length === 0) messages.push(`${r.name}: no hazard codes${r.link ? " (add a hazards property to the note)" : ""}`);
  return { rows: out, total, statements, ppe, messages };
}

export function parseHazards(source: string): HazardTable {
  const p = parseHazardRows(source);
  return buildHazards(p.rows, p.ppe, p.messages);
}

/** "H225, H319" etc. from a note property (list or comma text). */
export function codesFromProperty(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap((v) => codesFromProperty(v));
  if (typeof value !== "string") return [];
  return splitCodes(value).filter((c) => normalizeCode(c) || /^GHS0?\d$/i.test(c));
}
