/** Least-squares fits. Pure logic. */

export interface LinearFit {
  slope: number;
  intercept: number;
  r2: number;
  /** Standard errors. */
  seSlope: number;
  seIntercept: number;
  n: number;
  throughOrigin: boolean;
}

/** y = slope·x + intercept by ordinary least squares, or y = slope·x when `throughOrigin`. */
export function linearFit(x: number[], y: number[], throughOrigin = false): LinearFit | undefined {
  const n = Math.min(x.length, y.length);
  if (n < (throughOrigin ? 1 : 2)) return undefined;
  let sx = 0, sy = 0;
  for (let k = 0; k < n; k++) { sx += x[k]; sy += y[k]; }
  const mx = sx / n, my = sy / n;
  let slope: number, intercept: number;
  if (throughOrigin) {
    let sxy = 0, sxx = 0;
    for (let k = 0; k < n; k++) { sxy += x[k] * y[k]; sxx += x[k] * x[k]; }
    if (sxx === 0) return undefined;
    slope = sxy / sxx;
    intercept = 0;
  } else {
    let sxy = 0, sxx = 0;
    for (let k = 0; k < n; k++) { sxy += (x[k] - mx) * (y[k] - my); sxx += (x[k] - mx) ** 2; }
    if (sxx === 0) return undefined;
    slope = sxy / sxx;
    intercept = my - slope * mx;
  }
  let ssRes = 0, ssTot = 0;
  for (let k = 0; k < n; k++) {
    ssRes += (y[k] - (slope * x[k] + intercept)) ** 2;
    ssTot += throughOrigin ? y[k] ** 2 : (y[k] - my) ** 2;
  }
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  const dof = n - (throughOrigin ? 1 : 2);
  let seSlope = NaN, seIntercept = NaN;
  if (dof > 0) {
    const s2 = ssRes / dof;
    if (throughOrigin) {
      let sxx = 0;
      for (let k = 0; k < n; k++) sxx += x[k] * x[k];
      seSlope = Math.sqrt(s2 / sxx);
    } else {
      let sxx = 0, sxx0 = 0;
      for (let k = 0; k < n; k++) { sxx += (x[k] - mx) ** 2; sxx0 += x[k] ** 2; }
      seSlope = Math.sqrt(s2 / sxx);
      seIntercept = Math.sqrt((s2 * sxx0) / (n * sxx));
    }
  }
  return { slope, intercept, r2, seSlope, seIntercept, n, throughOrigin };
}

/** Trapezoidal integral of y dx. */
export function trapezoid(x: ArrayLike<number>, y: ArrayLike<number>): number {
  let s = 0;
  for (let k = 1; k < x.length; k++) s += ((y[k] + y[k - 1]) / 2) * (x[k] - x[k - 1]);
  return s;
}

/** Running trapezoidal integral, same length as x. */
export function cumulative(x: ArrayLike<number>, y: ArrayLike<number>): Float64Array {
  const out = new Float64Array(x.length);
  for (let k = 1; k < x.length; k++) out[k] = out[k - 1] + ((y[k] + y[k - 1]) / 2) * (x[k] - x[k - 1]);
  return out;
}

/** Local maxima at least `minRel` of the global range above the baseline, largest first. */
export function localMaxima(x: ArrayLike<number>, y: ArrayLike<number>, count: number, minRel = 0.05, window = 0): number[] {
  const n = y.length;
  if (n < 3) return [];
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < n; k++) { if (y[k] < lo) lo = y[k]; if (y[k] > hi) hi = y[k]; }
  const w = window || Math.max(2, Math.floor(n / 100));
  const found: number[] = [];
  for (let k = 1; k < n - 1; k++) {
    if (y[k] - lo < (hi - lo) * minRel) continue;
    let isMax = true;
    for (let j = Math.max(0, k - w); j <= Math.min(n - 1, k + w); j++) {
      if (y[j] > y[k] || (y[j] === y[k] && j < k)) { isMax = false; break; }
    }
    if (isMax) found.push(k);
  }
  return found.sort((a, b) => y[b] - y[a]).slice(0, count);
}
