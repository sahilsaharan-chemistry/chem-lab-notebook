import { checkNmr, nmrSentence, nucleusLabel, parseNmr, schematicSpectrum } from "../blocks/nmr.ts";
import { NMR_REFERENCES } from "../chem/nmr-data.ts";
import { renderChart, fmtNum } from "./chart.ts";
import { blockRoot, copyButton, errorBox, hint } from "./dom.ts";

export interface NmrDefaults {
  freq?: number;
  solvent?: string;
  picture?: boolean;
}

/** ```nmr``` — SI sentence, peak table, checks and a schematic spectrum. */
export function renderNmr(source: string, el: HTMLElement, defaults: NmrDefaults = {}): void {
  const root = blockRoot(el, "nmr");
  const spec = parseNmr(source, defaults);
  if (spec.peaks.length === 0) {
    hint(root, `${nucleusLabel(spec.nucleus)} NMR: add one line per signal, \`7.26 | d | 8.4 | 2H | H3\` (shift | multiplicity | J | integral | assignment), or paste a sentence starting with δ.`);
    errorBox(root, spec.messages);
    return;
  }
  const sentence = nmrSentence(spec);
  const si = root.createDiv({ cls: "chem-nb-si" });
  si.createSpan({ text: sentence });
  copyButton(si, "Copy", () => sentence);

  const isProton = /^1H/.test(spec.nucleus);
  const warnPeaks: string[] = [];
  const d = spec.decimals ?? (isProton ? 2 : 1);
  const wrap = root.createDiv({ cls: "chem-nb-table-wrap" });
  const table = wrap.createEl("table", { cls: "chem-nb-table" });
  const hr = table.createEl("thead").createEl("tr");
  const has = {
    mult: spec.peaks.some((p) => p.mult),
    j: spec.peaks.some((p) => p.j.length > 0),
    nH: spec.peaks.some((p) => p.nH !== undefined),
    assign: spec.peaks.some((p) => p.assign || p.errors.length),
  };
  hr.createEl("th", { text: "δ (ppm)", cls: "chem-nb-num" });
  if (has.mult) hr.createEl("th", { text: "Mult." });
  if (has.j) hr.createEl("th", { text: "J (Hz)", cls: "chem-nb-num" });
  if (has.nH) hr.createEl("th", { text: "Int.", cls: "chem-nb-num" });
  if (has.assign) hr.createEl("th", { text: "Assignment" });
  const body = table.createEl("tbody");
  for (const p of spec.peaks) {
    const tr = body.createEl("tr");
    tr.createEl("td", { cls: "chem-nb-num", text: p.shiftLow !== undefined ? `${fmtNum(p.shift, d)}–${fmtNum(p.shiftLow, d)}` : fmtNum(p.shift, d) });
    if (has.mult) tr.createEl("td", { text: p.mult ?? "" });
    if (has.j) tr.createEl("td", { cls: "chem-nb-num", text: p.j.map((j) => j.toFixed(1)).join(", ") });
    if (has.nH) tr.createEl("td", { cls: "chem-nb-num", text: p.nH !== undefined ? `${p.nH}H` : "" });
    if (has.assign) {
      const a = tr.createEl("td", { cls: "chem-nb-notes", text: p.assign ?? "" });
      for (const e of p.errors) a.createDiv({ cls: "chem-nb-row-error", text: e });
    }
  }
  if (!has.assign) for (const p of spec.peaks) if (p.errors.length) warnPeaks.push(...p.errors.map((e) => `${fmtNum(p.shift, d)}: ${e}`));

  const checks = checkNmr(spec);
  const facts: string[] = [];
  if (checks.totalH !== undefined) {
    let t = `Integrals: ${Number.isInteger(checks.totalH) ? checks.totalH : checks.totalH.toFixed(1)}H`;
    if (spec.formulaH !== undefined) t += ` (formula: ${spec.formulaH}H${Math.abs(checks.totalH - spec.formulaH) > 0.01 ? " — check for exchangeable or missing protons" : " ✓"})`;
    facts.push(t);
  }
  if (spec.solventData) {
    const ref = isProton ? spec.solventData.h : /^13C/.test(spec.nucleus) ? spec.solventData.c : [];
    if (ref.length) facts.push(`Reference: residual ${spec.solventData.name} at ${ref.join(", ")} ppm`);
    if (isProton && spec.solventData.water !== undefined) facts.push(`water in ${spec.solventData.name}: ${spec.solventData.water} ppm`);
  } else {
    const nuc = spec.nucleus.replace(/\{.*\}/, "");
    if (NMR_REFERENCES[nuc] && !isProton) facts.push(`Reference: ${NMR_REFERENCES[nuc]}`);
  }
  if (facts.length) root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: facts.join(" · ") });
  const warn: string[] = [...spec.messages, ...warnPeaks, ...checks.multiplicityIssues];
  const seen = new Set<string>();
  for (const s of checks.suspects) {
    const key = `${s.shift}:${s.what}`;
    if (seen.has(key)) continue;
    seen.add(key);
    warn.push(`${fmtNum(s.shift, 2)} ppm is where ${s.what} appears`);
  }

  if (defaults.picture !== false && !/^\s*picture\s*:\s*(false|no|off)/im.test(source)) {
    const pic = schematicSpectrum(spec);
    if (pic.x.length) {
      const fig = root.createDiv({ cls: "chem-nb-nmr-pic" });
      renderChart(fig, [{ label: "schematic", x: pic.x, y: pic.y }], {
        xLabel: `δ (ppm), ${nucleusLabel(spec.nucleus)}`,
        yLabel: "",
        reverseX: true,
        hideYTicks: true,
        height: 230,
        legend: false,
        yDomain: [-0.03, 1.18],
        corner: "schematic, first order",
        tip: (x) => ({ value: `${fmtNum(x, d)} ppm`, sub: "nearest signal in the list" }),
      });
    }
  }
  errorBox(root, warn);
}
