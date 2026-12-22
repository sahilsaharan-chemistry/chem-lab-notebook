/** ```chemref``` — built-in reference tables, all offline. */
import { blockLines, keyValue } from "../blocks/common.ts";
import { classText } from "../blocks/electrons.ts";
import { FC_VS_SCE_MECN, REFERENCES } from "../blocks/potential.ts";
import { ELEMENTS, ELECTRON_MASS, FARADAY, GAS_CONSTANT, type ElementData } from "../chem/elements.ts";
import { H_STATEMENTS, PICTOGRAMS } from "../chem/ghs.ts";
import { LIGANDS } from "../chem/ligands.ts";
import { LIQUIDS } from "../chem/liquids.ts";
import { NMR_IMPURITIES, NMR_REFERENCES, NMR_SOLVENTS } from "../chem/nmr-data.ts";
import { ABBREVIATIONS } from "../chem/formula.ts";
import { blockRoot, errorBox, kvGrid, simpleTable } from "./dom.ts";
import { pictogram } from "./render-hazards.ts";

const TABLES: Record<string, string> = {
  elements: "periodic table (click an element)",
  element: "one element, e.g. `element: Ir`",
  "nmr-solvents": "residual solvent and water signals",
  impurities: "common impurities in CDCl3, CD3CN and C6D6",
  "nmr-references": "reference compounds for other nuclei",
  electrodes: "reference electrode potentials",
  liquids: "densities of common liquids",
  ligands: "ligand classes for electron counting",
  abbreviations: "formula abbreviations the blocks understand",
  ghs: "GHS pictograms and H statements",
  constants: "physical constants used in the calculations",
};

function filterRows<T>(rows: T[], query: string | undefined, text: (r: T) => string): T[] {
  if (!query) return rows;
  const q = query.toLowerCase();
  return rows.filter((r) => text(r).toLowerCase().includes(q));
}

function elementCard(parent: HTMLElement, sym: string, e: ElementData): void {
  parent.empty();
  const head = parent.createDiv({ cls: "chem-nb-formula-head" });
  head.createSpan({ cls: "chem-nb-strong", text: `${sym} · ${e.name}` });
  head.createSpan({ cls: "chem-nb-muted", text: `  Z = ${e.z}` });
  const rows: [string, string][] = [
    ["Atomic weight", `${e.avg} g/mol`],
    ["Most abundant isotope", `${e.iso}${sym}, ${e.mono.toFixed(6)} u`],
    ["Group, period, block", `${e.group || "—"}, ${e.period}, ${e.block}`],
    ["Electron configuration", e.config.replace(/(\d)([spdf])(\d+)/g, "$1$2$3")],
  ];
  if (e.en !== undefined) rows.push(["Electronegativity (Pauling)", String(e.en)]);
  if (e.ox) rows.push(["Oxidation states", e.ox.replace(/\*/g, "") + (e.ox.includes("*") ? `  (common: ${e.ox.split(",").filter((s) => s.includes("*")).map((s) => s.replace("*", "").trim()).join(", ")})` : "")]);
  const natural = e.isotopes.filter(([, a]) => a > 0);
  if (natural.length) rows.push(["Natural isotopes", natural.map(([m, a]) => `${Math.round(m)}${sym} ${(a * 100).toFixed(a < 0.001 ? 4 : 2)}%`).join(", ")]);
  kvGrid(parent, rows);
}

function periodicTable(root: HTMLElement, select?: string): void {
  const grid = root.createDiv({ cls: "chem-nb-ptable" });
  const card = root.createDiv({ cls: "chem-nb-pcard" });
  // IUPAC layout: Lu and Lr in group 3, La–Yb and Ac–No in the two f rows
  const place = (e: ElementData): [number, number] => {
    if (e.z === 71 || e.z === 103) return [e.period, 3];
    if (e.block === "f") return [e.period === 6 ? 9 : 10, e.z - (e.period === 6 ? 57 : 89) + 4];
    return [e.period, e.group];
  };
  for (const [sym, e] of Object.entries(ELEMENTS)) {
    if (sym === "D" || sym === "T" || e.z > 103) continue;
    const [row, col] = place(e);
    const cell = grid.createDiv({ cls: `chem-nb-pel chem-nb-pel-${e.block}`, attr: { title: `${e.name}, ${e.avg}` } });
    cell.style.gridRow = String(row);
    cell.style.gridColumn = String(col);
    cell.createDiv({ cls: "chem-nb-pel-z", text: String(e.z) });
    cell.createDiv({ cls: "chem-nb-pel-sym", text: sym });
    cell.addEventListener("click", () => {
      grid.querySelectorAll(".is-selected").forEach((n) => n.removeClass("is-selected"));
      cell.addClass("is-selected");
      elementCard(card, sym, e);
    });
    if (sym === select) {
      cell.addClass("is-selected");
      elementCard(card, sym, e);
    }
  }
  if (!select) card.createDiv({ cls: "chem-nb-muted", text: "Click an element for its masses, isotopes, configuration and oxidation states." });
}

