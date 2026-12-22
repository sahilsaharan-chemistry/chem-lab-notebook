/**
 * The ```screen``` block: an optimization table (entries × conditions → outcome),
 * with the best entry marked, changes from the reference entry highlighted, and a
 * bar for each outcome.
 *
 *   entry | catalyst | solvent | T (°C) | yield (%)
 *   1 | Pd(OAc)2 | THF | 60 | 45
 *   2 | Pd(OAc)2 | dioxane | 80 | 72
 *   3 | none | dioxane | 80 | 0
 *   outcome: yield        (default: the last column with numbers)
 *   best: high            (or low, e.g. for a byproduct)
 *   reference: 1          (entry the others are compared with)
 *
 * Pure logic.
 */
import { blockLines, cells, isSeparatorRow, keyValue, num } from "./common.ts";

export interface ScreenTable {
  headers: string[];
  rows: string[][];
  outcomeCol: number;
  values: (number | undefined)[];
  best?: number;
  higherIsBetter: boolean;
  referenceRow: number;
  /** changed[r][c]: cell differs from the reference row. */
  changed: boolean[][];
  messages: string[];
}

export function parseScreen(source: string): ScreenTable {
  const t: ScreenTable = { headers: [], rows: [], outcomeCol: -1, values: [], higherIsBetter: true, referenceRow: 0, changed: [], messages: [] };
  let outcome: string | undefined;
  let reference: string | undefined;
  for (const { text } of blockLines(source)) {
    if (isSeparatorRow(text)) continue;
    const kv = keyValue(text);
    if (kv && !text.includes("|")) {
      if (kv.key === "outcome" || kv.key === "result" || kv.key === "metric") outcome = kv.value;
      else if (kv.key === "best") t.higherIsBetter = !/^(low|min|lowest|smaller)/i.test(kv.value);
      else if (kv.key === "reference" || kv.key === "ref" || kv.key === "standard") reference = kv.value;
      else t.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text);
    if (t.headers.length === 0) t.headers = parts;
    else t.rows.push(parts);
  }
  if (t.rows.length === 0) {
    t.messages.push("Add a header row (entry | condition | … | yield (%)) and one row per entry.");
    return t;
  }
  const width = Math.max(t.headers.length, ...t.rows.map((r) => r.length));
  while (t.headers.length < width) t.headers.push("");
  for (const r of t.rows) while (r.length < width) r.push("");
  const numeric = (c: number) => t.rows.filter((r) => num(r[c].replace(/%$/, "")) !== undefined).length >= Math.max(1, t.rows.length / 2);
  if (outcome) {
    const idx = /^\d+$/.test(outcome) ? parseInt(outcome, 10) - 1 : t.headers.findIndex((h) => h.toLowerCase().includes(outcome!.toLowerCase()));
    if (idx >= 0 && idx < width) t.outcomeCol = idx;
    else t.messages.push(`outcome column "${outcome}" not found`);
  }
  if (t.outcomeCol < 0) {
    for (let c = width - 1; c > 0; c--) if (numeric(c)) { t.outcomeCol = c; break; }
  }
  t.values = t.rows.map((r) => (t.outcomeCol >= 0 ? num(r[t.outcomeCol].replace(/%$/, "").replace(/^[<>~≈]/, "")) : undefined));
  let best: number | undefined;
  t.values.forEach((v, i) => {
    if (v === undefined) return;
    if (best === undefined || (t.higherIsBetter ? v > t.values[best]! : v < t.values[best]!)) best = i;
  });
  t.best = best;
  if (reference) {
    const idx = t.rows.findIndex((r) => r[0] === reference);
    if (idx >= 0) t.referenceRow = idx;
    else t.messages.push(`reference entry "${reference}" not found`);
  }
  const ref = t.rows[t.referenceRow];
  t.changed = t.rows.map((r, i) => r.map((cell, c) => i !== t.referenceRow && c !== 0 && c !== t.outcomeCol && cell !== ref[c]));
  return t;
}

/** Markdown table for a report. */
export function screenMarkdown(t: ScreenTable): string {
  const esc = (s: string) => s.replace(/\|/g, "\\|");
  const head = `| ${t.headers.map(esc).join(" | ")} |`;
  const sep = `|${t.headers.map((_, c) => (c === t.outcomeCol ? "---:" : "---")).join("|")}|`;
  const body = t.rows.map((r, i) => `| ${r.map((c, k) => (i === t.best && k === t.outcomeCol ? `**${esc(c)}**` : esc(c))).join(" | ")} |`);
  return [head, sep, ...body].join("\n");
}
