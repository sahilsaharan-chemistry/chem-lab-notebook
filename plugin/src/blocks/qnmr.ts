/**
 * The ```qnmr``` block: NMR yield against an internal standard.
 *
 *   standard: 1,3,5-trimethoxybenzene | 16.8 mg | C9H12O3 | 3H | 1.00
 *   scale: 0.50 mmol             (amount of product at 100% yield)
 *   aliquot: 0.50 mL of 5.0 mL   (only if the standard went into an aliquot)
 *   1-phenylethanol | 1H | 0.84 | C8H10O
 *
 * n(product) = n(std) · (I / N) / (I_std / N_std). Pure logic.
 */
import { hillFormula, molarMass, tryParseFormula } from "../chem/formula.ts";
import { parseQuantity } from "../chem/units.ts";
import { blockLines, cells, keyValue, num } from "./common.ts";

export interface QnmrSpecies {
  line: number;
  name: string;
  nH?: number;
  integral?: number;
  mw?: number;
  formula?: string;
  /** Moles of this species in the whole sample. */
  mol?: number;
  mass?: number;
  yieldPct?: number;
  errors: string[];
}

export interface QnmrResult {
  standard?: QnmrSpecies & { givenMol?: number };
  products: QnmrSpecies[];
  scaleMol?: number;
  aliquotFactor: number;
  messages: string[];
}

function readSpecies(line: number, parts: string[], isStandard: boolean): QnmrSpecies & { givenMol?: number; givenMass?: number } {
  const s: QnmrSpecies & { givenMol?: number; givenMass?: number } = { line, name: parts[0], errors: [] };
  const numbers: number[] = [];
  for (const raw of parts.slice(1)) {
    const c = raw.trim();
    if (!c) continue;
    const h = /^(\d+(?:\.\d+)?)\s*H$/.exec(c);
    if (h) { s.nH = parseFloat(h[1]); continue; }
    const q = parseQuantity(c, ["mass", "amount", "molarMass"]);
    if (q) {
      if (q.kind === "mass") s.givenMass = q.value;
      else if (q.kind === "amount") s.givenMol = q.value;
      else s.mw = q.value;
      continue;
    }
    const v = num(c.replace(/^(I|integral)\s*[=:]\s*/i, ""));
    if (v !== undefined) { numbers.push(v); continue; }
    const f = /^[A-Z([]/.test(c) ? tryParseFormula(c) : undefined;
    if (f) {
      s.formula = hillFormula(f.counts);
      s.mw ??= molarMass(f.counts);
      continue;
    }
    s.errors.push(`could not read "${c}"`);
  }
  if (numbers.length) s.integral = numbers[0];
  if (s.mw === undefined) {
    const f = tryParseFormula(s.name);
    if (f && !/\s/.test(s.name)) { s.formula = hillFormula(f.counts); s.mw = molarMass(f.counts); }
  }
  if (s.nH === undefined) s.errors.push("add the number of protons in the integrated signal, e.g. 3H");
  if (s.integral === undefined) s.errors.push("add the integral, e.g. 1.00");
  if (isStandard && s.givenMol === undefined) {
    if (s.givenMass !== undefined && s.mw !== undefined) s.givenMol = s.givenMass / s.mw;
    else if (s.givenMass !== undefined) s.errors.push("the standard needs a formula or g/mol to turn its mass into mmol");
    else s.errors.push("add the amount of standard, e.g. 16.8 mg or 0.100 mmol");
  }
  return s;
}

export function parseQnmr(source: string): QnmrResult {
  const res: QnmrResult = { products: [], aliquotFactor: 1, messages: [] };
  for (const { n, text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && ["standard", "std", "internal_standard", "is"].includes(kv.key)) {
      res.standard = readSpecies(n, cells(kv.value), true);
      continue;
    }
    if (kv && ["scale", "theoretical", "expected", "substrate"].includes(kv.key) && !kv.value.includes("|")) {
      const q = parseQuantity(kv.value, ["amount"]);
      if (q) res.scaleMol = q.value;
      else res.messages.push(`scale "${kv.value}" should be an amount such as 0.50 mmol`);
      continue;
    }
    if (kv && kv.key === "aliquot") {
      const m = /^(.+?)\s+(?:of|from|\/)\s+(.+)$/.exec(kv.value);
      const a = m && parseQuantity(m[1], ["volume", "mass"]);
      const b = m && parseQuantity(m[2], ["volume", "mass"]);
      if (a && b && a.kind === b.kind && a.value > 0) res.aliquotFactor = b.value / a.value;
      else res.messages.push(`aliquot "${kv.value}" should read like 0.50 mL of 5.0 mL`);
      continue;
    }
    const parts = cells(text);
    res.products.push(readSpecies(n, parts, false));
  }
  const std = res.standard;
  if (!std) {
    res.messages.push("Add `standard: name | amount | formula | nH | integral`.");
    return res;
  }
  if (std.givenMol === undefined || !std.nH || !std.integral) return res;
  const perH = std.givenMol / (std.integral / std.nH);
  for (const p of res.products) {
    if (p.nH === undefined || p.integral === undefined || p.nH === 0) continue;
    p.mol = (p.integral / p.nH) * perH * res.aliquotFactor;
    if (p.mw !== undefined) p.mass = p.mol * p.mw;
    if (res.scaleMol) p.yieldPct = (100 * p.mol) / res.scaleMol;
  }
  return res;
}
