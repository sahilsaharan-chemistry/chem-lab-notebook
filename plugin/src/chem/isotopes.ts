/**
 * Isotope patterns: the distribution of isotopologue masses for a formula,
 * as an HRMS or LRMS instrument shows it. Pure logic.
 */
import { ELECTRON_MASS, ELEMENTS } from "./elements.ts";
import type { Counts } from "./formula.ts";

export interface IsotopePeak {
  /** m/z (mass for charge 0). */
  mz: number;
  /** Relative intensity, tallest peak = 100. */
  rel: number;
  /** Fraction of all molecules. */
  abundance: number;
}

type Dist = { m: number; p: number }[];

/** Merges peaks closer than `tol` (abundance-weighted mass) and drops the ones below `prune` of the largest. */
function tidy(d: Dist, tol: number, prune: number): Dist {
  d.sort((a, b) => a.m - b.m);
  const out: Dist = [];
  for (const pk of d) {
    const last = out[out.length - 1];
    if (last && pk.m - last.m < tol) {
      const p = last.p + pk.p;
      last.m = (last.m * last.p + pk.m * pk.p) / p;
      last.p = p;
    } else out.push({ ...pk });
  }
  const max = Math.max(...out.map((x) => x.p));
  return out.filter((x) => x.p >= max * prune);
}

function convolve(a: Dist, b: Dist, tol: number, prune: number): Dist {
  const out: Dist = [];
  for (const x of a) for (const y of b) out.push({ m: x.m + y.m, p: x.p * y.p });
  return tidy(out, tol, prune);
}

function power(d: Dist, n: number, tol: number, prune: number): Dist {
  let result: Dist = [{ m: 0, p: 1 }];
  let base = d;
  let k = n;
  while (k > 0) {
    if (k & 1) result = convolve(result, base, tol, prune);
    k >>= 1;
    if (k) base = convolve(base, base, tol, prune);
  }
  return result;
}

/**
 * Isotope pattern for an elemental composition and charge.
 * `tol` merges isotopologues closer than this (Da) — 0.01 matches a high-resolution
 * spectrum; use 0.5 for unit resolution. Peaks below `minRel` % of the tallest are dropped.
 */
export function isotopePattern(counts: Counts, charge = 0, tol = 0.01, minRel = 0.1): IsotopePeak[] {
  let dist: Dist = [{ m: 0, p: 1 }];
  const prune = 1e-6;
  for (const [el, n] of Object.entries(counts)) {
    if (n <= 0) continue;
    const data = ELEMENTS[el];
    if (!data) throw new Error(`unknown element ${el}`);
    const iso: Dist = data.isotopes.map(([m, p]) => ({ m, p }));
    if (!Number.isInteger(n)) throw new Error(`isotope patterns need whole atom counts (${el}${n})`);
    dist = convolve(dist, power(iso, n, tol, prune), tol, prune);
  }
  const z = Math.abs(charge) || 1;
  const max = Math.max(...dist.map((d) => d.p));
  return dist
    .map((d) => ({ mz: (d.m - charge * ELECTRON_MASS) / z, rel: (100 * d.p) / max, abundance: d.p }))
    .filter((d) => d.rel >= minRel);
}

/** The tallest peak of a pattern. */
export function basePeak(peaks: IsotopePeak[]): IsotopePeak | undefined {
  let best: IsotopePeak | undefined;
  for (const p of peaks) if (!best || p.rel > best.rel) best = p;
  return best;
}
