/** Renderers of the plotting blocks: calibration, scanrate, ca, plot. */
import type { App } from "obsidian";
import { parseCalibration } from "../blocks/calibration.ts";
import { chargeFactor, currentFactor, inlineColumns, parseColumns, timeFactor } from "../blocks/data.ts";
import { parseScanRates } from "../blocks/randles.ts";
import { parseSeriesOptions } from "../blocks/series.ts";
import { FARADAY } from "../chem/elements.ts";
import { cumulative, localMaxima, trapezoid } from "../chem/stats.ts";
import { formatAmount, formatCharge, sig } from "../chem/units.ts";
import { currentUnit } from "../blocks/cv.ts";
import { fmtNum, renderChart, type ChartMarker, type ChartSeries } from "./chart.ts";
import { blockRoot, copyButton, errorBox, hint, kvGrid, simpleTable } from "./dom.ts";
import { resolveFile } from "./render-cv.ts";

const sci = (v: number) => (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-2 && v !== 0) ? v.toExponential(3) : sig(v, 4));

export function renderCalibration(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "calibration");
  const c = parseCalibration(source);
  if (c.x.length === 0) {
    hint(root, `Calibration: add standards as \`x | y\` lines (${c.xLabel} | ${c.yLabel}), then \`unknown: name | y\`.`);
    return;
  }
  if (c.fit) {
    const f = c.fit;
    const xs = [Math.min(0, ...c.x), Math.max(...c.x, ...c.unknowns.map((u) => u.x ?? -Infinity))];
    const eq = `y = ${sci(f.slope)}·x${f.throughOrigin ? "" : ` ${f.intercept >= 0 ? "+" : "−"} ${sci(Math.abs(f.intercept))}`}`;
    const head = root.createDiv({ cls: "chem-nb-si" });
    head.createSpan({ cls: "chem-nb-strong", text: `${eq}   R² = ${f.r2.toFixed(4)}` });
    copyButton(head, "Copy", () => `${eq}, R² = ${f.r2.toFixed(4)} (n = ${f.n})`);
    const markers: ChartMarker[] = c.unknowns.filter((u) => u.x !== undefined).map((u) => ({ x: u.x!, y: u.y, slot: 1, ring: true, label: u.label }));
    renderChart(
      root,
      [
        { label: "standards", x: c.x, y: c.y, kind: "scatter", slot: 0 },
        { label: "fit", x: xs, y: xs.map((x) => f.slope * x + f.intercept), slot: 0, quiet: true, dashed: true },
      ],
      { xLabel: c.xLabel, yLabel: c.yLabel, markers, legend: false, height: 320 },
    );
    const stats: [string, string][] = [
      ["Slope", `${sci(f.slope)}${Number.isFinite(f.seSlope) ? ` ± ${sci(f.seSlope)}` : ""}`],
      ["Intercept", f.throughOrigin ? "0 (forced)" : `${sci(f.intercept)}${Number.isFinite(f.seIntercept) ? ` ± ${sci(f.seIntercept)}` : ""}`],
      ["Points", String(f.n)],
    ];
    kvGrid(root, stats);
    if (c.unknowns.length) {
      simpleTable(
        root,
        [["Sample", false], [c.yLabel, true], [c.xLabel, true]],
        c.unknowns.map((u) => [u.label, String(u.y), (td) => {
          td.createSpan({ cls: "chem-nb-strong", text: u.x !== undefined ? sig(u.x, 4) : "—" });
          if (u.outside) td.createSpan({ cls: "chem-nb-flag", text: " outside the standards" });
        }]),
      );
    }
  }
  errorBox(root, c.messages);
}

