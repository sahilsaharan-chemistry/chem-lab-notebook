/**
 * The ```scanrate``` block: peak current against scan rate (Randles–Ševčík).
 *
 *   n: 1
 *   area: 0.0707 cm2
 *   conc: 1.0 mM
 *   v (mV/s) | ipa (µA) | ipc (µA)
 *   25 | 8.2 | -8.0
 *   50 | 11.6 | -11.4
 *   100 | 16.4 | -16.1
 *
 * ip = 0.4463 nFAC √(nFvD/RT) for a reversible, freely diffusing couple, so a straight
 * line of ip against √v gives D; log ip against log v has slope 0.5 for diffusion and 1
 * for a surface-bound species. Pure logic.
 */
import { FARADAY, GAS_CONSTANT } from "../chem/elements.ts";
import { linearFit, type LinearFit } from "../chem/stats.ts";
import { parseQuantity } from "../chem/units.ts";
import { blockLines, cells, isSeparatorRow, keyValue, num, truthy } from "./common.ts";

export interface ScanRateSeries {
  label: string;
  /** Peak currents, A. */
  ip: number[];
  fit?: LinearFit; // ip (A) vs √v (V/s)^½
  logFit?: LinearFit; // log|ip| vs log v
  /** Diffusion coefficient, cm²/s. */
  D?: number;
}

export interface ScanRateResult {
  /** Scan rates, V/s. */
  v: number[];
  series: ScanRateSeries[];
  n: number;
  area?: number;
  conc?: number; // mol/cm³
  temperature: number;
  origin: boolean;
  messages: string[];
}

function unitFactor(header: string, kind: "rate" | "current"): number {
  const h = header.replace(/\s+/g, "");
  if (kind === "rate") {
    if (/mV\/?s|mVs-1|mV·s/.test(h)) return 1e-3;
    return 1;
  }
  if (/mA/.test(h)) return 1e-3;
  if (/(µ|μ|u)A/.test(h)) return 1e-6;
  if (/nA/.test(h)) return 1e-9;
  if (/\bA\b|\(A\)/.test(header)) return 1;
  return 1e-6; // most CVs: µA
}

export function parseScanRates(source: string): ScanRateResult {
  const res: ScanRateResult = { v: [], series: [], n: 1, temperature: 298.15, origin: true, messages: [] };
  let vFactor = 1e-3;
  let iFactors: number[] = [];
  let labels: string[] = [];
  const rows: number[][] = [];
  for (const { text } of blockLines(source)) {
    if (isSeparatorRow(text)) continue;
    const kv = keyValue(text);
    if (kv && !text.includes("|")) {
      if (kv.key === "n") res.n = num(kv.value) ?? 1;
      else if (kv.key === "area") {
        const q = parseQuantity(kv.value, ["area"]);
        if (q) res.area = q.value;
        else res.messages.push(`area "${kv.value}" should be in cm2`);
      } else if (kv.key === "conc" || kv.key === "concentration" || kv.key === "c") {
        const q = parseQuantity(kv.value, ["molarity"]);
        if (q) res.conc = q.value / 1000; // mol/L → mol/cm³
        else res.messages.push(`conc "${kv.value}" should be like 1.0 mM`);
      } else if (kv.key === "t" || kv.key === "temperature") {
        const t = num(kv.value.replace(/\s*K$/, ""));
        if (t) res.temperature = t;
      } else if (kv.key === "origin") res.origin = truthy(kv.value);
      else res.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text);
    const values = parts.map((p) => num(p));
    if (values.some((v) => v === undefined)) {
      if (rows.length === 0) {
        vFactor = unitFactor(parts[0], "rate");
        labels = parts.slice(1);
        iFactors = labels.map((l) => unitFactor(l, "current"));
      } else res.messages.push(`could not read "${text}"`);
      continue;
    }
    rows.push(values as number[]);
  }
  if (rows.length < 2) {
    res.messages.push("Add a header `v (mV/s) | ipa (µA)` and at least two rows.");
    return res;
  }
  const cols = Math.max(...rows.map((r) => r.length)) - 1;
  if (labels.length === 0) {
    labels = cols === 1 ? ["ip"] : Array.from({ length: cols }, (_, k) => (k === 0 ? "ipa" : k === 1 ? "ipc" : `ip${k + 1}`));
    iFactors = labels.map(() => 1e-6);
    res.messages.push("No header row: reading mV/s and µA.");
  }
  res.v = rows.map((r) => r[0] * vFactor);
  const sqrtV = res.v.map(Math.sqrt);
  for (let k = 0; k < cols; k++) {
    const ip = rows.map((r) => (r[k + 1] ?? NaN) * (iFactors[k] ?? 1e-6));
    const ok = ip.map((v, i) => [sqrtV[i], v, res.v[i]] as const).filter(([, v]) => Number.isFinite(v));
    const s: ScanRateSeries = { label: labels[k] ?? `ip${k + 1}`, ip };
    s.fit = linearFit(ok.map((p) => p[0]), ok.map((p) => p[1]), res.origin);
    const pos = ok.filter(([, v, r]) => v !== 0 && r > 0);
    s.logFit = linearFit(pos.map((p) => Math.log10(p[2])), pos.map((p) => Math.log10(Math.abs(p[1]))));
    if (s.fit && res.area && res.conc) {
      // slope (A per (V/s)^½) = 0.4463 n F A C √(nF D / RT)
      const k0 = 0.4463 * res.n * FARADAY * res.area * res.conc;
      s.D = (s.fit.slope / k0) ** 2 * ((GAS_CONSTANT * res.temperature) / (res.n * FARADAY));
    }
    res.series.push(s);
  }
  if (!res.area || !res.conc) res.messages.push("Add `area:` and `conc:` for the diffusion coefficient.");
  return res;
}
