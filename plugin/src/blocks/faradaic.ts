/**
 * The ```faradaic``` block: Faradaic efficiency of each product of an electrolysis.
 *
 *   charge: 12.5 C              (or: current: 2.0 mA  and  time: 90 min)
 *   substrate: 100 µmol | 2 e   (optional: electrons passed per substrate)
 *   H2 | 2 e | 10.1 µmol
 *   cyclohexanol | 2 e | 45.2 µmol
 *   formate | 2 e | 3.1 mM | 5 mL
 *   headspace: 12.0 mL           (gas products as % of the headspace: H2 | 2 e | 2.5 %)
 *   temperature: 25 °C | pressure: 1 atm
 *   catalyst: 1.0 µmol           (adds turnover numbers; time: gives TOF)
 *   file: Data/EX-003 CPE.txt    (charge integrated from a current–time file)
 *
 * FE = n · F · amount / |Q| (potentiostats often report reductive charge as negative).
 * Pure logic, no Obsidian imports.
 */
import { FARADAY, GAS_CONSTANT } from "../chem/elements.ts";
import { parseElectrons, parseQuantity } from "../chem/units.ts";
import { readCatalyst } from "./turnover.ts";

export interface FaradaicProduct {
  line: number;
  name: string;
  electrons?: number;
  mol?: number;
  /** Charge that went into this product, C. */
  charge?: number;
  fe?: number;
  /** Gas fraction of the headspace, 0–1. */
  gasFraction?: number;
  ton?: number;
  notes: string[];
  errors: string[];
}

export interface FaradaicResult {
  charge?: number;
  chargeFrom?: string;
  /** mol of electrons passed. */
  electronsMol?: number;
  substrateMol?: number;
  substrateElectrons?: number;
  /** Charge passed relative to full conversion of the substrate (1 = theoretical). */
  chargeEquiv?: number;
  products: FaradaicProduct[];
  totalFe?: number;
  /** Headspace volume (L), temperature (K) and pressure (atm) for gas products. */
  headspace?: number;
  temperature: number;
  pressure: number;
  catalystMol?: number;
  time?: number;
  /** Data file to integrate for the charge. */
  file?: string;
  messages: string[];
}

function readProductCells(p: FaradaicProduct, cells: string[]): void {
  let volume: number | undefined;
  let molarity: number | undefined;
  for (const raw of cells) {
    const cell = raw.trim();
    if (!cell) continue;
    const n = parseElectrons(cell);
    if (n !== undefined) {
      p.electrons = n;
      continue;
    }
    const q = parseQuantity(cell, ["amount", "molarity", "volume", "fraction"]);
    if (q) {
      if (q.kind === "amount") p.mol = q.value;
      else if (q.kind === "molarity") molarity = q.value;
      else if (q.kind === "fraction") p.gasFraction = q.value;
      else volume = q.value;
      if (q.rest) p.notes.push(q.rest);
      continue;
    }
    p.notes.push(cell);
  }
  if (p.mol === undefined && molarity !== undefined) {
    if (volume !== undefined) p.mol = molarity * volume;
    else p.errors.push("a concentration needs a volume too (e.g. 3.1 mM | 5 mL)");
  }
}

