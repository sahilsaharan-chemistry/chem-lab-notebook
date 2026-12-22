/**
 * The ```nmr``` block: an NMR peak list turned into the SI sentence, with checks.
 *
 *   nucleus: 1H                 (13C, 13C{1H}, 19F, 31P{1H}, 11B ...)
 *   freq: 400 MHz
 *   solvent: CDCl3
 *   formula: C20H23Cl2IrN2      (optional: checks the integrals against the H count)
 *   8.95 | d | 5.6 | 2H | bpy H6
 *   7.95 | td | 7.9, 1.4 | 2H
 *   7.40–7.32 | m | 4H
 *   1.62 | s | 15H | Cp*
 *
 * Or paste a literature sentence: 1H NMR (400 MHz, CDCl3) δ 8.95 (d, J = 5.6 Hz, 2H), ...
 * Pure logic, no Obsidian imports.
 */
import { tryParseFormula } from "../chem/formula.ts";
import { findSolvent, NMR_IMPURITIES, type NmrSolvent } from "../chem/nmr-data.ts";
import { blockLines, cells, keyValue, num } from "./common.ts";

export interface NmrPeak {
  line: number;
  /** Shift, or the high end of a range, ppm. */
  shift: number;
  /** Low end of a range, ppm. */
  shiftLow?: number;
  mult?: string;
  /** Coupling constants, Hz. */
  j: number[];
  /** Label of the couplings when heteronuclear, e.g. "JP–H". */
  jLabel?: string;
  nH?: number;
  assign?: string;
  errors: string[];
}

export interface NmrSpec {
  nucleus: string;
  freq?: number;
  solvent?: string;
  solventData?: NmrSolvent;
  temperature?: string;
  formula?: string;
  formulaH?: number;
  decimals?: number;
  peaks: NmrPeak[];
  messages: string[];
}

const MULT_RE = /^(?:(?:br|broad|app|apparent)\.?\s*)*(s|d|t|q|p|quint|quin|pent|sext|sex|sept|hept|m|[dtq]{2,5}|dquint|tquint)(?:\s*,?\s*(?:br|broad)\.?)?$/i;

/** Number of equivalent partners for each splitting letter. */
const PARTNERS: Record<string, number> = { s: 0, d: 1, t: 2, q: 3, p: 4, quint: 4, quin: 4, pent: 4, sext: 5, sex: 5, sept: 6, hept: 6 };

/** Splitting steps of a multiplicity: "td" → [2, 1]. Undefined for m or broad singlet. */
export function splittings(mult: string | undefined): number[] | undefined {
  if (!mult) return [];
  const m = mult.toLowerCase().replace(/(br|broad|app|apparent)\.?\s*/g, "").replace(/[,\s]/g, "");
  if (m === "m") return undefined;
  if (m in PARTNERS) return PARTNERS[m] ? [PARTNERS[m]] : [];
  const parts: number[] = [];
  let rest = m;
  while (rest) {
    const word = ["quint", "quin", "pent", "sext", "sept", "hept"].find((w) => rest.startsWith(w));
    if (word) {
      parts.push(PARTNERS[word]);
      rest = rest.slice(word.length);
      continue;
    }
    const ch = rest[0];
    if (!(ch in PARTNERS) || ch === "s") return undefined;
    parts.push(PARTNERS[ch]);
    rest = rest.slice(1);
  }
  return parts;
}

/** "¹H", "¹³C{¹H}" from "1H", "13C{1H}". */
export function nucleusLabel(nucleus: string): string {
  const sup: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  return nucleus.replace(/(\d+)([A-Z][a-z]?)/g, (_, d: string, el: string) => [...d].map((c) => sup[c]).join("") + el);
}

function defaultDecimals(nucleus: string): number {
  return /^1H|^2H/.test(nucleus) ? 2 : 1;
}

function parseShift(text: string): { shift: number; low?: number } | undefined {
  const t = text.replace(/[\u2212]/g, "-").replace(/\s*ppm$/i, "").trim();
  const single = num(t);
  if (single !== undefined) return { shift: single };
  const m = /^(-?\d+(?:\.\d+)?)\s*(?:–|—|-|to|\.\.)\s*(-?\d+(?:\.\d+)?)$/.exec(t);
  if (!m) return undefined;
  const a = parseFloat(m[1]);
  const b = parseFloat(m[2]);
  return { shift: Math.max(a, b), low: Math.min(a, b) };
}

