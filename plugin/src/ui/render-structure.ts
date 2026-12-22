/** ```smiles``` (structures) and ```scheme``` (reaction schemes), drawn by the bundled RDKit. */
import { TFile, type App } from "obsidian";
import { blockLines, cells, keyValue, num } from "../blocks/common.ts";
import { formatMolarMass } from "../chem/units.ts";
import { appendFormula, blockRoot, copyButton, errorBox, hint, kvGrid } from "./dom.ts";
import { drawMol, getRdkit, molInfo, readMol, type RDKit } from "./rdkit.ts";
import { resolveFile } from "./render-cv.ts";

interface StructureContext {
  app: App;
  pluginDir: string;
  sourcePath: string;
}

function loadingNote(root: HTMLElement): HTMLElement {
  return root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "Drawing with RDKit…" });
}

/** ```smiles``` — one structure per line ("SMILES | label"), a molfile via file:, or the note's smiles property. */
export async function renderSmiles(source: string, el: HTMLElement, ctx: StructureContext): Promise<void> {
  const root = blockRoot(el, "smiles");
  const wait = loadingNote(root);
  let rd: RDKit;
  try {
    rd = await getRdkit(ctx.app, ctx.pluginDir);
  } catch (e) {
    wait.remove();
    errorBox(root, [`Could not load RDKit from the plugin folder: ${(e as Error).message}`]);
    return;
  }
  wait.remove();
  const items: { input: string; label?: string }[] = [];
  const messages: string[] = [];
  let width = 320, height = 220, highlight: string | undefined, details = true;
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && ["width", "height", "highlight", "file", "details", "name", "label", "smiles"].includes(kv.key)) {
      if (kv.key === "width") width = num(kv.value) ?? width;
      else if (kv.key === "height") height = num(kv.value) ?? height;
      else if (kv.key === "highlight") highlight = kv.value;
      else if (kv.key === "details") details = !/^(false|no|off)$/i.test(kv.value);
      else if (kv.key === "name" || kv.key === "label") {
        if (items.length) items[items.length - 1].label = kv.value;
      } else if (kv.key === "smiles") items.push({ input: kv.value });
      else {
        const link = kv.value.replace(/^\[\[(.*)\]\]$/, "$1");
        const file = resolveFile(ctx.app, link, ctx.sourcePath);
        if (!file) messages.push(`file not found: ${link}`);
        else {
          const text2 = await ctx.app.vault.cachedRead(file);
          const records = text2.split(/^\$\$\$\$\s*$/m).filter((r) => r.trim());
          for (const r of /\.smi$/i.test(file.name) ? text2.split(/\r?\n/).filter(Boolean) : records) items.push({ input: r, label: file.basename });
        }
      }
      continue;
    }
    const parts = cells(text);
    items.push({ input: parts[0], label: parts[1] });
  }
  if (items.length === 0) {
    const file = ctx.app.vault.getAbstractFileByPath(ctx.sourcePath);
    const fm = file instanceof TFile ? ctx.app.metadataCache.getFileCache(file)?.frontmatter : undefined;
    if (typeof fm?.smiles === "string" && fm.smiles.trim()) items.push({ input: fm.smiles.trim() });
  }
  if (items.length === 0) {
    hint(root, "Structure: write a SMILES string, e.g. `CC(=O)c1ccccc1`, or `file: Data/structure.mol`, or fill the note's `smiles` property.");
    errorBox(root, messages);
    return;
  }
  const q = highlight ? rd.get_qmol(highlight) : null;
  if (highlight && !q) messages.push(`highlight: "${highlight}" is not valid SMARTS`);
  const grid = root.createDiv({ cls: items.length > 1 ? "chem-nb-mol-grid" : "" });
  for (const item of items) {
    const card = grid.createDiv({ cls: "chem-nb-mol-card" });
    let mol;
    try {
      mol = readMol(rd, item.input);
    } catch (e) {
      errorBox(card, [(e as Error).message]);
      continue;
    }
    try {
      let hl: { atoms: number[]; bonds: number[] } | undefined;
      if (q) {
        const m = JSON.parse(mol.get_substruct_match(q)) as { atoms?: number[]; bonds?: number[] };
        if (m.atoms?.length) hl = { atoms: m.atoms, bonds: m.bonds ?? [] };
      }
      drawMol(card, mol, { width, height, highlight: hl });
      if (item.label) card.createDiv({ cls: "chem-nb-mol-label", text: item.label });
      if (details) {
        const info = molInfo(rd, mol);
        kvGrid(card, [
          ["Formula", (c) => appendFormula(c, info.formula)],
          ["MW", `${formatMolarMass(info.mw)} g/mol`],
          ["Exact mass", info.exact.toFixed(4)],
          ...(info.inchikey ? ([["InChIKey", info.inchikey]] as [string, string][]) : []),
        ]);
        const foot = card.createDiv({ cls: "chem-nb-foot" });
        foot.createSpan({ cls: "chem-nb-muted chem-nb-smiles-text", text: info.smiles });
        copyButton(foot, "SMILES", () => info.smiles);
        if (info.inchi) copyButton(foot, "InChI", () => info.inchi!);
        copyButton(foot, "Molfile", () => mol!.get_molblock());
      }
    } finally {
      mol.delete();
    }
  }
  q?.delete();
  errorBox(root, messages);
}

