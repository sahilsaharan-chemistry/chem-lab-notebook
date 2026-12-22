/** Renderers of the calculator blocks: qnmr, electrons, thermo, potential, solution, turnover. */
import { classText, countElectrons, countSummary } from "../blocks/electrons.ts";
import { parsePotentials } from "../blocks/potential.ts";
import { parseQnmr } from "../blocks/qnmr.ts";
import { parseSolutions } from "../blocks/solution.ts";
import { parseThermo } from "../blocks/thermo.ts";
import { parseTurnover } from "../blocks/turnover.ts";
import { formatAmount, formatMass, sig } from "../chem/units.ts";
import { fmtNum } from "./chart.ts";
import { blockRoot, copyButton, errorBox, kvGrid, simpleTable } from "./dom.ts";

export function renderQnmr(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "qnmr");
  const r = parseQnmr(source);
  const std = r.standard;
  if (std) {
    const facts = [`Standard: ${std.name}`];
    if (std.givenMol !== undefined) facts.push(formatAmount(std.givenMol));
    if (std.nH !== undefined && std.integral !== undefined) facts.push(`${std.nH}H, integral ${std.integral}`);
    if (r.aliquotFactor !== 1) facts.push(`aliquot ×${sig(r.aliquotFactor)}`);
    if (r.scaleMol !== undefined) facts.push(`100% = ${formatAmount(r.scaleMol)}`);
    root.createDiv({ cls: "chem-nb-foot" }).createSpan({ text: facts.join(" · ") });
  }
  if (r.products.length) {
    simpleTable(
      root,
      [["Compound", false], ["nH", true], ["Integral", true], ["Amount", true], ["Mass", true], ["NMR yield", true]],
      r.products.map((p) => [
        (td) => {
          td.setText(p.name);
          for (const e of p.errors) td.createDiv({ cls: "chem-nb-row-error", text: e });
        },
        p.nH !== undefined ? `${p.nH}H` : "",
        p.integral !== undefined ? String(p.integral) : "",
        p.mol !== undefined ? formatAmount(p.mol) : "",
        p.mass !== undefined ? formatMass(p.mass) : "",
        (td) => {
          if (p.yieldPct !== undefined) td.createSpan({ cls: "chem-nb-strong", text: `${p.yieldPct.toFixed(0)}%` });
        },
      ]),
    );
    root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "n = n(std) × (I/N) ÷ (I_std/N_std). Use a relaxation delay of at least 5×T₁ for quantitative integrals." });
  }
  errorBox(root, [...(std?.errors ?? []), ...r.messages]);
}

export function renderElectrons(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "electrons");
  const r = countElectrons(source);
  if (r.ligands.length) {
    simpleTable(
      root,
      [["Ligand", false], ["Count", true], ["Type", false], ["Neutral e⁻", true], ["Ionic e⁻", true]],
      r.ligands.map((l) => [
        (td) => {
          td.setText(l.hapto ? `${l.hapto}-${l.name}` : l.name);
          if (l.note) td.createDiv({ cls: "chem-nb-sub", text: l.note });
          if (l.error) td.createDiv({ cls: "chem-nb-row-error", text: l.error });
        },
        String(l.count),
        l.cls ? classText(l.cls) : "?",
        l.neutral !== undefined ? String(l.neutral) : "",
        l.ionic !== undefined ? String(l.ionic) : "",
      ]),
    );
  }
  if (r.electrons !== undefined) {
    const summary = countSummary(r);
    const head = root.createDiv({ cls: "chem-nb-si" });
    head.createSpan({ cls: "chem-nb-strong", text: summary });
    copyButton(head, "Copy", () => summary);
    const verdict = r.electrons === 18 ? "saturated (18-electron rule)" : r.electrons === 16 ? "16 e⁻ (common for square-planar d⁸)" : r.electrons < 18 ? `${18 - r.electrons} e⁻ short of 18` : `${r.electrons - 18} e⁻ over 18`;
    kvGrid(root, [
      ["Metal", `${r.metal}, group ${r.group}: ${r.group} e⁻ (neutral atom)`],
      ["Ligands", `L ${r.L} · X ${r.X}${r.Z ? ` · Z ${r.Z}` : ""} → ${2 * r.L + r.X} e⁻`],
      ["Charge", `${r.charge > 0 ? "+" : ""}${r.charge} (${r.charge > 0 ? "−" : "+"}${Math.abs(r.charge)} e⁻)`],
      ["Count", `${r.electrons} e⁻, ${verdict}`],
      ["Oxidation state", `${r.oxidationState! >= 0 ? "+" : ""}${r.oxidationState} (X + charge)`],
      ["d count", `d${r.dCount}`],
      ["MLX class", `${r.mlx}  ≡  ${r.equivalent}`],
    ]);
  }
  errorBox(root, r.messages);
}