/** "J = 8.0, 1.4 Hz", "8.0", "JPC = 12.1 Hz" → couplings. */
function parseJ(text: string): { j: number[]; label?: string } | undefined {
  let t = text.trim();
  let label: string | undefined;
  const lm = /^(\d?J[^=]*?)\s*=\s*(.*)$/.exec(t);
  if (lm) {
    label = lm[1].trim();
    t = lm[2];
  }
  t = t.replace(/\s*Hz$/i, "");
  const parts = t.split(/\s*[,;]\s*|\s+/).filter(Boolean);
  if (parts.length === 0) return undefined;
  const vals = parts.map((p) => num(p));
  if (vals.some((v) => v === undefined)) return undefined;
  return { j: vals as number[], label: label && label !== "J" ? label : undefined };
}

function readRow(n: number, parts: string[]): NmrPeak {
  const peak: NmrPeak = { line: n, shift: NaN, j: [], errors: [] };
  const s = parseShift(parts[0]);
  if (!s) peak.errors.push(`"${parts[0]}" is not a shift in ppm`);
  else {
    peak.shift = s.shift;
    peak.shiftLow = s.low;
  }
  const notes: string[] = [];
  for (const raw of parts.slice(1)) {
    const c = raw.trim();
    if (!c) continue;
    if (!peak.mult && MULT_RE.test(c)) {
      peak.mult = c.replace(/\s+/g, " ");
      continue;
    }
    const h = /^(\d+(?:\.\d+)?)\s*H$/.exec(c);
    if (h && peak.nH === undefined) {
      peak.nH = parseFloat(h[1]);
      continue;
    }
    if (peak.j.length === 0 && (/J/.test(c) || /Hz$/i.test(c) || (peak.mult && /^[\d.,\s]+$/.test(c)))) {
      const j = parseJ(c);
      if (j) {
        peak.j = j.j;
        peak.jLabel = j.label;
        continue;
      }
    }
    notes.push(c);
  }
  if (notes.length) peak.assign = notes.join(", ");
  return peak;
}

/** Splits a literature string "δ 8.95 (d, J = 5.6 Hz, 2H), 7.50 (m, 2H)" into peaks. */
export function parseNmrSentence(text: string, n = 1): { header?: string; peaks: NmrPeak[] } {
  const idx = text.search(/δ|\bdelta\b/i);
  const header = idx > 0 ? text.slice(0, idx).trim() : undefined;
  const body = (idx >= 0 ? text.slice(idx).replace(/^(δ|delta)\s*(\(ppm\))?\s*[:=]?\s*/i, "") : text).replace(/\.\s*$/, "");
  // split on commas outside parentheses
  const items: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of body) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      items.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) items.push(cur);
  const peaks: NmrPeak[] = [];
  for (const item of items) {
    const m = /^\s*([−-]?\d+(?:\.\d+)?(?:\s*[–—-]\s*[−-]?\d+(?:\.\d+)?)?)\s*(?:\((.*)\))?\s*$/.exec(item);
    if (!m) continue;
    const parts = [m[1]];
    if (m[2]) {
      let detail = m[2];
      const jm = /(\d?J[^=,]*=\s*[\d.,\s]+?\s*Hz)/.exec(detail);
      if (jm) {
        parts.push(jm[1]);
        detail = detail.replace(jm[1], "");
      }
      parts.push(...detail.split(",").map((s) => s.trim()).filter(Boolean));
    }
    peaks.push(readRow(n, parts));
  }
  return { header, peaks };
}

function readHeader(spec: NmrSpec, header: string): void {
  const nuc = /(\d+[A-Z][a-z]?(?:\{\d+[A-Z][a-z]?\})?)\s*NMR/.exec(header);
  if (nuc) spec.nucleus = nuc[1];
  const paren = /\(([^)]*)\)/.exec(header);
  if (paren) {
    for (const part of paren[1].split(",").map((s) => s.trim())) {
      const f = /^(\d+(?:\.\d+)?)\s*MHz$/i.exec(part);
      if (f) spec.freq = parseFloat(f[1]);
      else if (/K$|°C$/.test(part)) spec.temperature = part;
      else if (findSolvent(part)) spec.solvent = part;
    }
  }
}

/** ¹H → 1H, CDCl₃ → CDCl3. */
export function asciiDigits(text: string): string {
  return text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, (c) => String("⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c) >= 0 ? "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c) : "₀₁₂₃₄₅₆₇₈₉".indexOf(c)));
}