/**
 * ```scheme``` — a reaction scheme:
 *   CC(=O)c1ccccc1 >> CC(O)c1ccccc1
 *   above: [Cp*Ir(bpy)Cl]Cl (5 mol%)
 *   below: TFA, MeCN, −1.6 V vs Fc⁺/Fc
 *   labels: 1 | 2
 *   -> OC(c1ccccc1)C | next step reagents | 95%     (more steps)
 * Separate molecules with " + " (spaces around it); a "." keeps fragments in one drawing.
 */
export async function renderScheme(source: string, el: HTMLElement, ctx: StructureContext): Promise<void> {
  const root = blockRoot(el, "scheme");
  const wait = loadingNote(root);
  let rd: RDKit;
  try {
    rd = await getRdkit(ctx.app, ctx.pluginDir);
  } catch (e) {
    wait.remove();
    errorBox(root, [`Could not load RDKit from the plugin folder: ${(e as Error).message}`]);
    return;
  }
  wait.remove();
  const messages: string[] = [];
  type Step = { reactants: string[]; products: string[]; above?: string; below?: string };
  const steps: Step[] = [];
  let labels: string[] = [];
  let title: string | undefined;
  let size = 150;
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && ["above", "below", "conditions", "labels", "title", "size", "yield"].includes(kv.key)) {
      const last = steps[steps.length - 1];
      if (kv.key === "labels") labels = cells(kv.value);
      else if (kv.key === "title") title = kv.value;
      else if (kv.key === "size") size = num(kv.value) ?? size;
      else if (!last) messages.push(`${kv.key}: goes after the reaction line`);
      else if (kv.key === "above" || kv.key === "conditions") last.above = kv.value;
      else if (kv.key === "yield") last.below = [last.below, kv.value].filter(Boolean).join(", ");
      else last.below = kv.value;
      continue;
    }
    const arrow = /^(?:->|→|>>)\s*(.+)$/.exec(text);
    if (arrow) {
      const parts = cells(arrow[1]);
      const prev = steps[steps.length - 1];
      if (!prev) {
        messages.push("a step line (-> ...) needs a starting material line before it");
        continue;
      }
      steps.push({ reactants: [], products: parts[0].split(/\s+\+\s+/).filter(Boolean), above: parts[1], below: parts[2] });
      continue;
    }
    const parts = cells(text);
    const rxn = parts[0];
    if (rxn.includes(">>") || /^[^>]+>[^>]*>[^>]+$/.test(rxn)) {
      const [lhs, mid, rhs] = rxn.includes(">>") ? [rxn.split(">>")[0], "", rxn.split(">>")[1]] : rxn.split(">");
      steps.push({ reactants: lhs.split(/\s+\+\s+/).filter(Boolean), products: rhs.split(/\s+\+\s+/).filter(Boolean), above: parts[1] ?? (mid || undefined), below: parts[2] });
    } else {
      steps.push({ reactants: [rxn], products: [], above: parts[1], below: parts[2] });
    }
  }
  if (steps.length === 0) {
    errorBox(root, ["Write a reaction as `reactant SMILES >> product SMILES`, then `above:` and `below:` for the conditions.", ...messages]);
    return;
  }
  if (title) root.createDiv({ cls: "chem-nb-cv-title", text: title });
  const row = root.createDiv({ cls: "chem-nb-scheme" });
  let n = 0;
  const molecule = (smi: string) => {
    const cell = row.createDiv({ cls: "chem-nb-scheme-mol" });
    try {
      const mol = readMol(rd, smi);
      drawMol(cell, mol, { width: size * 1.4, height: size });
      mol.delete();
    } catch (e) {
      cell.createDiv({ cls: "chem-nb-row-error", text: (e as Error).message });
    }
    const label = labels[n++];
    if (label) cell.createDiv({ cls: "chem-nb-mol-label chem-nb-strong", text: label });
  };
  const arrow = (above?: string, below?: string) => {
    const a = row.createDiv({ cls: "chem-nb-scheme-arrow" });
    a.createDiv({ cls: "chem-nb-scheme-cond", text: above ?? "" });
    a.createDiv({ cls: "chem-nb-scheme-line" });
    a.createDiv({ cls: "chem-nb-scheme-cond", text: below ?? "" });
  };
  steps.forEach((s, k) => {
    if (k === 0) s.reactants.forEach((r, i) => { if (i) row.createDiv({ cls: "chem-nb-scheme-plus", text: "+" }); molecule(r); });
    if (s.products.length || k > 0) {
      arrow(s.above, s.below);
      s.products.forEach((p, i) => { if (i) row.createDiv({ cls: "chem-nb-scheme-plus", text: "+" }); molecule(p); });
    }
  });
  errorBox(root, messages);
}
