/**
 * The ```thermo``` block: free energies, potentials and hydricity.
 *
 *   T: 298.15 K
 *   E: -1.20 V | n 2                         → ΔG = −nFE
 *   dG: 12.0 kcal/mol | n 1                  → E and K
 *   K: 1e-5                                  → ΔG
 *   pKa: 12.65                               → ΔG = 2.303RT·pKa
 *   hydricity: pKa 23.3 | E -1.40 V          → ΔG°H− = 1.364 pKa + 46.1 E°(M+/M−) + 79.6 (MeCN, vs Fc)
 *   H2: hydricity 62.0 | pKa 12.65           → ΔG(H2) = ΔG°H− + 1.364 pKa(HA) − 76.0
 *   hydrogenation: hydricity 62.0 | pKa 12.65 | substrate 88
 *   acid: pKa 12.65 | at -1.07 V             → E°′(HA/H2) = −0.028 − 0.0592 pKa, overpotential
 *   pcet: E° 0.10 V | pKa 12.65              → E°′ = E° − 0.0592 pKa
 *   pH: 7 | E° 0.0 V | ratio 1               → E = E° − 0.0592 (m/n) pH
 *
 * Constants: Wiedner et al., Chem. Rev. 2016, 116, 8655 (hydricity in MeCN);
 * Roberts & Bullock, Inorg. Chem. 2013, 52, 3823 (E°(H+/H2) = −0.028 V vs Fc+/Fc in MeCN).
 * Pure logic.
 */
import { FARADAY, GAS_CONSTANT } from "../chem/elements.ts";
import { parseQuantity } from "../chem/units.ts";
import { blockLines, cells, keyValue, num, signed } from "./common.ts";

const KJ_PER_KCAL = 4.184;

export interface ThermoRow {
  line: number;
  label: string;
  /** Main result, formatted. */
  result: string;
  /** Further results and the equation used. */
  details: string[];
  error?: string;
}

export interface ThermoResult {
  temperature: number;
  rows: ThermoRow[];
  messages: string[];
}

