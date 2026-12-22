/**
 * The ```calibration``` block: a straight-line calibration (GC, HPLC, UV-vis, NMR)
 * and the unknowns read off it.
 *
 *   x: H2 (µmol)
 *   y: peak area
 *   0.5 | 1020
 *   1.0 | 2050
 *   2.0 | 4120
 *   unknown: headspace, run 1 | 3010
 *   origin: false              (true forces the line through zero)
 *
 * Pure logic.
 */
import { linearFit, type LinearFit } from "../chem/stats.ts";
import { blockLines, cells, isSeparatorRow, keyValue, num, truthy } from "./common.ts";

export interface Calibration {
  xLabel: string;
  yLabel: string;
  x: number[];
  y: number[];
  fit?: LinearFit;
  unknowns: { label: string; y: number; x?: number; outside: boolean }[];
  messages: string[];
}

export function parseCalibration(source: string): Calibration {
  const cal: Calibration = { xLabel: "x", yLabel: "y", x: [], y: [], unknowns: [], messages: [] };
  let origin = false;
  const unknowns: { label: string; y: number }[] = [];
  for (const { text } of blockLines(source)) {
    if (isSeparatorRow(text)) continue;
    const kv = keyValue(text);
    if (kv && !/^\d/.test(text)) {
      if (kv.key === "x" || kv.key === "x_label") cal.xLabel = kv.value;
      else if (kv.key === "y" || kv.key === "y_label") cal.yLabel = kv.value;
      else if (kv.key === "origin" || kv.key === "through_origin" || kv.key === "zero") origin = truthy(kv.value);
      else if (kv.key === "unknown" || kv.key === "sample") {
        const parts = cells(kv.value);
        const yv = num(parts[parts.length - 1]);
        if (yv === undefined) cal.messages.push(`unknown "${kv.value}" needs a signal value at the end, e.g. sample A | 3010`);
        else unknowns.push({ label: parts.length > 1 ? parts.slice(0, -1).join(" ") : `y = ${parts[0]}`, y: yv });
      } else cal.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text.includes("|") ? text : text.replace(/[,;\t]|\s+/g, "|"));
    const a = num(parts[0]);
    const b = num(parts[1]);
    if (a === undefined || b === undefined) {
      if (cal.x.length === 0 && parts.length >= 2) {
        // header row of a Markdown table
        cal.xLabel = parts[0];
        cal.yLabel = parts[1];
      } else cal.messages.push(`could not read "${text}" as x | y`);
      continue;
    }
    cal.x.push(a);
    cal.y.push(b);
  }
  cal.fit = linearFit(cal.x, cal.y, origin);
  if (!cal.fit) {
    cal.messages.push(cal.x.length < 2 ? "Add at least two calibration points (x | y)." : "The x values are all the same.");
    return cal;
  }
  const xmin = Math.min(...cal.x);
  const xmax = Math.max(...cal.x);
  for (const u of unknowns) {
    const xv = cal.fit.slope === 0 ? undefined : (u.y - cal.fit.intercept) / cal.fit.slope;
    cal.unknowns.push({ ...u, x: xv, outside: xv !== undefined && (xv < xmin || xv > xmax) });
  }
  return cal;
}