export function parseFaradaic(source: string, injected: { charge?: number; from?: string } = {}): FaradaicResult {
  const result: FaradaicResult = { products: [], messages: [], temperature: 298.15, pressure: 1 };
  let current: number | undefined;
  let time: number | undefined;
  source.split(/\r?\n/).forEach((rawLine, i) => {
    const line = rawLine.replace(/\s+#.*$/, "").trim();
    if (!line || line.startsWith("#")) return;
    const opt = /^(headspace|temperature|temp|pressure|p|catalyst|cat|file)\s*[:=]\s*(.+)$/i.exec(line);
    if (opt) {
      const key = opt[1].toLowerCase();
      const value = opt[2].trim();
      if (key === "headspace") {
        const q = parseQuantity(value, ["volume"]);
        if (q) result.headspace = q.value;
        else result.messages.push(`headspace "${value}" should be a volume such as 12.0 mL`);
      } else if (key === "temperature" || key === "temp") {
        const m = /^(-?\d+\.?\d*)\s*(K|°C|C)?$/.exec(value);
        if (m) result.temperature = m[2] && m[2] !== "K" ? parseFloat(m[1]) + 273.15 : parseFloat(m[1]);
        else result.messages.push(`temperature "${value}" should be like 25 °C or 298 K`);
      } else if (key === "pressure" || key === "p") {
        const m = /^(\d*\.?\d+)\s*(atm|bar|kPa|Pa|torr|mmHg|psi)?$/i.exec(value);
        const f: Record<string, number> = { atm: 1, bar: 1 / 1.01325, kpa: 1 / 101.325, pa: 1 / 101325, torr: 1 / 760, mmhg: 1 / 760, psi: 1 / 14.6959 };
        if (m) result.pressure = parseFloat(m[1]) * (m[2] ? f[m[2].toLowerCase()] : 1);
        else result.messages.push(`pressure "${value}" should be like 1 atm`);
      } else if (key === "file") {
        result.file = value.replace(/^\[\[(.*)\]\]$/, "$1");
      } else {
        result.catalystMol = readCatalyst(value, result.messages);
      }
      return;
    }
    const kv = /^(charge|q|current|i|time|t|substrate)\s*[:=]\s*(.+)$/i.exec(line);
    if (kv) {
      const key = kv[1].toLowerCase();
      const value = kv[2];
      if (key === "charge" || key === "q") {
        const q = parseQuantity(value, ["charge"]);
        if (q) {
          result.charge = q.value;
          result.chargeFrom = "charge";
        } else result.messages.push(`charge "${value}" should be in C or mC`);
      } else if (key === "current" || key === "i") {
        const q = parseQuantity(value, ["current"]);
        if (q) current = q.value;
        else result.messages.push(`current "${value}" should be in A, mA or µA`);
      } else if (key === "time" || key === "t") {
        const q = parseQuantity(value, ["time"]);
        if (q) { time = q.value; result.time = q.value; }
        else result.messages.push(`time "${value}" should be in s, min or h`);
      } else {
        const cells = value.split("|");
        const q = parseQuantity(cells[0], ["amount"]);
        if (q) result.substrateMol = q.value;
        else result.messages.push(`substrate "${cells[0].trim()}" should be an amount such as 100 µmol`);
        for (const c of cells.slice(1)) {
          const n = parseElectrons(c);
          if (n !== undefined) result.substrateElectrons = n;
        }
      }
      return;
    }
    const cells = line.split("|");
    const p: FaradaicProduct = { line: i + 1, name: cells[0].trim(), notes: [], errors: [] };
    readProductCells(p, cells.slice(1));
    if (p.electrons === undefined) p.errors.push("add the electrons per molecule, e.g. 2 e");
    result.products.push(p);
  });
  for (const p of result.products) {
    if (p.mol === undefined && p.gasFraction !== undefined) {
      if (result.headspace === undefined) p.errors.push("a gas % needs `headspace: 12.0 mL`");
      else {
        // ideal gas: n = x·P·V/(RT), P in Pa, V in m³
        p.mol = (p.gasFraction * result.pressure * 101325 * result.headspace * 1e-3) / (GAS_CONSTANT * result.temperature);
        p.notes.push(`${(p.gasFraction * 100).toPrecision(3)}% of ${(result.headspace * 1e3).toPrecision(3)} mL headspace`);
      }
    }
    if (p.mol === undefined && p.errors.length === 0) p.errors.push("add the amount formed, e.g. 45 µmol (or 2.5 % with headspace:)");
    if (p.mol !== undefined && result.catalystMol) p.ton = p.mol / result.catalystMol;
  }
  if (result.charge === undefined && injected.charge !== undefined) {
    result.charge = injected.charge;
    result.chargeFrom = injected.from ?? "data file";
  }

  if (result.charge === undefined && current !== undefined && time !== undefined) {
    result.charge = Math.abs(current) * time;
    result.chargeFrom = "current × time";
  }
  if (result.charge === undefined) {
    result.messages.push("Add `charge: 12.5 C` (or `current:` and `time:` for a constant-current run).");
    return result;
  }
  if (result.charge === 0) {
    result.messages.push("The charge must not be zero.");
    return result;
  }
  const Q = Math.abs(result.charge);
  result.electronsMol = Q / FARADAY;
  let total = 0;
  let any = false;
  for (const p of result.products) {
    if (p.electrons !== undefined && p.mol !== undefined) {
      p.charge = p.electrons * FARADAY * p.mol;
      p.fe = (100 * p.charge) / Q;
      total += p.fe;
      any = true;
    }
  }
  if (any) result.totalFe = total;
  if (result.substrateMol !== undefined && result.substrateElectrons !== undefined) {
    result.chargeEquiv = Q / (result.substrateElectrons * FARADAY * result.substrateMol);
  }
  return result;
}
