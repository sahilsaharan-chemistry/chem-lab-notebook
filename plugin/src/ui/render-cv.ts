import type { App } from "obsidian";
import { TFile } from "obsidian";
import { currentUnit, findPeaks, parseCvData, parseCvOptions, referencing, type CvOptions, type Peaks } from "../blocks/cv.ts";
import { renderChart, fmtNum, type ChartMarker } from "./chart.ts";
import { blockRoot, errorBox } from "./dom.ts";

interface Trace {
  label: string;
  file: string;
  e: number[]; // plotted potential, V
  i: number[]; // plotted current, display units
  peaks?: Peaks;
}

/** Finds a data file by link text or path, relative to the note. */
export function resolveFile(app: App, link: string, sourcePath: string): TFile | undefined {
  const f = app.metadataCache.getFirstLinkpathDest(link, sourcePath) ?? app.vault.getAbstractFileByPath(link);
  return f instanceof TFile ? f : undefined;
}

async function loadTraces(app: App, opts: CvOptions, sourcePath: string, warnings: string[]): Promise<{ traces: Trace[]; unit: string }> {
  const { offset } = referencing(opts);
  const raw: { label: string; file: string; e: number[]; i: number[]; peaks: boolean }[] = [];
  for (const spec of opts.traces) {
    const file = resolveFile(app, spec.file, sourcePath);
    if (!file) {
      warnings.push(`file not found: ${spec.file}`);
      continue;
    }
    const text = await app.vault.cachedRead(file);
    const data = parseCvData(text, spec);
    for (const w of data.warnings) warnings.push(`${file.name}: ${w}`);
    if (data.e.length < 2) continue;
    const scale = opts.area ? 1 / opts.area : 1;
    raw.push({
      label: spec.label ?? file.basename,
      file: file.path,
      peaks: spec.peaks ?? opts.peaks,
      e: Array.from(data.e, (v) => v + offset),
      i: Array.from(data.i, (v) => v * scale),
    });
  }
  let maxAbs = 0;
  for (const t of raw) for (const v of t.i) maxAbs = Math.max(maxAbs, Math.abs(v));
  const unit = currentUnit(maxAbs, opts.area !== undefined);
  const traces: Trace[] = raw.map((t) => {
    const peaks = t.peaks ? findPeaks(t.e, t.i, opts.convention) : undefined;
    return { label: t.label, file: t.file, e: t.e, i: t.i.map((v) => v * unit.factor), peaks: peaks && { ...peaks, ipa: peaks.ipa * unit.factor, ipc: peaks.ipc * unit.factor } };
  });
  return { traces, unit: unit.label };
}

export async function renderCv(app: App, source: string, el: HTMLElement, sourcePath: string, defaults: { convention?: "IUPAC" | "US" } = {}): Promise<void> {
  const root = blockRoot(el, "cv");
  const opts = parseCvOptions(source);
  if (defaults.convention && !/^\s*convention\s*:/im.test(source)) opts.convention = defaults.convention;
  const warnings = [...opts.errors];
  if (opts.traces.length === 0) {
    errorBox(root, warnings);
    return;
  }
  const { traces, unit } = await loadTraces(app, opts, sourcePath, warnings);
  if (traces.length === 0) {
    errorBox(root, warnings);
    return;
  }
  const ref = referencing(opts);
  const density = opts.area !== undefined;
  const yLabel = `${density ? "j" : "i"} (${unit})`;
  const xLabel = `E (V vs ${ref.label})`;
  const markers: ChartMarker[] = [];
  traces.forEach((t, k) => {
    if (!t.peaks) return;
    markers.push({ x: t.peaks.epa, y: t.peaks.ipa, slot: k }, { x: t.peaks.epc, y: t.peaks.ipc, slot: k });
  });
  renderChart(
    root,
    traces.map((t, k) => ({ label: t.label, x: t.e, y: t.i, slot: k })),
    {
      title: opts.title,
      xLabel,
      yLabel,
      reverseX: opts.convention === "US",
      corner: opts.convention === "US" ? "US convention" : undefined,
      markers,
      tip: (x, y) => ({ value: `${fmtNum(y, 2)} ${unit}`, sub: `${fmtNum(x, 3)} V vs ${ref.label}` }),
    },
  );

  // peak table (also the text view of the key values)
  if (traces.some((t) => t.peaks)) {
    const table = root.createEl("table", { cls: "chem-nb-table chem-nb-peaks" });
    const hr = table.createEl("thead").createEl("tr");
    for (const h of ["", "Epa (V)", "Epc (V)", "E½ (V)", "ΔEp (mV)", `ipa (${unit})`, `ipc (${unit})`, "|ipa/ipc|"]) hr.createEl("th", { text: h, cls: h ? "chem-nb-num" : "" });
    const tb = table.createEl("tbody");
    traces.forEach((t, k) => {
      if (!t.peaks) return;
      const tr = tb.createEl("tr");
      const name = tr.createEl("td");
      name.createSpan({ cls: `chem-nb-key chem-nb-s${(k % 8) + 1}` });
      name.appendText(t.label);
      const p = t.peaks;
      const ratio = p.ipc !== 0 ? Math.abs(p.ipa / p.ipc) : NaN;
      for (const v of [fmtNum(p.epa, 3), fmtNum(p.epc, 3), fmtNum(p.eHalf, 3), (p.dEp * 1000).toFixed(0), fmtNum(p.ipa, 2), fmtNum(p.ipc, 2), Number.isFinite(ratio) ? ratio.toFixed(2) : "—"]) {
        tr.createEl("td", { cls: "chem-nb-num", text: v });
      }
    });
    root.createDiv({
      cls: "chem-nb-muted chem-nb-note",
      text: `Potentials vs ${ref.label}. Peaks are the largest anodic and cathodic currents of each file; E½, ΔEp and the current ratio are meaningful for a single reversible wave (no baseline correction).`,
    });
  }
  root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Data: ${traces.map((t) => t.file).join(", ")}` });
  errorBox(root, warnings);
}
