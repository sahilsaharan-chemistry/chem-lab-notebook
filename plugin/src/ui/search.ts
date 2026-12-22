/** Structure search (RDKit) and m/z matching over the compound notes. */
import { App, Modal, Setting, type TFile } from "obsidian";
import { matchMass, type MassCandidate } from "../chem/massmatch.ts";
import { tanimoto } from "../chem/molecule.ts";
import { appendFormula, simpleTable } from "./dom.ts";
import { drawMol, getRdkit, type RDKit } from "./rdkit.ts";

export interface NoteWith {
  file: TFile;
  name: string;
  value: string;
}

type Mode = "substructure" | "similarity" | "exact";

export class StructureSearchModal extends Modal {
  private query = "";
  private mode: Mode = "substructure";
  private results!: HTMLElement;
  private pluginDir: string;
  private notes: () => NoteWith[];

  constructor(app: App, pluginDir: string, notes: () => NoteWith[]) {
    super(app);
    this.pluginDir = pluginDir;
    this.notes = notes;
  }

  onOpen(): void {
    this.setTitle("Structure search");
    this.modalEl.addClass("chem-nb-search-modal");
    const { contentEl } = this;
    contentEl.createDiv({ cls: "chem-nb-muted", text: "Searches every note with a smiles property (compound notes, products). Runs locally with the bundled RDKit." });
    new Setting(contentEl).setName("SMILES or SMARTS").addText((t) => {
      t.setPlaceholder("e.g. c1ccncc1-c1ccccn1 or [Ir]").onChange((v) => (this.query = v.trim()));
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          void this.run();
        }
      });
      window.setTimeout(() => t.inputEl.focus(), 0);
    });
    new Setting(contentEl).setName("Match").addDropdown((d) =>
      d
        .addOptions({ substructure: "contains this substructure", similarity: "similar (Morgan fingerprint, Tanimoto)", exact: "same molecule" })
        .setValue(this.mode)
        .onChange((v) => (this.mode = v as Mode)),
    );
    new Setting(contentEl).addButton((b) => b.setButtonText("Search").setCta().onClick(() => this.run()));
    this.results = contentEl.createDiv({ cls: "chem-nb-search-results" });
  }

  private async run(): Promise<void> {
    this.results.empty();
    if (!this.query) return;
    let rd: RDKit;
    try {
      rd = await getRdkit(this.app, this.pluginDir);
    } catch (e) {
      this.results.createDiv({ cls: "chem-nb-row-error", text: `RDKit did not load: ${(e as Error).message}` });
      return;
    }
    const q = this.mode === "substructure" ? rd.get_qmol(this.query) : rd.get_mol(this.query);
    if (!q) {
      this.results.createDiv({ cls: "chem-nb-row-error", text: `RDKit could not read "${this.query}"` });
      return;
    }
    const fpDetails = JSON.stringify({ radius: 2, nBits: 2048 });
    const qfp = this.mode === "similarity" ? q.get_morgan_fp(fpDetails) : "";
    const qsmi = this.mode === "exact" ? q.get_smiles() : "";
    const hits: { note: NoteWith; score: number; match?: { atoms: number[]; bonds: number[] } }[] = [];
    const notes = this.notes();
    for (const note of notes) {
      const mol = rd.get_mol(note.value);
      if (!mol) continue;
      try {
        if (this.mode === "substructure") {
          const m = JSON.parse(mol.get_substruct_match(q)) as { atoms?: number[]; bonds?: number[] };
          if (m.atoms?.length) hits.push({ note, score: 1, match: { atoms: m.atoms, bonds: m.bonds ?? [] } });
        } else if (this.mode === "similarity") {
          const s = tanimoto(qfp, mol.get_morgan_fp(fpDetails));
          if (s >= 0.2) hits.push({ note, score: s });
        } else if (mol.get_smiles() === qsmi) hits.push({ note, score: 1 });
      } finally {
        mol.delete();
      }
    }
    q.delete();
    hits.sort((a, b) => b.score - a.score);
    this.results.createDiv({ cls: "chem-nb-muted", text: `${hits.length} of ${notes.length} structures` });
    const grid = this.results.createDiv({ cls: "chem-nb-mol-grid" });
    for (const h of hits.slice(0, 60)) {
      const card = grid.createDiv({ cls: "chem-nb-mol-card chem-nb-clickable" });
      const mol = rd.get_mol(h.note.value);
      if (mol) {
        drawMol(card, mol, { width: 220, height: 150, highlight: h.match });
        mol.delete();
      }
      card.createDiv({ cls: "chem-nb-mol-label", text: h.note.name });
      if (this.mode === "similarity") card.createDiv({ cls: "chem-nb-sub", text: `Tanimoto ${h.score.toFixed(2)}` });
      card.addEventListener("click", () => {
        this.close();
        void this.app.workspace.getLeaf(false).openFile(h.note.file);
      });
    }
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

export class MassFinderModal extends Modal {
  private target = "";
  private tol = "10";
  private out!: HTMLElement;
  private candidates: () => (MassCandidate & { file: TFile })[];

  constructor(app: App, candidates: () => (MassCandidate & { file: TFile })[]) {
    super(app);
    this.candidates = candidates;
  }

  onOpen(): void {
    this.setTitle("What is this peak?");
    const { contentEl } = this;
    contentEl.createDiv({ cls: "chem-nb-muted", text: "Compares an observed m/z with common ions ([M]⁺, [M+H]⁺, [M+Na]⁺, [M−Cl]⁺, [M+2H]²⁺ …) of every note that has a formula property." });
    new Setting(contentEl).setName("Observed m/z").addText((t) => {
      t.setPlaceholder("e.g. 519.1166").onChange((v) => (this.target = v));
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this.run();
        }
      });
      window.setTimeout(() => t.inputEl.focus(), 0);
    });
    new Setting(contentEl).setName("Tolerance (ppm)").addText((t) => t.setValue(this.tol).onChange((v) => (this.tol = v)));
    new Setting(contentEl).addButton((b) => b.setButtonText("Find").setCta().onClick(() => this.run()));
    this.out = contentEl.createDiv();
  }

  private run(): void {
    this.out.empty();
    const target = parseFloat(this.target);
    if (!Number.isFinite(target)) return;
    const cands = this.candidates();
    const matches = matchMass(target, cands, undefined, parseFloat(this.tol) || 10);
    if (!matches.length) {
      this.out.createDiv({ cls: "chem-nb-muted", text: `No match among ${cands.length} formulas.` });
      return;
    }
    simpleTable(
      this.out,
      [["Note", false], ["Ion", false], ["Formula", false], ["Calcd", true], ["Δ (ppm)", true]],
      matches.slice(0, 30).map((m) => [
        (td) => {
          const a = td.createEl("a", { text: m.name, href: "#" });
          a.addEventListener("click", (e) => {
            e.preventDefault();
            const f = cands.find((c) => c.name === m.name)?.file;
            if (f) {
              this.close();
              void this.app.workspace.getLeaf(false).openFile(f);
            }
          });
        },
        m.ion,
        (td) => appendFormula(td, m.ionFormula),
        m.mz.toFixed(4),
        `${m.ppm >= 0 ? "+" : "−"}${Math.abs(m.ppm).toFixed(1)}`,
      ]),
    );
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
