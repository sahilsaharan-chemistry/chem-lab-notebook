/**
 * The ```electrons``` block: electron count, oxidation state and d-electron count
 * of a transition-metal complex, by the covalent bond classification (MLX).
 *
 *   metal: Ir
 *   charge: +1
 *   ligands: Cp*, bpy, Cl
 *   ligand: 2 PPh3            (more ligands, one per line; "η1-allyl", "κ2-OAc" set the hapticity)
 *
 * Pure logic.
 */
import { ELEMENTS } from "../chem/elements.ts";
import { findLigand, transitionGroup, type LigandClass } from "../chem/ligands.ts";
import { blockLines, keyValue } from "./common.ts";

export interface CountedLigand {
  text: string;
  name: string;
  count: number;
  cls?: LigandClass;
  hapto?: string;
  note?: string;
  /** Electrons donated (all copies), neutral and ionic counting. */
  neutral?: number;
  ionic?: number;
  error?: string;
}

export interface ElectronCount {
  metal?: string;
  group?: number;
  charge: number;
  ligands: CountedLigand[];
  L: number;
  X: number;
  Z: number;
  electrons?: number;
  oxidationState?: number;
  dCount?: number;
  /** [ML3X2]+ style class and its neutral equivalent. */
  mlx?: string;
  equivalent?: string;
  messages: string[];
}

const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
const sub = (n: number) => (n === 1 ? "" : String(n).replace(/\d/g, (d) => SUB[d]));

export function mlxClass(L: number, X: number, Z: number, charge = 0): string {
  const core = "M" + (L ? `L${sub(L)}` : "") + (X ? `X${sub(X)}` : "") + (Z ? `Z${sub(Z)}` : "");
  if (!charge) return core;
  const q = Math.abs(charge) === 1 ? "" : String(Math.abs(charge));
  return `[${core}]${q}${charge > 0 ? "+" : "−"}`;
}

/** Green's neutral equivalent: a cation turns X into L, an anion turns L into X. */
export function neutralEquivalent(L: number, X: number, Z: number, charge: number): { L: number; X: number; Z: number } {
  let l = L, x = X, z = Z;
  if (charge > 0) {
    for (let k = 0; k < charge; k++) {
      if (x > 0) { x--; l++; }
      else if (l > 0) { l--; z++; }
    }
  } else if (charge < 0) {
    for (let k = 0; k < -charge; k++) {
      if (z > 0) { z--; l++; }
      else if (l > 0) { l--; x++; }
      else x++;
    }
  }
  return { L: l, X: x, Z: z };
}

function parseLigand(text: string): CountedLigand {
  let t = text.trim();
  let count = 1;
  const lead = /^(\d+)\s*[×x*]?\s+(.+)$/.exec(t) ?? /^(\d+)\s*[×x*]\s*(.+)$/.exec(t);
  const trail = /^(.+?)\s*(?:[×x*]\s*(\d+)|\)(\d+))$/.exec(t);
  if (lead) { count = parseInt(lead[1], 10); t = lead[2]; }
  else if (trail) { count = parseInt(trail[2] ?? trail[3], 10); t = trail[1].replace(/^\(/, ""); }
  let hapto: string | undefined;
  let by: number | undefined;
  const h = /^(η|eta|h|κ|kappa|k)\s*\^?(\d)\s*[-:]?\s*(.+)$/i.exec(t);
  if (h && findLigand(h[3])) {
    const isEta = /^(η|eta|h)$/i.test(h[1]);
    hapto = `${isEta ? "η" : "κ"}${h[2]}`;
    by = parseInt(h[2], 10);
    t = h[3];
  }
  const def = findLigand(t);
  const lig: CountedLigand = { text, name: t, count, hapto };
  if (!def) {
    lig.error = `unknown ligand "${t}": write its type instead, e.g. "${t} (L)", "${t} (X)" or "${t} (LX)"`;
    const typed = /^(.+?)\s*\(\s*(L\d?X?\d?Z?\d?|X\d?|Z\d?)\s*\)$/.exec(t);
    if (typed) {
      const ty = typed[2];
      const get = (letter: string) => { const m = new RegExp(`${letter}(\\d?)`).exec(ty); return m ? (m[1] ? parseInt(m[1], 10) : 1) : 0; };
      lig.name = typed[1];
      lig.cls = { L: get("L"), X: get("X"), Z: get("Z") };
      lig.error = undefined;
    }
  } else {
    lig.cls = (by !== undefined && def.by?.[by]) || { L: def.L, X: def.X, Z: def.Z };
    if (by !== undefined && def.by && !def.by[by]) lig.error = `${hapto}-${t} is unusual; counted as ${classText(lig.cls)}`;
    lig.note = by !== undefined ? undefined : def.note;
  }
  if (lig.cls) {
    lig.neutral = count * (2 * lig.cls.L + lig.cls.X);
    lig.ionic = count * (2 * lig.cls.L + 2 * lig.cls.X);
  }
  return lig;
}

