/**
 * Options of the data-file blocks that plot one or more traces:
 *
 * ```ca``` (chronoamperometry / controlled-potential electrolysis): current against
 * time with the charge passed.
 *   file: Data/EX-003 CPE.txt
 *   substrate: 0.10 mmol | 2 e      (optional: electrons passed per substrate)
 *
 * ```plot``` (UV-vis, IR, GC, fluorescence, anything x–y):
 *   file: Data/uvvis.csv           (each file: starts a trace; or rows of numbers under data:)
 *   label: complex 1
 *   x: 1 | y: 2                    (column number or header name)
 *   xlabel: Wavelength (nm)
 *   ylabel: Absorbance
 *   reverse: true                  (IR, NMR)
 *   normalize: true | offset: 0.2  (stack traces)
 *   xmin: 250 | xmax: 800
 *   peaks: 3                       (label the three largest maxima)
 *   kind: line                     (scatter, stick)
 *   conc: 50 µM | path: 1 cm       (molar absorptivity at the labeled peaks)
 *
 * Pure logic.
 */
import { parseElectrons, parseQuantity } from "../chem/units.ts";
import { blockLines, cells, keyValue, num, truthy } from "./common.ts";

export interface SeriesSpec {
  file?: string;
  label?: string;
  x?: string;
  y?: string;
  /** Inline data rows. */
  data: string[];
  xUnit?: string;
  yUnit?: string;
  scale?: number;
}

export interface SeriesOptions {
  traces: SeriesSpec[];
  title?: string;
  xLabel?: string;
  yLabel?: string;
  reverse: boolean;
  normalize: boolean;
  offset: number;
  xmin?: number;
  xmax?: number;
  peaks: number;
  kind: "line" | "scatter" | "stick";
  /** mol/L and cm, for ε. */
  conc?: number;
  path?: number;
  substrateMol?: number;
  substrateElectrons?: number;
  logY: boolean;
  messages: string[];
}

export function parseSeriesOptions(source: string, needFile = true): SeriesOptions {
  const o: SeriesOptions = { traces: [], reverse: false, normalize: false, offset: 0, peaks: 0, kind: "line", logY: false, messages: [] };
  let current: SeriesSpec | undefined;
  let inData = false;
  const defaults: Partial<SeriesSpec> = {};
  for (const { text } of blockLines(source)) {
    // several options on one line: "x: 1 | y: 2"
    const items = text.includes("|") && /^\s*[A-Za-z_]+\s*:/.test(text) && cells(text).every((c) => /^[A-Za-z_ ]+\s*:/.test(c)) ? cells(text) : [text];
    for (const item of items) {
      const kv = keyValue(item);
      if (!kv) {
        if (inData && current) current.data.push(item);
        else o.messages.push(`could not read "${item}" (expected key: value)`);
        continue;
      }
      inData = false;
      const v = kv.value.replace(/^\[\[(.*)\]\]$/, "$1");
      const target = current ?? defaults;
      switch (kv.key) {
        case "file":
          current = { ...defaults, file: v, data: [] };
          o.traces.push(current);
          break;
        case "data":
          current = { ...defaults, data: v ? [v] : [] };
          o.traces.push(current);
          inData = true;
          break;
        case "label":
        case "name":
          if (current) current.label = v;
          else o.messages.push("label: goes after its file: line");
          break;
        case "x":
        case "y":
          target[kv.key] = v;
          break;
        case "x_unit":
          target.xUnit = v;
          break;
        case "y_unit":
          target.yUnit = v;
          break;
        case "scale":
        case "multiply": {
          const s = num(v);
          if (s === undefined) o.messages.push(`scale "${v}" should be a number`);
          else target.scale = s;
          break;
        }
        case "title":
          o.title = v;
          break;
        case "xlabel":
        case "x_label":
          o.xLabel = v;
          break;
        case "ylabel":
        case "y_label":
          o.yLabel = v;
          break;
        case "reverse":
        case "reverse_x":
          o.reverse = truthy(v);
          break;
        case "normalize":
        case "normalise":
          o.normalize = truthy(v);
          break;
        case "offset":
        case "stack":
          o.offset = num(v) ?? 0;
          break;
        case "xmin":
          o.xmin = num(v);
          break;
        case "xmax":
          o.xmax = num(v);
          break;
        case "peaks":
          o.peaks = truthy(v) ? 1 : Math.max(0, Math.min(20, Math.round(num(v) ?? 0)));
          break;
        case "kind":
        case "type":
          if (/scatter|points?/i.test(v)) o.kind = "scatter";
          else if (/stick|bar/i.test(v)) o.kind = "stick";
          else o.kind = "line";
          break;
        case "log":
        case "log_y":
          o.logY = truthy(v);
          break;
        case "conc":
        case "concentration": {
          const q = parseQuantity(v, ["molarity"]);
          if (q) o.conc = q.value;
          else o.messages.push(`conc "${v}" should be like 50 µM`);
          break;
        }
        case "path":
        case "pathlength":
        case "path_length": {
          const m = /^(\d*\.?\d+)\s*(cm|mm)?$/.exec(v);
          if (m) o.path = parseFloat(m[1]) / (m[2] === "mm" ? 10 : 1);
          else o.messages.push(`path "${v}" should be like 1 cm`);
          break;
        }
        case "substrate": {
          const parts = cells(v);
          const q = parseQuantity(parts[0], ["amount"]);
          if (q) o.substrateMol = q.value;
          else o.messages.push(`substrate "${parts[0]}" should be an amount such as 0.10 mmol`);
          for (const p of parts.slice(1)) {
            const n = parseElectrons(p);
            if (n !== undefined) o.substrateElectrons = n;
          }
          break;
        }
        default:
          o.messages.push(`unknown option "${kv.key}"`);
      }
    }
  }
  if (needFile && o.traces.length === 0) o.messages.push("Add a data file: `file: Data/my-data.csv` (or `data:` and rows of numbers).");
  return o;
}
