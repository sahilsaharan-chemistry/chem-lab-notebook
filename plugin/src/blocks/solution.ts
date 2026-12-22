/**
 * The ```solution``` block: one line per solution to make. Each line is worked out
 * from the quantities in it:
 *
 *   10 mL | 0.10 M | TBAPF6            → mass to weigh
 *   1.0 M → 10 mM | 10 mL              → volume of stock to dilute
 *   12.3 mg | 5 mL | C10H8N2           → concentration
 *   1.2 mmol | 2.5 M                   → volume of solution to take
 *   0.25 mmol | C10H8N2                → mass;  25.0 mg | C10H8N2 → mmol
 *   150 µL | 0.726 g/mL | Et3N         → mmol of a neat liquid
 *
 * The name, formula or g/mol can be in any cell. Pure logic.
 */
import { hillFormula, molarMass, tryParseFormula } from "../chem/formula.ts";
import { findLiquid } from "../chem/liquids.ts";
import { formatAmount, formatMass, formatMolarMass, formatVolume, parseQuantity, sig } from "../chem/units.ts";
import { blockLines } from "./common.ts";

export interface SolutionRow {
  line: number;
  input: string;
  name?: string;
  mw?: number;
  /** The answer, e.g. "Weigh 387 mg". */
  answer?: string;
  /** How it was worked out. */
  working?: string;
  error?: string;
}

function concText(m: number): string {
  if (m >= 0.1) return `${sig(m)} M`;
  if (m >= 1e-4) return `${sig(m * 1e3)} mM`;
  return `${sig(m * 1e6)} µM`;
}

export function parseSolutions(source: string): SolutionRow[] {
  const rows: SolutionRow[] = [];
  for (const { n, text } of blockLines(source)) {
    const row: SolutionRow = { line: n, input: text };
    const parts = text.split(/\s*(?:\||→|->|\bto\b|\bof\b|\bin\b)\s*/).map((s) => s.trim()).filter(Boolean);
    const molarities: number[] = [];
    let volume: number | undefined;
    let mass: number | undefined;
    let mol: number | undefined;
    let density: number | undefined;
    let mw: number | undefined;
    const names: string[] = [];
    for (const p of parts.map((s) => s.replace(/^(make|prepare|dilute|dissolve|take|need)\s+/i, ""))) {
      const q = parseQuantity(p, ["molarity", "volume", "mass", "amount", "density", "molarMass"]);
      if (q) {
        if (q.kind === "molarity") molarities.push(q.value);
        else if (q.kind === "volume") volume = q.value;
        else if (q.kind === "mass") mass = q.value;
        else if (q.kind === "amount") mol = q.value;
        else if (q.kind === "density") density = q.value;
        else mw = q.value;
        if (q.rest) names.push(q.rest);
        continue;
      }
      names.push(p);
    }
    for (const nm of names) {
      if (mw !== undefined) break;
      const liquid = findLiquid(nm);
      const f = tryParseFormula(liquid?.formula ?? nm);
      if (f && !/\s/.test(liquid?.formula ?? nm)) {
        mw = molarMass(f.counts);
        row.name = nm;
        if (liquid && density === undefined && mass === undefined && mol === undefined && molarities.length === 0) density = liquid.density;
      }
    }
    row.name ??= names[0];
    row.mw = mw;
    const mwNote = mw !== undefined ? ` (${formatMolarMass(mw)} g/mol${row.name && tryParseFormula(row.name) ? `, ${hillFormula(tryParseFormula(row.name)!.counts)}` : ""})` : "";
    try {
      if (molarities.length >= 2 && volume !== undefined) {
        const [c1, c2] = molarities;
        if (c2 > c1) throw new Error("the target concentration is higher than the stock");
        const v1 = (c2 * volume) / c1;
        row.answer = `Take ${formatVolume(v1)} of the ${concText(c1)} stock and make up to ${formatVolume(volume)}`;
        row.working = `V₁ = C₂V₂/C₁ = ${concText(c2)} × ${formatVolume(volume)} / ${concText(c1)}; dilution ×${sig(c1 / c2)}`;
      } else if (molarities.length === 1 && volume !== undefined && mass === undefined && mol === undefined) {
        const c = molarities[0];
        const molNeeded = c * volume;
        if (mw === undefined) {
          row.answer = `${formatAmount(molNeeded)} in ${formatVolume(volume)}`;
          row.working = "add a formula or g/mol for the mass to weigh";
        } else {
          row.answer = `Weigh ${formatMass(molNeeded * mw)}${row.name ? ` of ${row.name}` : ""} and make up to ${formatVolume(volume)}`;
          row.working = `${concText(c)} × ${formatVolume(volume)} = ${formatAmount(molNeeded)}${mwNote}`;
        }
      } else if (molarities.length === 1 && mol !== undefined) {
        const v = mol / molarities[0];
        row.answer = `Take ${formatVolume(v)} of the ${concText(molarities[0])} solution`;
        row.working = `V = n/C = ${formatAmount(mol)} / ${concText(molarities[0])}`;
      } else if (volume !== undefined && (mass !== undefined || mol !== undefined) && molarities.length === 0 && density === undefined) {
        const amount = mol ?? (mw !== undefined ? mass! / mw : undefined);
        if (amount === undefined) throw new Error("add a formula or g/mol to get the concentration");
        row.answer = `${concText(amount / volume)}${row.name ? ` ${row.name}` : ""}`;
        row.working = `${mol !== undefined ? formatAmount(mol) : `${formatMass(mass!)} = ${formatAmount(amount)}${mwNote}`} in ${formatVolume(volume)}${mass !== undefined ? `; ${sig((mass * 1e3) / (volume * 1e3))} mg/mL` : ""}`;
      } else if (volume !== undefined && density !== undefined) {
        if (mw === undefined) throw new Error("add a formula or g/mol");
        const g = volume * 1e3 * density;
        row.answer = `${formatVolume(volume)}${row.name ? ` of ${row.name}` : ""} = ${formatAmount(g / mw)} (${formatMass(g)})`;
        row.working = `${formatVolume(volume)} × ${density} g/mL${mwNote}`;
      } else if (mol !== undefined && mw !== undefined && volume === undefined) {
        row.answer = `${formatAmount(mol)} = ${formatMass(mol * mw)}${density ? ` = ${formatVolume((mol * mw) / density / 1e3)}` : ""}`;
        row.working = `m = n × M${mwNote}`;
      } else if (mass !== undefined && mw !== undefined && volume === undefined) {
        row.answer = `${formatMass(mass)} = ${formatAmount(mass / mw)}${density ? ` = ${formatVolume(mass / density / 1e3)}` : ""}`;
        row.working = `n = m / M${mwNote}`;
      } else {
        throw new Error("give e.g. `10 mL | 0.10 M | TBAPF6`, `1.0 M → 10 mM | 10 mL` or `12.3 mg | 5 mL | C10H8N2`");
      }
    } catch (e) {
      row.error = (e as Error).message;
    }
    rows.push(row);
  }
  return rows;
}