export function classText(c: LigandClass): string {
  const sub = (n: number) => String(n).replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);
  const part = (letter: string, n: number) => (n === 0 ? "" : n === 1 ? letter : `${letter}${sub(n)}`);
  return part("L", c.L) + part("X", c.X) + part("Z", c.Z) || "—";
}

/** Splits a ligand list on commas and semicolons, keeping commas inside brackets ("2,2'-bpy"). */
function splitList(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (let k = 0; k < text.length; k++) {
    const ch = text[k];
    if ("([{".includes(ch)) depth++;
    if (")]}".includes(ch)) depth--;
    // a comma between digits belongs to a name such as 2,2'-bipyridine
    const inName = ch === "," && /\d$/.test(cur) && /^\d/.test(text.slice(k + 1));
    if ((ch === "," || ch === ";" || ch === "|") && depth === 0 && !inName) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}

export function countElectrons(source: string): ElectronCount {
  const res: ElectronCount = { charge: 0, ligands: [], L: 0, X: 0, Z: 0, messages: [] };
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && (kv.key === "metal" || kv.key === "m")) {
      res.metal = kv.value.replace(/[^A-Za-z]/g, "");
      continue;
    }
    if (kv && (kv.key === "charge" || kv.key === "q")) {
      const t = kv.value.replace(/\s/g, "").replace("−", "-");
      const m = /^([+-]?)(\d*)([+-]?)$/.exec(t);
      if (m && (m[1] || m[3] || m[2])) {
        const sign = (m[1] || m[3]) === "-" ? -1 : 1;
        res.charge = sign * (m[2] ? parseInt(m[2], 10) : 1);
        if (t === "0") res.charge = 0;
      } else res.messages.push(`charge "${kv.value}" should be a number such as +1, 2- or 0`);
      continue;
    }
    if (kv && (kv.key === "ligands" || kv.key === "ligand" || kv.key === "l")) {
      for (const part of splitList(kv.value)) res.ligands.push(parseLigand(part));
      continue;
    }
    if (kv) {
      res.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    for (const part of splitList(text.replace(/^[-*•]\s*/, ""))) res.ligands.push(parseLigand(part));
  }
  if (!res.metal) {
    res.messages.push("Add `metal: Ir` (the element symbol).");
    return res;
  }
  const el = ELEMENTS[res.metal];
  if (!el) {
    res.messages.push(`"${res.metal}" is not an element symbol`);
    return res;
  }
  res.group = transitionGroup(el.z);
  if (res.group === undefined) {
    res.messages.push(`${res.metal} is not a d-block metal; this count is for transition-metal complexes`);
    return res;
  }
  for (const l of res.ligands) {
    if (!l.cls) continue;
    res.L += l.count * l.cls.L;
    res.X += l.count * l.cls.X;
    res.Z += l.count * l.cls.Z;
  }
  res.electrons = res.group + 2 * res.L + res.X - res.charge;
  res.oxidationState = res.X + res.charge;
  res.dCount = res.group - res.oxidationState;
  if (res.dCount < 0) res.messages.push(`oxidation state +${res.oxidationState} is above the group number; check the ligand types and charge`);
  res.mlx = mlxClass(res.L, res.X, res.Z, res.charge);
  const eq = neutralEquivalent(res.L, res.X, res.Z, res.charge);
  res.equivalent = mlxClass(eq.L, eq.X, eq.Z, 0);
  if (res.Z > 0) res.messages.push("Z ligands are left out of the oxidation state here; conventions differ.");
  return res;
}

/** One-line description of the count, e.g. "18-electron, Ir(III), d6". */
export function countSummary(r: ElectronCount): string {
  if (r.electrons === undefined || r.oxidationState === undefined || r.dCount === undefined) return "";
  const roman = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const os = r.oxidationState >= 0 && r.oxidationState < roman.length ? roman[r.oxidationState] : String(r.oxidationState);
  return `${r.electrons}-electron, ${r.metal}(${os}), d${r.dCount >= 0 ? r.dCount : "?"}`;
}