export function renderChemref(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "chemref");
  let table = "";
  let query: string | undefined;
  let element: string | undefined;
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv?.key === "filter" || kv?.key === "search") query = kv.value;
    else if (kv?.key === "element") {
      table = "element";
      element = kv.value.trim();
    } else if (kv?.key === "table" || kv?.key === "show") table = kv.value.trim().toLowerCase();
    else if (!kv && !table) table = text.trim().toLowerCase();
  }
  if (table === "periodic" || table === "periodic table") table = "elements";
  if (table === "solvents" || table === "nmr") table = "nmr-solvents";
  if (table === "references" || table === "electrode") table = "electrodes";
  if (table === "density" || table === "densities") table = "liquids";
  if (table === "hazards" || table === "h-statements") table = "ghs";

  switch (table) {
    case "elements":
      periodicTable(root, element);
      break;
    case "element": {
      const e = element ? ELEMENTS[element[0].toUpperCase() + element.slice(1).toLowerCase()] : undefined;
      if (!e) errorBox(root, [`no element "${element}"`]);
      else elementCard(root.createDiv(), element![0].toUpperCase() + element!.slice(1).toLowerCase(), e);
      break;
    }
    case "nmr-solvents":
      simpleTable(
        root,
        [["Solvent", false], ["¹H (ppm)", true], ["¹³C (ppm)", true], ["H₂O/HOD (ppm)", true]],
        filterRows(NMR_SOLVENTS, query, (s) => [s.name, ...s.aliases].join(" ")).map((s) => [s.name, s.h.join(", "), s.c.join(", "), s.water !== undefined ? String(s.water) : ""]),
      );
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "Fulmer et al., Organometallics 2010, 29, 2176. Water shifts move with temperature and concentration." });
      break;
    case "impurities":
      simpleTable(
        root,
        [["Impurity", false], ["CDCl₃", true], ["CD₃CN", true], ["C₆D₆", true]],
        filterRows(NMR_IMPURITIES, query, (r) => r.name).map((r) => [r.name, r.shifts.CDCl3 ?? "", r.shifts.CD3CN ?? "", r.shifts.C6D6 ?? ""]),
      );
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "¹H shifts, ppm (Fulmer et al., Organometallics 2010, 29, 2176). The nmr block flags signals that fall within ±0.02 ppm of these." });
      break;
    case "nmr-references":
      simpleTable(root, [["Nucleus", false], ["Reference", false]], Object.entries(NMR_REFERENCES).map(([k, v]) => [k, v]));
      break;
    case "electrodes":
      simpleTable(
        root,
        [["Electrode", false], ["E vs SHE (V)", true], ["E vs SCE (V)", true]],
        REFERENCES.map((r) => [r.label, r.vsShe.toFixed(3), (r.vsShe - 0.241).toFixed(3)]),
      );
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Aqueous, 25 °C. In MeCN, Fc⁺/Fc ≈ +${FC_VS_SCE_MECN.toFixed(2)} V vs SCE (Pavlishchuk & Addison, Inorg. Chim. Acta 2000, 298, 97). RHE = SHE − 0.0592·pH.` });
      break;
    case "liquids":
      simpleTable(
        root,
        [["Liquid", false], ["Formula", false], ["ρ (g/mL, ~20 °C)", true]],
        filterRows(LIQUIDS, query, (l) => [...l.names, l.formula].join(" ")).map((l) => [l.names[0], l.formula, l.density.toFixed(3)]),
      );
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "The reagents and solution blocks use these when a liquid has no density written." });
      break;
    case "ligands":
      simpleTable(
        root,
        [["Ligand", false], ["Class", false], ["Neutral e⁻", true], ["Other modes", false]],
        filterRows(LIGANDS, query, (l) => l.names.join(" ")).map((l) => [
          l.names.slice(0, 3).join(", "),
          classText(l),
          String(2 * l.L + l.X),
          (td) => {
            td.addClass("chem-nb-notes");
            const by = l.by ? Object.entries(l.by).map(([h, c]) => `η${h}: ${classText(c)}`).join("; ") : "";
            td.setText([by, l.note].filter(Boolean).join(" · "));
          },
        ]),
      );
      break;
    case "abbreviations":
      simpleTable(root, [["Abbreviation", false], ["Means", false]], filterRows(Object.entries(ABBREVIATIONS), query, ([k, v]) => `${k} ${v}`).map(([k, v]) => [k, v]));
      break;
    case "ghs": {
      const row = root.createDiv({ cls: "chem-nb-ghs-row" });
      for (const code of Object.keys(PICTOGRAMS)) pictogram(row, code);
      simpleTable(root, [["Code", false], ["Statement", false]], filterRows(Object.entries(H_STATEMENTS), query, ([k, v]) => `${k} ${v}`).map(([k, v]) => [k, v]));
      break;
    }
    case "constants":
      kvGrid(root, [
        ["Faraday constant F", `${FARADAY} C/mol (= 23.061 kcal mol⁻¹ V⁻¹)`],
        ["Gas constant R", `${GAS_CONSTANT} J mol⁻¹ K⁻¹`],
        ["Electron mass", `${ELECTRON_MASS} u`],
        ["RT ln10 / F (25 °C)", "0.05916 V"],
        ["2.303 RT (25 °C)", "1.364 kcal/mol (5.708 kJ/mol) per pK unit"],
        ["Avogadro constant", "6.02214076 × 10²³ mol⁻¹"],
        ["Molar volume of ideal gas", "24.465 L/mol at 25 °C, 1 atm"],
        ["E°(H⁺/H₂) in MeCN", "−0.028 V vs Fc⁺/Fc (Roberts & Bullock, Inorg. Chem. 2013, 52, 3823)"],
        ["Hydricity in MeCN", "ΔG°H⁻ = 1.364·pKa + 46.1·E° + 79.6 kcal/mol (E° vs Fc⁺/Fc); ΔG°(H⁺ + H⁻ → H₂) = −76.0"],
      ]);
      break;
    default: {
      root.createDiv({ cls: "chem-nb-muted", text: "Write one of these on the first line:" });
      simpleTable(root, [["Table", false], ["Shows", false]], Object.entries(TABLES).map(([k, v]) => [k, v]));
    }
  }
}