export function parseNmr(source: string, defaults: { freq?: number; solvent?: string } = {}): NmrSpec {
  const spec: NmrSpec = { nucleus: "1H", peaks: [], messages: [] };
  for (const line of blockLines(source)) {
    const n = line.n;
    const text = asciiDigits(line.text);
    if (/δ/.test(text) || /^\d+[A-Z][a-z]?.*NMR/.test(text)) {
      const s = parseNmrSentence(text, n);
      if (s.header) readHeader(spec, s.header);
      spec.peaks.push(...s.peaks);
      continue;
    }
    const kv = keyValue(text);
    if (kv && !text.includes("|")) {
      const v = kv.value;
      switch (kv.key) {
        case "nucleus":
        case "nuc":
          spec.nucleus = v.replace(/\s+/g, "").replace(/^H1$/i, "1H").replace(/^C13$/i, "13C");
          break;
        case "freq":
        case "frequency":
        case "field":
        case "mhz": {
          const f = num(v.replace(/\s*MHz$/i, ""));
          if (f && f > 0) spec.freq = f;
          else spec.messages.push(`freq: "${v}" should be a frequency such as 400 MHz`);
          break;
        }
        case "solvent":
          spec.solvent = v;
          break;
        case "temp":
        case "temperature":
        case "t":
          spec.temperature = v;
          break;
        case "formula":
          spec.formula = v;
          break;
        case "decimals": {
          const d = num(v);
          if (d !== undefined && d >= 0 && d <= 4) spec.decimals = Math.round(d);
          break;
        }
        default:
          spec.messages.push(`unknown option "${kv.key}"`);
      }
      continue;
    }
    spec.peaks.push(readRow(n, cells(text)));
  }
  spec.freq ??= defaults.freq;
  spec.solvent ??= defaults.solvent;
  spec.solventData = findSolvent(spec.solvent);
  if (spec.formula) {
    const f = tryParseFormula(spec.formula);
    if (f) spec.formulaH = (f.counts.H ?? 0);
    else spec.messages.push(`formula "${spec.formula}" could not be read`);
  }
  spec.peaks.sort((a, b) => b.shift - a.shift);
  return spec;
}

function fmtShift(v: number, d: number): string {
  const s = v.toFixed(d);
  return s.startsWith("-") ? "−" + s.slice(1) : s;
}

/** Text of one peak: 8.95 (d, J = 5.6 Hz, 2H, bpy H6). */
export function peakText(p: NmrPeak, decimals: number, isProton: boolean): string {
  const shift = p.shiftLow !== undefined ? `${fmtShift(p.shift, decimals)}–${fmtShift(p.shiftLow, decimals)}` : fmtShift(p.shift, decimals);
  const inner: string[] = [];
  if (p.mult) inner.push(p.mult);
  if (p.j.length) inner.push(`${p.jLabel ?? "J"} = ${p.j.map((j) => j.toFixed(1)).join(", ")} Hz`);
  if (p.nH !== undefined && isProton) inner.push(`${Number.isInteger(p.nH) ? p.nH : p.nH.toFixed(1)}H`);
  if (p.assign) inner.push(p.assign);
  return inner.length ? `${shift} (${inner.join(", ")})` : shift;
}

/** The SI sentence: ¹H NMR (400 MHz, CDCl3) δ 8.95 (d, J = 5.6 Hz, 2H), … */
export function nmrSentence(spec: NmrSpec): string {
  const d = spec.decimals ?? defaultDecimals(spec.nucleus);
  const isProton = /^1H/.test(spec.nucleus);
  const cond = [spec.freq ? `${spec.freq} MHz` : "", spec.solvent ?? "", spec.temperature ?? ""].filter(Boolean).join(", ");
  const peaks = spec.peaks.filter((p) => Number.isFinite(p.shift)).map((p) => peakText(p, d, isProton));
  return `${nucleusLabel(spec.nucleus)} NMR${cond ? ` (${cond})` : ""} δ ${peaks.join(", ")}.`;
}

export interface NmrChecks {
  totalH?: number;
  /** Peaks that sit on a residual solvent, water or common impurity signal. */
  suspects: { shift: number; what: string }[];
  multiplicityIssues: string[];
}

