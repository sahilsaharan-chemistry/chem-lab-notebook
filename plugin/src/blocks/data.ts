/**
 * Reading numeric columns out of instrument text exports (CSV, TSV, CH Instruments,
 * BioLogic .mpt, Gamry .DTA, plain whitespace columns). Pure logic.
 */

export function splitFields(line: string, delimiter: string): string[] {
  if (delimiter === " ") return line.trim().split(/\s+/);
  return line.split(delimiter).map((f) => f.trim());
}

export function toNumber(field: string | undefined, decimalComma: boolean): number {
  if (field === undefined) return NaN;
  let f = field.trim().replace(/^"|"$/g, "");
  if (decimalComma) f = f.replace(",", ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(f)) return NaN;
  return parseFloat(f);
}

export function detectDelimiter(lines: string[]): string {
  // judge on lines that look like data (numbers and separators only), else on any line with digits
  const numeric = lines.filter((l) => /\d/.test(l) && /^[\s\d.,;eE+\-"]+$/.test(l));
  const sample = (numeric.length >= 2 ? numeric : lines.filter((l) => /\d/.test(l))).slice(-50);
  const score = (d: string) => {
    const counts = sample.map((l) => l.split(d).length - 1);
    const nonzero = counts.filter((c) => c > 0);
    if (nonzero.length < sample.length * 0.8) return 0;
    // consistent field count wins
    const mode = nonzero.sort((a, b) => a - b)[Math.floor(nonzero.length / 2)];
    return nonzero.filter((c) => c === mode).length;
  };
  let best = " ";
  let bestScore = 0;
  for (const d of ["\t", ";", ","]) {
    const s = score(d);
    if (s > bestScore) {
      best = d;
      bestScore = s;
    }
  }
  return best;
}

export interface Columns {
  x: number[];
  y: number[];
  xHeader?: string;
  yHeader?: string;
  /** Header row nearest the data, when there is one. */
  headers: string[];
  warnings: string[];
}

/**
 * Reads two numeric columns. `xWant`/`yWant` are a 1-based column number or (part of)
 * a header name; by default the first two numeric columns.
 */
export function parseColumns(text: string, xWant?: string, yWant?: string): Columns {
  const warnings: string[] = [];
  const lines = text.split(/\r?\n/);
  const delimiter = detectDelimiter(lines);
  const rows = lines.map((l) => (l.trim() ? splitFields(l.replace(/^\uFEFF/, ""), delimiter) : []));
  // decimal commas: ";" or tab separated files where numbers look like 1,23E-03
  const decimalComma = delimiter !== "," && rows.some((r) => r.some((f) => /^[+-]?\d+,\d+([eE][+-]?\d+)?$/.test(f)));

  const firstData = rows.findIndex((r) => r.filter((f) => Number.isFinite(toNumber(f, decimalComma))).length >= 2);
  if (firstData < 0) return { x: [], y: [], headers: [], warnings: ["no numeric data found"] };

  const headerLines = rows.slice(Math.max(0, firstData - 6), firstData).reverse();
  const resolve = (want: string | undefined, fallback: number): { col: number; header?: string } => {
    if (want === undefined || want === "") return { col: fallback };
    if (/^\d+$/.test(want)) return { col: parseInt(want, 10) - 1 };
    for (const h of headerLines) {
      const idx = h.findIndex((f) => f.replace(/^"|"$/g, "") === want);
      if (idx >= 0) return { col: idx, header: h[idx] };
    }
    for (const h of headerLines) {
      const idx = h.findIndex((f) => f.toLowerCase().includes(want.toLowerCase()));
      if (idx >= 0) return { col: idx, header: h[idx] };
    }
    warnings.push(`column "${want}" not found; using column ${fallback + 1}`);
    return { col: fallback };
  };

  const numericCols = rows[firstData]
    .map((f, idx) => (Number.isFinite(toNumber(f, decimalComma)) ? idx : -1))
    .filter((idx) => idx >= 0);
  const xr = resolve(xWant, numericCols[0]);
  const yr = resolve(yWant, numericCols[1] ?? numericCols[0] + 1);
  const headerFor = (col: number, found?: string) => {
    if (found) return found.replace(/^"|"$/g, "");
    for (const h of headerLines) if (h.length > col && !Number.isFinite(toNumber(h[col], decimalComma)) && h[col]) return h[col].replace(/^"|"$/g, "");
    return undefined;
  };
  const x: number[] = [];
  const y: number[] = [];
  for (let r = firstData; r < rows.length; r++) {
    const row = rows[r];
    const xv = toNumber(row[xr.col], decimalComma);
    const yv = toNumber(row[yr.col], decimalComma);
    if (!Number.isFinite(xv) || !Number.isFinite(yv)) continue;
    x.push(xv);
    y.push(yv);
  }
  if (x.length < 2) warnings.push("fewer than two data points");
  const headers = (headerLines[0] ?? []).map((h) => h.replace(/^"|"$/g, ""));
  return { x, y, xHeader: headerFor(xr.col, xr.header), yHeader: headerFor(yr.col, yr.header), headers, warnings };
}

/** Rows of numbers written straight into a block ("x, y" or "x | y" or "x y"). */
export function inlineColumns(lines: string[]): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];
  for (const l of lines) {
    const parts = l.split(/[|,;\t]|\s+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length < 2) continue;
    const a = toNumber(parts[0].replace(/\u2212/g, "-"), false);
    const b = toNumber(parts[1].replace(/\u2212/g, "-"), false);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      x.push(a);
      y.push(b);
    }
  }
  return { x, y };
}

/** Scale factor to V from a header or unit string; undefined if no unit found. */
export function potentialFactor(text: string | undefined): number | undefined {
  if (!text) return undefined;
  if (/(^|[^a-z])mV\b/.test(text)) return 1e-3;
  if (/(^|[\s/(\[])V\b/.test(text) || /^V$/.test(text.trim())) return 1;
  return undefined;
}

/** Scale factor to A from a header or unit string; undefined if no unit found. */
export function currentFactor(text: string | undefined): number | undefined {
  if (!text) return undefined;
  const t = text.trim();
  if (/(^|[^a-zA-Z])mA\b/.test(t)) return 1e-3;
  if (/(^|[^a-zA-Z])(µ|μ|u)A\b/.test(t)) return 1e-6;
  if (/(^|[^a-zA-Z])nA\b/.test(t)) return 1e-9;
  if (/(^|[\s/(\[])A\b/.test(t) || /^A$/.test(t)) return 1;
  return undefined;
}

/** Scale factor to s from a header or unit string; undefined if no unit found. */
export function timeFactor(text: string | undefined): number | undefined {
  if (!text) return undefined;
  const t = text.trim();
  if (/(^|[^a-zA-Z])ms\b/.test(t)) return 1e-3;
  if (/(^|[^a-zA-Z])(min|minutes?)\b/.test(t)) return 60;
  if (/(^|[^a-zA-Z])(h|hr|hours?)\b/.test(t)) return 3600;
  if (/(^|[^a-zA-Z])(s|sec|seconds?)\b/.test(t)) return 1;
  return undefined;
}

/** Scale factor to C from a header or unit string; undefined if no unit found. */
export function chargeFactor(text: string | undefined): number | undefined {
  if (!text) return undefined;
  const t = text.trim();
  if (/(^|[^a-zA-Z])mC\b/.test(t)) return 1e-3;
  if (/(^|[^a-zA-Z])(µ|μ|u)C\b/.test(t)) return 1e-6;
  if (/(^|[\s/(\[])C\b/.test(t) || /^C$/.test(t)) return 1;
  return undefined;
}