export function renderThermo(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "thermo");
  const r = parseThermo(source);
  if (r.rows.length) {
    simpleTable(
      root,
      [["Input", false], ["Result", false], ["", false]],
      r.rows.map((row) => [
        row.label,
        (td) => {
          if (row.error) td.createDiv({ cls: "chem-nb-row-error", text: row.error });
          else td.createSpan({ cls: "chem-nb-strong", text: row.result });
        },
        (td) => {
          td.addClass("chem-nb-notes");
          for (const d of row.details) td.createDiv({ text: d });
        },
      ]),
    );
    root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `T = ${r.temperature.toFixed(2)} K. Hydricity constants for MeCN from Wiedner et al., Chem. Rev. 2016, 116, 8655; E°(H⁺/H₂) = −0.028 V vs Fc⁺/Fc in MeCN.` });
  }
  errorBox(root, r.messages);
}

export function renderPotential(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "potential");
  const r = parsePotentials(source);
  for (const row of r.rows) {
    if (row.error) {
      errorBox(root, [`${row.input}: ${row.error}`]);
      continue;
    }
    root.createDiv({ cls: "chem-nb-formula-head", text: row.input });
    simpleTable(
      root,
      [["vs", false], ["E (V)", true], ["", false]],
      row.on.map((o) => [o.label, fmtNum(o.value, 3), (td) => { td.addClass("chem-nb-notes"); td.setText(o.note ?? ""); }]),
      "chem-nb-compact",
    );
  }
  if (r.rows.some((x) => !x.error)) {
    root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Aqueous references at 25 °C: SCE +0.241, Ag/AgCl (sat. KCl) +0.197, Ag/AgCl (3 M KCl) +0.210, Hg/HgO (1 M KOH) +0.098 V vs SHE. ${r.fcNote}; conversions across solvents carry junction potentials, so report potentials against Fc⁺/Fc measured in the same cell.` });
  }
  errorBox(root, r.messages);
}

export function renderSolution(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "solution");
  const rows = parseSolutions(source);
  if (rows.length === 0) {
    errorBox(root, ["Add a line such as `10 mL | 0.10 M | TBAPF6`, `1.0 M → 10 mM | 10 mL` or `12.3 mg | 5 mL | C10H8N2`."]);
    return;
  }
  simpleTable(
    root,
    [["", false], ["Do this", false]],
    rows.map((r) => [
      (td) => { td.addClass("chem-nb-notes"); td.setText(r.input); },
      (td) => {
        if (r.error) td.createDiv({ cls: "chem-nb-row-error", text: r.error });
        else {
          td.createDiv({ cls: "chem-nb-strong", text: r.answer ?? "" });
          if (r.working) td.createDiv({ cls: "chem-nb-sub", text: r.working });
        }
      },
    ]),
  );
}

export function renderTurnover(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "turnover");
  const r = parseTurnover(source);
  const facts: string[] = [];
  if (r.catalystMol !== undefined) facts.push(`Catalyst ${formatAmount(r.catalystMol)}`);
  if (r.time !== undefined) facts.push(`time ${sig(r.time / 3600)} h`);
  if (facts.length) root.createDiv({ cls: "chem-nb-foot" }).createSpan({ text: facts.join(" · ") });
  if (r.rows.length) {
    simpleTable(
      root,
      [["Product", false], ["Amount", true], ["TON", true], ["TOF (h⁻¹)", true]],
      r.rows.map((row) => [
        (td) => { td.setText(row.name); if (row.error) td.createDiv({ cls: "chem-nb-row-error", text: row.error }); },
        row.mol !== undefined ? formatAmount(row.mol) : "",
        (td) => { if (row.ton !== undefined) td.createSpan({ cls: "chem-nb-strong", text: sig(row.ton) }); },
        row.tof !== undefined ? sig(row.tof) : "",
      ]),
    );
  }
  errorBox(root, r.messages);
}