export function renderScanRate(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "scanrate");
  const r = parseScanRates(source);
  if (r.series.length === 0 && r.v.length === 0) {
    hint(root, "Scan-rate study: add one row per scan rate under the header, e.g. `100 | 20.4 | -19.8` (mV/s | µA | µA).");
    return;
  }
  if (r.series.length) {
    const sqrtV = r.v.map(Math.sqrt);
    let maxAbs = 0;
    for (const s of r.series) for (const v of s.ip) if (Number.isFinite(v)) maxAbs = Math.max(maxAbs, Math.abs(v));
    const unit = currentUnit(maxAbs, false);
    const series: ChartSeries[] = [];
    r.series.forEach((s, k) => {
      series.push({ label: s.label, x: sqrtV, y: s.ip.map((v) => v * unit.factor), kind: "scatter", slot: k });
      if (s.fit) {
        const xs = [0, Math.max(...sqrtV)];
        series.push({ label: `${s.label} fit`, x: xs, y: xs.map((x) => (s.fit!.slope * x + s.fit!.intercept) * unit.factor), slot: k, quiet: true, dashed: true });
      }
    });
    renderChart(root, series, { xLabel: "v^½ ((V/s)^½)", yLabel: `ip (${unit.label})`, height: 320 });
    simpleTable(
      root,
      [["", false], ["Slope (A/(V/s)^½)", true], ["R²", true], ["log–log slope", true], ["D (cm²/s)", true]],
      r.series.map((s, k) => [
        (td) => { td.createSpan({ cls: `chem-nb-key chem-nb-s${(k % 8) + 1}` }); td.appendText(s.label); },
        s.fit ? s.fit.slope.toExponential(3) : "",
        s.fit ? s.fit.r2.toFixed(4) : "",
        s.logFit ? s.logFit.slope.toFixed(2) : "",
        (td) => { if (s.D !== undefined) td.createSpan({ cls: "chem-nb-strong", text: s.D.toExponential(2) }); },
      ]),
    );
    root.createDiv({
      cls: "chem-nb-muted chem-nb-note",
      text: `Randles–Ševčík, ${r.temperature.toFixed(0)} K, n = ${r.n}${r.area ? `, A = ${r.area} cm²` : ""}${r.conc ? `, C = ${sig(r.conc * 1e6)} mM` : ""}${r.origin ? ", fit through the origin" : ""}. A log–log slope near 0.5 means a freely diffusing species; near 1, one adsorbed on the electrode.`,
    });
  }
  errorBox(root, r.messages);
}

export async function renderCa(app: App, source: string, el: HTMLElement, sourcePath: string): Promise<void> {
  const root = blockRoot(el, "ca");
  const o = parseSeriesOptions(source);
  const warnings = [...o.messages];
  const spec = o.traces[0];
  if (!spec) {
    errorBox(root, warnings);
    return;
  }
  let x: number[], y: number[], xHeader: string | undefined, yHeader: string | undefined;
  if (spec.file) {
    const file = resolveFile(app, spec.file, sourcePath);
    if (!file) {
      errorBox(root, [...warnings, `file not found: ${spec.file}`]);
      return;
    }
    const cols = parseColumns(await app.vault.cachedRead(file), spec.x ?? "time", spec.y ?? "current");
    warnings.push(...cols.warnings.filter((w) => !/not found; using column/.test(w)).map((w) => `${file.name}: ${w}`));
    ({ x, y, xHeader, yHeader } = cols);
  } else ({ x, y } = inlineColumns(spec.data));
  if (x.length < 2) {
    errorBox(root, [...warnings, "need at least two time–current points"]);
    return;
  }
  const tf = timeFactor(spec.xUnit) ?? timeFactor(xHeader) ?? 1;
  let cf = currentFactor(spec.yUnit) ?? currentFactor(yHeader);
  if (cf === undefined) {
    // a charge column instead of current?
    const qf = chargeFactor(yHeader);
    if (qf !== undefined) warnings.push("the y column looks like charge; pick the current column with y:");
    cf = 1;
    if (!spec.yUnit) warnings.push("current unit not in the header; assuming A (set y_unit: mA if needed)");
  }
  const t = x.map((v) => v * tf);
  const i = y.map((v) => v * cf! * (spec.scale ?? 1));
  const q = cumulative(t, i);
  const Q = trapezoid(t, i);
  const duration = t[t.length - 1] - t[0];
  let maxAbs = 0;
  for (const v of i) maxAbs = Math.max(maxAbs, Math.abs(v));
  const unit = currentUnit(maxAbs, false);
  const useMin = duration > 600;
  const tPlot = t.map((v) => (useMin ? (v - t[0]) / 60 : v - t[0]));
  renderChart(root, [{ label: spec.label ?? "current", x: tPlot, y: i.map((v) => v * unit.factor) }], {
    title: o.title,
    xLabel: `t (${useMin ? "min" : "s"})`,
    yLabel: `i (${unit.label})`,
    height: 300,
    legend: false,
  });
  const qMax = Math.max(...q.map(Math.abs));
  const qUnit = qMax >= 1 ? { f: 1, l: "C" } : { f: 1e3, l: "mC" };
  renderChart(root, [{ label: "charge", x: tPlot, y: Array.from(q, (v) => Math.abs(v) * qUnit.f), slot: 1 }], {
    xLabel: `t (${useMin ? "min" : "s"})`,
    yLabel: `|Q| (${qUnit.l})`,
    height: 220,
    legend: false,
  });
  const rows: [string, string][] = [
    ["Charge passed", `${formatCharge(Math.abs(Q))}${Q < 0 ? " (reductive)" : ""}`],
    ["Electrons", formatAmount(Math.abs(Q) / FARADAY)],
    ["Duration", useMin ? `${sig(duration / 60)} min` : `${sig(duration)} s`],
    ["Mean current", `${fmtNum((Q / duration) * unit.factor, 2)} ${unit.label}`],
  ];
  if (o.substrateMol !== undefined) {
    const perSub = Math.abs(Q) / FARADAY / o.substrateMol;
    rows.push(["Per substrate", `${sig(perSub)} F/mol${o.substrateElectrons ? ` (${sig((100 * perSub) / o.substrateElectrons)}% of the ${o.substrateElectrons} e⁻ needed)` : ""}`]);
  }
  kvGrid(root, rows);
  if (spec.file) root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Data: ${spec.file}. Charge by the trapezoid rule; put \`file: ${spec.file}\` in a faradaic block to use it there.` });
  errorBox(root, warnings);
}

