/**
 * The ```turnover``` block: turnover number and frequency of a catalyst.
 *
 *   catalyst: 2.0 µmol            (or 1.1 mg | C20H23Cl2IrN2, or 1 mol% | of 0.20 mmol)
 *   time: 2 h
 *   1-phenylethanol | 150 µmol
 *   H2 | 12 µmol
 *
 * TON = n(product) / n(catalyst); TOF = TON / time. Pure logic.
 */
import { molarMass, tryParseFormula } from "../chem/formula.ts";
import { parseQuantity } from "../chem/units.ts";
import { blockLines, cells, keyValue } from "./common.ts";

export interface TurnoverRow {
  line: number;
  name: string;
  mol?: number;
  ton?: number;
  /** per hour */
  tof?: number;
  error?: string;
}

export interface TurnoverResult {
  catalystMol?: number;
  /** s */
  time?: number;
  rows: TurnoverRow[];
  messages: string[];
}

/** mol of catalyst from "2.0 µmol", "1.1 mg | formula", "1 mol% | 0.20 mmol". */
export function readCatalyst(value: string, messages: string[]): number | undefined {
  const parts = cells(value);
  let mol: number | undefined, mass: number | undefined, mw: number | undefined, frac: number | undefined, of: number | undefined;
  for (const p of parts) {
    const q = parseQuantity(p.replace(/^of\s+/i, ""), ["amount", "mass", "molarMass", "equiv"]);
    if (q) {
      if (q.kind === "amount") { if (/^of\s/i.test(p) || frac !== undefined) of = q.value; else mol = q.value; }
      else if (q.kind === "mass") mass = q.value;
      else if (q.kind === "molarMass") mw = q.value;
      else frac = q.value;
      continue;
    }
    const f = tryParseFormula(p);
    if (f) mw = molarMass(f.counts);
  }
  if (frac !== undefined && (of ?? mol) !== undefined) return frac * (of ?? mol)!;
  if (mol !== undefined) return mol;
  if (mass !== undefined && mw !== undefined) return mass / mw;
  messages.push(`catalyst "${value}" should be an amount (2.0 µmol), a mass and formula, or mol% | of 0.20 mmol`);
  return undefined;
}

export function parseTurnover(source: string): TurnoverResult {
  const res: TurnoverResult = { rows: [], messages: [] };
  for (const { n, text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && ["catalyst", "cat", "precatalyst"].includes(kv.key)) {
      res.catalystMol = readCatalyst(kv.value, res.messages);
      continue;
    }
    if (kv && ["time", "t", "duration"].includes(kv.key)) {
      const q = parseQuantity(kv.value, ["time"]);
      if (q) res.time = q.value;
      else res.messages.push(`time "${kv.value}" should be in s, min or h`);
      continue;
    }
    const parts = cells(text);
    const row: TurnoverRow = { line: n, name: parts[0] };
    for (const p of parts.slice(1)) {
      const q = parseQuantity(p, ["amount"]);
      if (q) row.mol = q.value;
    }
    if (row.mol === undefined) row.error = "add the amount formed, e.g. 150 µmol";
    res.rows.push(row);
  }
  if (res.catalystMol === undefined && !res.messages.length) res.messages.push("Add `catalyst: 2.0 µmol`.");
  for (const r of res.rows) {
    if (r.mol === undefined || !res.catalystMol) continue;
    r.ton = r.mol / res.catalystMol;
    if (res.time) r.tof = r.ton / (res.time / 3600);
  }
  return res;
}
