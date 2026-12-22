/** Which known compound (and which ion of it) explains an observed m/z? */
import { computeHrms } from "./hrms.ts";

export const DEFAULT_IONS = ["[M]+", "[M+H]+", "[M+Na]+", "[M+K]+", "[M+NH4]+", "[M-Cl]+", "[M-H]-", "[M+Cl]-", "[2M+H]+", "[M+2H]2+", "[M-2Cl]2+", "[M-H2O+H]+"];

export interface MassCandidate {
  name: string;
  formula: string;
}

export interface MassMatch {
  name: string;
  formula: string;
  ion: string;
  ionFormula: string;
  mz: number;
  ppm: number;
}

/** Matches within `tolPpm` (or `tolMilli` mDa, whichever is wider), best first. */
export function matchMass(target: number, candidates: MassCandidate[], ions = DEFAULT_IONS, tolPpm = 10, tolMilli = 2): MassMatch[] {
  const out: MassMatch[] = [];
  for (const c of candidates) {
    // a formula that already carries a charge is its own ion
    const charged = /[+-]\s*$/.test(c.formula.trim());
    for (const ion of charged ? [""] : ions) {
      let r;
      try {
        r = charged ? computeHrms(c.formula) : computeHrms(c.formula, ion);
      } catch {
        continue;
      }
      const ppm = ((target - r.mz) / r.mz) * 1e6;
      if (Math.abs(ppm) <= tolPpm || Math.abs(target - r.mz) * 1e3 <= tolMilli) {
        out.push({ name: c.name, formula: c.formula, ion: r.ion.label, ionFormula: r.ionFormula, mz: r.mz, ppm });
      }
    }
  }
  const seen = new Set<string>();
  return out
    .sort((a, b) => Math.abs(a.ppm) - Math.abs(b.ppm))
    .filter((m) => {
      const k = `${m.name}|${m.ionFormula}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
}