export async function renderPlot(app: App, source: string, el: HTMLElement, sourcePath: string): Promise<void> {
  const root = blockRoot(el, "plot");
  const o = parseSeriesOptions(source);
  const warnings = [...o.messages];
  const series: ChartSeries[] = [];
  const peakRows: { label: string; slot: number; x: number; y: number }[] = [];
  const markers: ChartMarker[] = [];
  let k = 0;
  let headerX: string | undefined, headerY: string | undefined;
  for (const spec of o.traces) {
    let x: number[], y: number[];
    let label = spec.label;
    if (spec.file) {
      const file = resolveFile(app, spec.file, sourcePath);
      if (!file) {
        warnings.push(`file not found: ${spec.file}`);
        continue;
      }
      const cols = parseColumns(await app.vault.cachedRead(file), spec.x, spec.y);
      warnings.push(...cols.warnings.map((w) => `${file.name}: ${w}`));
      ({ x, y } = cols);
      headerX ??= cols.xHeader;
      headerY ??= cols.yHeader;
      label ??= file.basename;
    } else {
      ({ x, y } = inlineColumns(spec.data));
      label ??= `series ${k + 1}`;
    }
    if (x.length === 0) continue;
    if (spec.scale !== undefined) y = y.map((v) => v * spec.scale!);
    if (o.xmin !== undefined || o.xmax !== undefined) {
      const keep = x.map((v) => (o.xmin === undefined || v >= o.xmin) && (o.xmax === undefined || v <= o.xmax));
      x = x.filter((_, j) => keep[j]);
      y = y.filter((_, j) => keep[j]);
    }
    if (o.normalize && y.length) {
      const max = Math.max(...y.map(Math.abs)) || 1;
      y = y.map((v) => v / max);
    }
    if (o.offset) y = y.map((v) => v + k * o.offset);
    series.push({ label, x, y, slot: k, kind: o.kind });
    if (o.peaks > 0) {
      for (const j of localMaxima(x, y, o.peaks)) {
        peakRows.push({ label, slot: k, x: x[j], y: y[j] });
        markers.push({ x: x[j], y: y[j], slot: k, label: sig(x[j], 4) });
      }
    }
    k++;
  }
  if (series.length === 0) {
    errorBox(root, warnings);
    return;
  }
  renderChart(root, series, {
    title: o.title,
    xLabel: o.xLabel ?? headerX ?? "x",
    yLabel: o.yLabel ?? (o.normalize ? "normalized" : headerY ?? "y"),
    reverseX: o.reverse,
    markers,
    zeroLine: false,
  });
  if (peakRows.length) {
    const eps = o.conc && o.path && !o.normalize && !o.offset;
    simpleTable(
      root,
      [["", false], [o.xLabel ?? headerX ?? "x", true], [o.yLabel ?? headerY ?? "y", true], ...(eps ? ([["ε (M⁻¹ cm⁻¹)", true]] as [string, boolean][]) : [])],
      peakRows.map((p) => [
        (td) => { td.createSpan({ cls: `chem-nb-key chem-nb-s${(p.slot % 8) + 1}` }); td.appendText(p.label); },
        sig(p.x, 4),
        sig(p.y, 3),
        ...(eps ? [Number((p.y / (o.conc! * o.path!)).toPrecision(3)).toLocaleString("en-US")] : []),
      ]),
    );
    if (eps) root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `ε = A/(c·l) with c = ${sig(o.conc! * 1e6)} µM, l = ${o.path} cm.` });
  }
  errorBox(root, warnings);
}
