/**
 * Helpers around RDKit molecule JSON and fingerprints that need no WebAssembly,
 * so they can be unit-tested. Pure logic.
 */
import { ELEMENTS } from "./elements.ts";
import type { Counts } from "./formula.ts";

const SYMBOL_BY_Z: string[] = [];
for (const [sym, e] of Object.entries(ELEMENTS)) if (sym !== "D" && sym !== "T") SYMBOL_BY_Z[e.z] = sym;

interface JsonAtom {
  z?: number;
  impHs?: number;
  chg?: number;
  isotope?: number;
}

/** Element counts and net charge from RDKit's get_json() output (implicit and explicit H, D and T). */
export function countsFromRdkitJson(text: string): { counts: Counts; charge: number } {
  const json = JSON.parse(text) as { defaults?: { atom?: JsonAtom }; molecules?: { atoms?: JsonAtom[] }[] };
  const def: JsonAtom = { z: 6, impHs: 0, chg: 0, isotope: 0, ...(json.defaults?.atom ?? {}) };
  const counts: Counts = {};
  let charge = 0;
  const add = (sym: string, n: number) => {
    if (n) counts[sym] = (counts[sym] ?? 0) + n;
  };
  for (const mol of json.molecules ?? []) {
    for (const a of mol.atoms ?? []) {
      const z = a.z ?? def.z!;
      const iso = a.isotope ?? def.isotope ?? 0;
      let sym = SYMBOL_BY_Z[z];
      if (z === 1 && iso === 2) sym = "D";
      if (z === 1 && iso === 3) sym = "T";
      if (z === 0) continue; // dummy atom (*)
      if (!sym) throw new Error(`no element with atomic number ${z}`);
      add(sym, 1);
      add("H", a.impHs ?? def.impHs ?? 0);
      charge += a.chg ?? def.chg ?? 0;
    }
  }
  return { counts, charge };
}

/** Tanimoto similarity of two bit-string fingerprints ("0101…"). */
export function tanimoto(a: string, b: string): number {
  let both = 0, either = 0;
  const n = Math.min(a.length, b.length);
  for (let k = 0; k < n; k++) {
    const x = a.charCodeAt(k) === 49;
    const y = b.charCodeAt(k) === 49;
    if (x && y) both++;
    if (x || y) either++;
  }
  return either === 0 ? 0 : both / either;
}

/** Does the text look like a molfile/SDF record rather than SMILES? */
export function isMolBlock(text: string): boolean {
  return /\bV[23]000\b/.test(text) || /^\s*\S.*\n.*\n.*\n\s*\d+\s+\d+\s/.test(text);
}