/** Reads "pKa 12.6", "E -1.4 V", "n 2" style cells into a map. */
function namedCells(parts: string[]): Map<string, string> {
  const m = new Map<string, string>();
  for (const p of parts) {
    const kv = /^([A-Za-z°′'₂²]+(?:\(\w+\))?)\s*[:=]?\s*(.+)$/u.exec(p.trim());
    if (kv) m.set(kv[1].toLowerCase().replace(/[°′']/g, "o").replace(/²|₂/g, "2"), kv[2].trim());
    else m.set("_", p.trim());
  }
  return m;
}

function potential(text: string | undefined): number | undefined {
  if (text === undefined) return undefined;
  const q = parseQuantity(text.replace(/\s*vs\.?.*$/i, ""), ["potential"]);
  if (q) return q.value;
  return num(text.replace(/\s*vs\.?.*$/i, ""));
}

/** Energy in kcal/mol from "12 kcal/mol", "50 kJ/mol" or a bare number (kcal/mol). */
function energy(text: string | undefined): number | undefined {
  if (text === undefined) return undefined;
  const m = /^\s*([+−-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s*(kcal(?:\/mol| mol-1)?|kJ(?:\/mol| mol-1)?)?\s*$/i.exec(text.replace("−", "-"));
  if (!m) return undefined;
  const v = parseFloat(m[1]);
  return m[2] && /^kj/i.test(m[2]) ? v / KJ_PER_KCAL : v;
}

const kcal = (v: number) => `${signed(v, 1)} kcal/mol`;
const kj = (v: number) => `${signed(v * KJ_PER_KCAL, 1)} kJ/mol`;
const volt = (v: number) => `${signed(v, 3)} V`;

export function parseThermo(source: string): ThermoResult {
  const res: ThermoResult = { temperature: 298.15, rows: [], messages: [] };
  const lines = blockLines(source);
  for (const { text } of lines) {
    const kv = keyValue(text);
    if (kv && (kv.key === "t" || kv.key === "temperature")) {
      const m = /^(-?\d+\.?\d*)\s*(K|°C|C)?$/.exec(kv.value);
      if (m) res.temperature = m[2] && m[2] !== "K" ? parseFloat(m[1]) + 273.15 : parseFloat(m[1]);
      else res.messages.push(`T: "${kv.value}" should be like 298.15 K or 25 °C`);
    }
  }
  const T = res.temperature;
  const RTln10 = (GAS_CONSTANT * T * Math.LN10) / 1000 / KJ_PER_KCAL; // kcal/mol per pK unit (1.364 at 298 K)
  const F = FARADAY / 1000 / KJ_PER_KCAL; // kcal/(mol V) (23.06)
  const nernst = (GAS_CONSTANT * T * Math.LN10) / FARADAY; // V per pH unit (0.0592 at 298 K)

  for (const { n, text } of lines) {
    const kv = keyValue(text);
    if (!kv || kv.key === "t" || kv.key === "temperature") continue;
    const parts = cells(kv.value);
    const c = namedCells(parts.slice(1));
    const first = parts[0];
    const row: ThermoRow = { line: n, label: kv.key, result: "", details: [] };
    const nE = num(c.get("n")) ?? 1;
    try {
      switch (kv.key) {
        case "e":
        case "potential": {
          const E = potential(first);
          if (E === undefined) throw new Error("give a potential, e.g. -1.20 V");
          const dG = -nE * F * E;
          row.label = `E = ${volt(E)}, n = ${nE}`;
          row.result = `ΔG = ${kcal(dG)}`;
          row.details.push(kj(dG), "ΔG = −nFE");
          break;
        }
        case "dg":
        case "δg":
        case "deltag":
        case "g": {
          const dG = energy(first);
          if (dG === undefined) throw new Error("give an energy, e.g. 12.0 kcal/mol or 50 kJ/mol");
          const E = -dG / (nE * F);
          const logK = -dG / RTln10;
          row.label = `ΔG = ${kcal(dG)}`;
          row.result = `E = ${volt(E)} (n = ${nE})`;
          row.details.push(`K = ${fmtK(logK)}`, kj(dG), "E = −ΔG/nF; K = 10^(−ΔG/2.303RT)");
          break;
        }
        case "k":
        case "keq": {
          const K = num(first);
          if (K === undefined || K <= 0) throw new Error("give K as a positive number, e.g. 1e-5");
          const dG = -RTln10 * Math.log10(K);
          row.label = `K = ${first}`;
          row.result = `ΔG = ${kcal(dG)}`;
          row.details.push(kj(dG), "ΔG = −2.303RT log K");
          break;
        }
        case "pka":
        case "pk": {
          const p = num(first);
          if (p === undefined) throw new Error("give a pKa, e.g. 12.65");
          const dG = RTln10 * p;
          row.label = `pKa = ${p}`;
          row.result = `ΔG = ${kcal(dG)}`;
          row.details.push(kj(dG), `ΔG = 2.303RT·pKa (${RTln10.toFixed(3)} kcal/mol per unit)`);
          break;
        }
        case "hydricity": {
          const all = namedCells(parts);
          const pKa = num(all.get("pka"));
          const E = potential(all.get("e") ?? all.get("eo") ?? all.get("e1/2"));
          if (pKa === undefined || E === undefined) throw new Error("give `pKa 23.3 | E -1.40 V` (pKa of M–H, E° of the M+/M− couple vs Fc+/Fc)");
          const water = /water|h2o|aq/i.test(all.get("solvent") ?? "");
          const constant = energy(all.get("constant")) ?? (water ? 34.2 : 79.6);
          const dG = RTln10 * pKa + 2 * F * E + constant;
          row.label = `pKa(M–H) = ${pKa}, E°(M⁺/M⁻) = ${volt(E)}`;
          row.result = `ΔG°H⁻ = ${kcal(dG)}`;
          row.details.push(`ΔG°H⁻ = ${RTln10.toFixed(3)}·pKa + ${(2 * F).toFixed(1)}·E° + ${constant} (${water ? "water, E vs NHE" : "MeCN, E vs Fc⁺/Fc"})`);
          break;
        }
        case "h2":
        case "h2_evolution":
        case "protonation":
        case "hydrogenation": {
          const all = namedCells(parts);
          const hyd = energy(all.get("hydricity") ?? all.get("_"));
          const pKa = num(all.get("pka"));
          if (hyd === undefined || pKa === undefined) throw new Error("give `hydricity 62.0 | pKa 12.65` (ΔG°H− of M–H in kcal/mol, pKa of the acid)");
          if (kv.key === "hydrogenation") {
            const sub = energy(all.get("substrate")) ?? 88;
            const dG = hyd + RTln10 * pKa - sub;
            row.label = `ΔG°H⁻ = ${kcal(hyd)}, pKa(HA) = ${pKa}`;
            row.result = `ΔG(hydrogenation) = ${kcal(dG)}`;
            row.details.push(`ΔG = ΔG°H⁻(M–H) + ${RTln10.toFixed(3)}·pKa(HA) − ${sub} (substrate H⁺ + H⁻ affinity; 88 for acetone in MeCN)`, dG < 0 ? "favorable" : "unfavorable");
          } else {
            const dG = hyd + RTln10 * pKa - 76.0;
            row.label = `ΔG°H⁻ = ${kcal(hyd)}, pKa(HA) = ${pKa}`;
            row.result = `ΔG(H₂) = ${kcal(dG)}`;
            row.details.push(`ΔG(H₂) = ΔG°H⁻(M–H) + ${RTln10.toFixed(3)}·pKa(HA) − 76.0 (MeCN)`, dG < 0 ? "H₂ evolution is favorable" : "H₂ evolution is uphill");
          }
          break;
        }
        case "acid":
        case "pcet": {
          const all = namedCells(parts);
          const pKa = num(all.get("pka") ?? (kv.key === "acid" ? all.get("_") : undefined));
          if (pKa === undefined) throw new Error("give the pKa of the acid, e.g. `pKa 12.65`");
          const E0 = potential(all.get("eo") ?? all.get("e")) ?? (kv.key === "acid" ? -0.028 : undefined);
          if (E0 === undefined) throw new Error("give E° of the couple, e.g. `E° 0.10 V`");
          const Ep = E0 - nernst * pKa;
          row.label = kv.key === "acid" && !all.get("eo") && !all.get("e") ? `HA/H₂, pKa(HA) = ${pKa}` : `E° = ${volt(E0)}, pKa(HA) = ${pKa}`;
          row.result = `E°′ = ${volt(Ep)}`;
          row.details.push(`E°′ = E° − ${nernst.toFixed(4)}·pKa${kv.key === "acid" && !all.get("eo") && !all.get("e") ? " with E°(H⁺/H₂) = −0.028 V vs Fc⁺/Fc in MeCN" : ""}`);
          const at = potential(all.get("at") ?? all.get("ecat") ?? all.get("eapp"));
          if (at !== undefined) row.details.push(`overpotential at ${volt(at)}: ${(Math.abs(Ep - at) * 1000).toFixed(0)} mV`);
          row.details.push("homoconjugation of the acid shifts this (see the acid's K_homo)");
          break;
        }
        case "ph": {
          const all = namedCells(parts);
          const pH = num(first);
          if (pH === undefined) throw new Error("give a pH");
          const E0 = potential(all.get("eo") ?? all.get("e")) ?? 0;
          const ratio = num(all.get("ratio")) ?? 1;
          const E = E0 - nernst * ratio * pH;
          row.label = `pH ${pH}, E° = ${volt(E0)}, H⁺/e⁻ = ${ratio}`;
          row.result = `E = ${volt(E)}`;
          row.details.push(`E = E° − ${nernst.toFixed(4)}·(m/n)·pH`);
          break;
        }
        default:
          throw new Error(`unknown line type "${kv.key}" (E, dG, K, pKa, hydricity, H2, hydrogenation, acid, pcet, pH)`);
      }
    } catch (e) {
      row.error = (e as Error).message;
    }
    res.rows.push(row);
  }
  if (res.rows.length === 0) res.messages.push("Add a line such as `E: -1.20 V | n 2` or `hydricity: pKa 23.3 | E -1.40 V`.");
  return res;
}

function fmtK(logK: number): string {
  if (Math.abs(logK) < 3) return (10 ** logK).toPrecision(3);
  const exp = Math.floor(logK);
  const mant = 10 ** (logK - exp);
  return `${mant.toFixed(2)} × 10^${exp}`;
}