export function checkNmr(spec: NmrSpec): NmrChecks {
  const checks: NmrChecks = { suspects: [], multiplicityIssues: [] };
  const isProton = /^1H/.test(spec.nucleus);
  if (isProton) {
    let total = 0;
    let any = false;
    for (const p of spec.peaks) if (p.nH !== undefined) { total += p.nH; any = true; }
    if (any) checks.totalH = total;
  }
  for (const p of spec.peaks) {
    const parts = splittings(p.mult);
    if (parts && parts.length > 0 && p.j.length > 0 && p.j.length !== parts.length) {
      checks.multiplicityIssues.push(`${fmtShift(p.shift, 2)} (${p.mult}) has ${p.j.length} J value${p.j.length > 1 ? "s" : ""}; a ${p.mult} needs ${parts.length}`);
    }
    if (parts && parts.length > 0 && p.j.length === 0 && isProton) {
      checks.multiplicityIssues.push(`${fmtShift(p.shift, 2)} (${p.mult}) has no J value`);
    }
  }
  const sol = spec.solventData;
  if (isProton && sol) {
    const near = (a: number, b: number) => Math.abs(a - b) <= 0.02;
    for (const p of spec.peaks) {
      if (p.shiftLow !== undefined) continue;
      for (const r of sol.h) if (near(p.shift, r)) checks.suspects.push({ shift: p.shift, what: `residual ${sol.name}` });
      if (sol.water !== undefined && near(p.shift, sol.water)) checks.suspects.push({ shift: p.shift, what: `water in ${sol.name}` });
      for (const imp of NMR_IMPURITIES) {
        const s = imp.shifts[sol.name];
        if (!s || imp.name === "water") continue;
        const vals = s.match(/\d+\.\d+/g)?.map(Number) ?? [];
        if (vals.some((v) => near(p.shift, v))) checks.suspects.push({ shift: p.shift, what: imp.name });
      }
    }
  }
  return checks;
}

/**
 * A first-order stick-and-Lorentzian picture of the spectrum (for orientation, not
 * a simulation of second-order effects). Returns ppm (x) and intensity (y).
 */
export function schematicSpectrum(spec: NmrSpec, points = 3000): { x: number[]; y: number[] } {
  const freq = spec.freq ?? 400;
  const lines: { ppm: number; h: number; w: number }[] = [];
  const isProton = /^1H/.test(spec.nucleus);
  for (const p of spec.peaks) {
    if (!Number.isFinite(p.shift)) continue;
    const area = isProton ? p.nH ?? 1 : 1;
    const parts = splittings(p.mult);
    if (p.shiftLow !== undefined || parts === undefined) {
      // multiplet or range: a hump across the range
      const hi = p.shift;
      const lo = p.shiftLow ?? p.shift;
      const k = 7;
      const width = Math.max((hi - lo) / k, 6 / freq);
      for (let i = 0; i < k; i++) lines.push({ ppm: lo + ((hi - lo) * (i + 0.5)) / k, h: area / k, w: width * freq * 0.7 });
      continue;
    }
    let sticks = [{ off: 0, h: area }];
    parts.forEach((partners, idx) => {
      const jHz = p.j[idx] ?? p.j[p.j.length - 1] ?? 7;
      const next: typeof sticks = [];
      // binomial coefficients
      const coeff: number[] = [1];
      for (let i = 0; i < partners; i++) {
        for (let j = coeff.length; j > 0; j--) coeff[j] = (coeff[j] ?? 0) + coeff[j - 1];
      }
      const sum = 2 ** partners;
      for (const s of sticks) {
        for (let c = 0; c <= partners; c++) next.push({ off: s.off + (c - partners / 2) * jHz, h: (s.h * coeff[c]) / sum });
      }
      sticks = next;
    });
    const broad = /br/i.test(p.mult ?? "");
    for (const s of sticks) lines.push({ ppm: p.shift + s.off / freq, h: s.h, w: broad ? 8 : 1.2 });
  }
  if (lines.length === 0) return { x: [], y: [] };
  let lo = Math.min(...lines.map((l) => l.ppm));
  let hi = Math.max(...lines.map((l) => l.ppm));
  const pad = Math.max((hi - lo) * 0.08, isProton ? 0.3 : 5);
  lo -= pad;
  hi += pad;
  const x: number[] = [];
  const y: number[] = [];
  const step = (hi - lo) / (points - 1);
  // keep each line at least ~2 grid points wide so narrow lines are not lost
  const minW = (2 * step) * freq;
  for (let i = 0; i < points; i++) {
    const ppm = hi - i * step;
    let v = 0;
    for (const l of lines) {
      const g = Math.max(l.w, minW) / freq / 2; // half width, ppm
      v += (l.h / g) / (1 + ((ppm - l.ppm) / g) ** 2);
    }
    x.push(ppm);
    y.push(v);
  }
  const max = Math.max(...y);
  return { x, y: y.map((v) => v / max) };
}
