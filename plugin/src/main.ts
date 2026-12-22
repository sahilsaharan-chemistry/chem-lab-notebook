import { Editor, MarkdownView, normalizePath, Notice, Plugin, requestUrl, TFile, TFolder, type MarkdownPostProcessorContext } from "obsidian";
import type { ReagentInfo } from "./blocks/reagents.ts";
import { codesFromProperty } from "./blocks/hazards.ts";
import { hillFormula, molarMass, tryParseFormula } from "./chem/formula.ts";
import { formatMolarMass } from "./chem/units.ts";
import { bibtex, retitleHeading, siText, stripFrontmatter, toCsv } from "./notes/export.ts";
import { cleanDoi, clockTime, crossrefVars, isoDate, nextId, paperFileName, renderTemplate, safeFileName, type Vars } from "./notes/template.ts";
import { ChemNotebookSettingTab, type ChemNotebookSettings, DEFAULT_SETTINGS } from "./settings.ts";
import { BOARD_VIEW, BoardView } from "./ui/board.ts";
import { ChoiceModal, FieldsModal, formulaPreview, MolarMassModal, NewExperimentModal } from "./ui/modals.ts";
import { getRdkit, molInfo, readMol } from "./ui/rdkit.ts";
import { renderFormula, renderHrms } from "./ui/render-analysis.ts";
import { renderElectrons, renderPotential, renderQnmr, renderSolution, renderThermo, renderTurnover } from "./ui/render-calc.ts";
import { renderChemref } from "./ui/render-chemref.ts";
import { renderCv } from "./ui/render-cv.ts";
import { renderFaradaic } from "./ui/render-faradaic.ts";
import { pictogram, renderHazards } from "./ui/render-hazards.ts";
import { renderNmr } from "./ui/render-nmr.ts";
import { renderCa, renderCalibration, renderPlot, renderScanRate } from "./ui/render-plots.ts";
import { renderReagents } from "./ui/render-reagents.ts";
import { renderScreen } from "./ui/render-screen.ts";
import { renderScheme, renderSmiles } from "./ui/render-structure.ts";
import { renderTlc } from "./ui/render-tlc.ts";
import { MassFinderModal, StructureSearchModal, type NoteWith } from "./ui/search.ts";

/** Used when a template note is missing. */
const FALLBACK_TEMPLATES: Record<string, string> = {
  experiment: "---\ntype: experiment\nid: {{id}}\ntitle: {{title}}\ndate: {{date}}\nauthor: {{author}}\nproject: {{project}}\nstatus: planned\ntags:\n  - experiment\naliases:\n  - {{id}}\n---\n# {{id}} · {{title}}\n\n## Procedure\n\n## Results\n",
  project: "---\ntype: project\ncode: {{code}}\nstarted: {{date}}\nstatus: active\ntags:\n  - project\n---\n# {{title}}\n\n## Aim\n{{goal}}\n",
  compound: "---\ntype: compound\nname: {{title}}\nformula: {{formula}}\nmw: {{mw}}\nsmiles: {{smiles}}\ninchikey: {{inchikey}}\ncas: {{cas}}\ntags:\n  - compound\n---\n# {{title}}\n",
  paper: "---\ntype: paper\ndoi: {{doi}}\ntitle: {{title}}\nauthors: {{authors}}\njournal: {{journal}}\nyear: {{year}}\ntags:\n  - paper\n---\n# {{title}}\n\n{{citation}}\n",
  note: "---\ntype: {{kind}}\ndate: {{date}}\nauthor: {{author}}\ntags:\n  - {{kind}}\n---\n# {{title}}\n",
};

const SNIPPETS: Record<string, { name: string; text: string }> = {
  reagents: {
    name: "Insert reagent table",
    text: "```reagents\nscale: 0.50 mmol\nSubstrate | C10H8N2 | 1.0 equiv | limiting\nReagent | 1.2 equiv | 1.6 M\nSolvent | THF | 5 mL | solvent\nProduct | C10H8N2 | product\n```\n",
  },
  hrms: { name: "Insert HRMS calculation", text: "```hrms\nformula: C10H8N2\nion: [M+H]+\nfound: \n```\n" },
  formula: { name: "Insert formula / elemental analysis", text: "```formula\nC10H8N2\nfound: C 76.80, H 5.20, N 17.90\n```\n" },
  nmr: {
    name: "Insert NMR data",
    text: "```nmr\nnucleus: 1H\nfreq: 400\nsolvent: CDCl3\n8.68 | d | 4.8 | 2H | H6\n7.82 | td | 7.7, 1.8 | 2H | H4\n7.31 | ddd | 7.5, 4.8, 1.2 | 2H | H5\n```\n",
  },
  qnmr: {
    name: "Insert NMR yield (internal standard)",
    text: "```qnmr\nstandard: 1,3,5-trimethoxybenzene | 0.100 mmol | 3H | 1.00\nscale: 0.50 mmol\nproduct | 1H | 2.45\n```\n",
  },
  cv: { name: "Insert voltammogram", text: "```cv\nfile: Data/my-cv.csv\nlabel: 1 mM analyte\nfc: 0.000\npeaks: true\n```\n" },
  scanrate: {
    name: "Insert scan-rate study (Randles–Ševčík)",
    text: "```scanrate\nn: 1\narea: 0.071 cm2\nconc: 1.0 mM\nv (mV/s) | ipa (µA) | ipc (µA)\n25 | 4.1 | -3.9\n50 | 5.8 | -5.6\n100 | 8.2 | -7.9\n200 | 11.6 | -11.2\n```\n",
  },
  ca: { name: "Insert electrolysis trace (current vs time)", text: "```ca\nfile: Data/my-cpe.csv\nsubstrate: 0.10 mmol | 2 e\n```\n" },
  faradaic: { name: "Insert Faradaic efficiency", text: "```faradaic\ncharge: 10.0 C\ncatalyst: 1.0 µmol\nH2 | 2 e | 10 µmol\nproduct | 2 e | 40 µmol\n```\n" },
  turnover: { name: "Insert TON / TOF", text: "```turnover\ncatalyst: 1.0 mol% | of 0.50 mmol\ntime: 3 h\nproduct | 0.45 mmol\n```\n" },
  potential: { name: "Insert potential conversion", text: "```potential\nfc: 0.45 V vs Ag/AgCl\n-1.20 V vs Ag/AgCl\n```\n" },
  thermo: {
    name: "Insert thermochemistry (hydricity, pKa, E°)",
    text: "```thermo\nhydricity: pKa 23.3 | E -1.22 V   # M–H pKa and E°(M+/M−) vs Fc\nH2: hydricity 62 | pKa 12.65      # ΔG for H2 release with TFA\nacid: E 0.10 | pKa 12.65          # pKa-shifted E°′\n```\n",
  },
  electrons: { name: "Insert electron count", text: "```electrons\nmetal: Ir\ncharge: +1\nCp* | bpy | Cl\n```\n" },
  solution: { name: "Insert solution calculator", text: "```solution\n10 mL | 0.10 M | TBAPF6\n1.0 M → 10 mM | 10 mL\n```\n" },
  calibration: {
    name: "Insert calibration curve",
    text: "```calibration\nx: concentration (mM)\ny: peak area\n0.5 | 1210\n1.0 | 2390\n2.0 | 4805\n4.0 | 9550\nunknown: sample A | 3600\n```\n",
  },
  plot: { name: "Insert spectrum / data plot", text: "```plot\nfile: Data/my-spectrum.csv\nxlabel: λ (nm)\nylabel: A\npeaks: 3\n```\n" },
  tlc: { name: "Insert TLC plate", text: "```tlc\neluent: 20% EtOAc in hexanes\nstain: KMnO4\nfront: 5.0 cm\nSM | 3.1\nco | 3.1, 1.6\nRxn | 1.6 faint, 1.0\n```\n" },
  screen: {
    name: "Insert optimization table",
    text: "```screen\noutcome: yield\nentry | catalyst | solvent | T (°C) | yield (%)\n1 | 5 mol% | MeCN | 25 | 45\n2 | 5 mol% | DMF | 25 | 62\n3 | 10 mol% | DMF | 25 | 71\n```\n",
  },
  hazards: { name: "Insert hazard summary", text: "```hazards\nTHF | H225, H302, H319, H335, H351\nn-BuLi | H225, H250, H261, H304, H314, H336, H361f, H373, H411\nppe: flame-resistant coat, nitrile gloves, work in the hood\n```\n" },
  smiles: { name: "Insert structure (SMILES)", text: "```smiles\nCC(=O)c1ccccc1 | acetophenone\n```\n" },
  scheme: { name: "Insert reaction scheme", text: "```scheme\nCC(=O)c1ccccc1 >> CC(O)c1ccccc1\nabove: [Cp*Ir(bpy)Cl]Cl (5 mol%)\nbelow: TFA, MeCN, −1.6 V vs Fc⁺/Fc\nlabels: 1 | 2\n```\n" },
  chemref: { name: "Insert reference table", text: "```chemref\nnmr-solvents\n```\n" },
};

const DATA_EXT = /\.(csv|txt|dat|tsv|asc|mpt)$/i;

export default class ChemNotebookPlugin extends Plugin {
  settings: ChemNotebookSettings = { ...DEFAULT_SETTINGS };

  get pluginDir(): string {
    return this.manifest.dir ?? `${this.app.vault.configDir}/plugins/${this.manifest.id}`;
  }

  async onload(): Promise<void> {
    await this.loadSettings();
    this.addSettingTab(new ChemNotebookSettingTab(this.app, this));
    this.registerBlocks();
    this.registerView(BOARD_VIEW, (leaf) => new BoardView(leaf, { statuses: () => this.statuses(), experiments: () => this.experimentFiles() }));

    this.addRibbonIcon("flask-conical", "New experiment", () => this.newExperiment());
    this.addRibbonIcon("kanban-square", "Experiment board", () => this.openBoard());
    this.addCommand({ id: "new-experiment", name: "New experiment", callback: () => this.newExperiment() });
    this.addCommand({ id: "new-project", name: "New project", callback: () => this.newProject() });
    this.addCommand({ id: "new-compound", name: "New compound", callback: () => this.newCompound() });
    this.addCommand({ id: "new-paper", name: "New literature note from DOI", callback: () => this.newPaper() });
    this.addCommand({ id: "new-from-template", name: "New note from template (meeting, protocol, instrument…)", callback: () => this.newFromTemplate() });
    this.addCommand({ id: "open-board", name: "Open experiment board", callback: () => this.openBoard() });
    this.addCommand({
      id: "molar-mass",
      name: "Molar mass calculator",
      callback: () => new MolarMassModal(this.app, this.app.workspace.getActiveViewOfType(MarkdownView)?.editor).open(),
    });
    this.addCommand({
      id: "structure-search",
      name: "Structure search (substructure / similarity)",
      callback: () => new StructureSearchModal(this.app, this.pluginDir, () => this.notesWith("smiles")).open(),
    });
    this.addCommand({
      id: "mass-finder",
      name: "What is this peak? (match an m/z to your compounds)",
      callback: () => new MassFinderModal(this.app, () => this.notesWith("formula").map((n) => ({ name: n.name, formula: n.value, file: n.file }))).open(),
    });
    this.addCommand({
      id: "set-status",
      name: "Set experiment status",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file || file.extension !== "md") return false;
        if (!checking) {
          new ChoiceModal(this.app, this.statuses(), "Status", async (status) => {
            await this.app.fileManager.processFrontMatter(file, (fm) => {
              fm.status = status;
              if (status === "done" && !fm.completed) fm.completed = isoDate(new Date());
            });
            new Notice(`Status: ${status}`);
          }).open();
        }
        return true;
      },
    });
    this.addCommand({
      id: "repeat-experiment",
      name: "Repeat this experiment (copy with a new ID)",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        const fm = file ? this.app.metadataCache.getFileCache(file)?.frontmatter : undefined;
        if (!file || fm?.type !== "experiment") return false;
        if (!checking) this.repeatExperiment(file);
        return true;
      },
    });
    this.addCommand({ id: "insert-time", name: "Insert time stamp (or a new observation row)", editorCallback: (editor) => this.insertTime(editor) });
    this.addCommand({ id: "insert-data-block", name: "Insert a block for a data file…", editorCallback: (editor) => this.insertDataBlock(editor) });
    this.addCommand({
      id: "copy-si",
      name: "Copy characterization text of this note (SI style)",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file || file.extension !== "md") return false;
        if (!checking) void this.copySi(file);
        return true;
      },
    });
    this.addCommand({ id: "compile-si", name: "Compile supporting information for a project", callback: () => this.compileSi() });
    this.addCommand({ id: "export-csv", name: "Export experiments as CSV", callback: () => this.exportCsv() });
    this.addCommand({ id: "export-bibtex", name: "Export literature notes as BibTeX", callback: () => this.exportBibtex() });
    for (const [id, s] of Object.entries(SNIPPETS)) {
      this.addCommand({ id: `insert-${id}`, name: s.name, editorCallback: (editor: Editor) => editor.replaceSelection(s.text) });
    }
  }

  private registerBlocks(): void {
    const block = (name: string, fn: (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => void | Promise<void>) =>
      this.registerMarkdownCodeBlockProcessor(name, async (source, el, ctx) => {
        try {
          await fn(source, el, ctx);
        } catch (e) {
          el.createDiv({ cls: "chem-nb-block chem-nb-errors", text: `${name} block: ${(e as Error).message}` });
          console.error(e);
        }
      });
    const s = this.settings;
    block("reagents", (src, el, ctx) =>
      renderReagents(src, el, {
        lookup: (name) => this.reagentInfo(name, ctx.sourcePath),
        hazards: (note) => this.noteHazardCodes(note, ctx.sourcePath),
        pictogram,
        link: (parent, note, text) => {
          const a = parent.createEl("a", { cls: "internal-link", text, href: note, attr: { "data-href": note } });
          a.addEventListener("click", (e) => {
            e.preventDefault();
            void this.app.workspace.openLinkText(note, ctx.sourcePath, e.ctrlKey || e.metaKey);
          });
        },
      }),
    );
    block("hrms", (src, el) => renderHrms(src, el, s.isotopePattern));
    block("formula", (src, el) => renderFormula(src, el));
    block("faradaic", (src, el, ctx) => renderFaradaic(this.app, src, el, ctx.sourcePath));
    block("cv", (src, el, ctx) => renderCv(this.app, src, el, ctx.sourcePath, { convention: s.cvConvention }));
    block("nmr", (src, el) => renderNmr(src, el, { freq: s.nmrFrequency, solvent: s.nmrSolvent, picture: s.nmrPicture }));
    block("qnmr", (src, el) => renderQnmr(src, el));
    block("electrons", (src, el) => renderElectrons(src, el));
    block("thermo", (src, el) => renderThermo(src, el));
    block("potential", (src, el) => renderPotential(src, el));
    block("solution", (src, el) => renderSolution(src, el));
    block("turnover", (src, el) => renderTurnover(src, el));
    block("calibration", (src, el) => renderCalibration(src, el));
    block("scanrate", (src, el) => renderScanRate(src, el));
    block("ca", (src, el, ctx) => renderCa(this.app, src, el, ctx.sourcePath));
    block("plot", (src, el, ctx) => renderPlot(this.app, src, el, ctx.sourcePath));
    block("spectrum", (src, el, ctx) => renderPlot(this.app, src, el, ctx.sourcePath));
    block("tlc", (src, el) => renderTlc(src, el));
    block("screen", (src, el) => renderScreen(src, el));
    block("hazards", (src, el, ctx) => renderHazards(this.app, src, el, ctx.sourcePath));
    block("chemref", (src, el) => renderChemref(src, el));
    const structure = (fn: typeof renderSmiles) => (src: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
      if (!s.rdkit) {
        el.createDiv({ cls: "chem-nb-block chem-nb-muted", text: "Structure drawing is off (Settings → Chem Notebook → Structures with RDKit)." });
        return;
      }
      return fn(src, el, { app: this.app, pluginDir: this.pluginDir, sourcePath: ctx.sourcePath });
    };
    block("smiles", structure(renderSmiles));
    block("structure", structure(renderSmiles));
    block("scheme", structure(renderScheme));
  }

  async loadSettings(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS, ...((await this.loadData()) ?? {}) };
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  // ---- helpers -----------------------------------------------------------

  statuses(): string[] {
    const list = this.settings.statuses.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
    return list.length ? list : DEFAULT_SETTINGS.statuses.split(", ");
  }

  experimentFiles(): TFile[] {
    return this.app.vault.getMarkdownFiles().filter((f) => {
      if (f.path.startsWith(normalizePath(this.settings.templatesFolder) + "/")) return false;
      return this.app.metadataCache.getFileCache(f)?.frontmatter?.type === "experiment";
    });
  }

  /** Notes (outside Templates) with a non-empty string property `key`. */
  notesWith(key: string): NoteWith[] {
    const out: NoteWith[] = [];
    const templates = normalizePath(this.settings.templatesFolder) + "/";
    for (const file of this.app.vault.getMarkdownFiles()) {
      if (file.path.startsWith(templates)) continue;
      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
      const v = fm?.[key];
      if (typeof v === "string" && v.trim() && !v.includes("{{")) out.push({ file, name: String(fm?.name ?? fm?.title ?? file.basename), value: v.trim() });
    }
    return out;
  }

  /** Formula, molar mass, density and concentration of a reagent from its compound note. */
  private reagentInfo(name: string, sourcePath: string): ReagentInfo | undefined {
    let file: TFile | null = this.app.metadataCache.getFirstLinkpathDest(name, sourcePath);
    if (!file) {
      const lower = name.toLowerCase();
      file =
        this.markdownIn(this.settings.compoundsFolder).find((f) => {
          const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
          if (!fm) return false;
          const names = [fm.name, ...(Array.isArray(fm.aliases) ? fm.aliases : [fm.aliases])].filter((x) => typeof x === "string").map((x: string) => x.toLowerCase());
          return names.includes(lower);
        }) ?? null;
    }
    if (!file) return undefined;
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
    if (!fm || (fm.type && fm.type !== "compound")) return undefined;
    const n = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" ? parseFloat(v) : NaN);
    const info: ReagentInfo = { source: file.basename };
    if (typeof fm.formula === "string" && fm.formula.trim()) info.formula = fm.formula.trim();
    if (Number.isFinite(n(fm.mw))) info.mw = n(fm.mw);
    if (Number.isFinite(n(fm.density))) info.density = n(fm.density);
    const conc = fm.molarity ?? fm.concentration;
    if (Number.isFinite(n(conc))) info.molarity = n(conc);
    return info;
  }

  private noteHazardCodes(note: string, sourcePath: string): string[] {
    const file = this.app.metadataCache.getFirstLinkpathDest(note, sourcePath);
    const fm = file ? this.app.metadataCache.getFileCache(file)?.frontmatter : undefined;
    return fm ? [...codesFromProperty(fm.hazards), ...codesFromProperty(fm.ghs)] : [];
  }

  private markdownIn(folder: string): TFile[] {
    const prefix = normalizePath(folder) + "/";
    return this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(prefix));
  }

  private nextExperimentId(): string {
    const ids: string[] = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      ids.push(f.basename);
      const id = this.app.metadataCache.getFileCache(f)?.frontmatter?.id;
      if (typeof id === "string") ids.push(id);
    }
    return nextId(ids, this.settings.idPrefix, this.settings.idDigits);
  }

  private async ensureFolder(path: string): Promise<void> {
    const p = normalizePath(path);
    if (!p || p === "/") return;
    const existing = this.app.vault.getAbstractFileByPath(p);
    if (existing instanceof TFolder) return;
    if (existing) throw new Error(`${p} is a file, not a folder`);
    await this.app.vault.createFolder(p);
  }

  private async readTemplate(name: string, fallback: string): Promise<string> {
    const file = this.app.vault.getAbstractFileByPath(normalizePath(`${this.settings.templatesFolder}/${name}.md`));
    if (file instanceof TFile) return this.app.vault.read(file);
    new Notice(`Template "${name}" not found in ${this.settings.templatesFolder}; using a minimal one`);
    return FALLBACK_TEMPLATES[fallback];
  }

  private timeText(d = new Date()): string {
    if (this.settings.timeFormat === "12h") return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    return clockTime(d);
  }

  private baseVars(): Vars {
    const now = new Date();
    return { date: isoDate(now), time: this.timeText(now), author: this.settings.author };
  }

  private async uniquePath(folder: string, fileName: string, ext = "md"): Promise<string> {
    await this.ensureFolder(folder);
    let path = normalizePath(`${folder}/${fileName}.${ext}`);
    for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = normalizePath(`${folder}/${fileName} ${n}.${ext}`);
    return path;
  }

  /** Creates a note from a template and opens it. */
  private async createNote(folder: string, fileName: string, template: string, vars: Vars): Promise<TFile> {
    const file = await this.app.vault.create(await this.uniquePath(folder, fileName), renderTemplate(template, vars));
    await this.app.workspace.getLeaf(false).openFile(file);
    return file;
  }

  private projectNames(): string[] {
    return this.markdownIn(this.settings.projectsFolder)
      .map((f) => f.basename)
      .sort((a, b) => a.localeCompare(b));
  }

  private experimentTemplates(): string[] {
    const names = this.markdownIn(this.settings.templatesFolder)
      .map((f) => f.basename)
      .filter((n) => /^experiment/i.test(n))
      .sort((a, b) => a.localeCompare(b));
    return names.length ? names : ["Experiment"];
  }

  // ---- commands ----------------------------------------------------------

  async openBoard(): Promise<void> {
    const existing = this.app.workspace.getLeavesOfType(BOARD_VIEW)[0];
    const leaf = existing ?? this.app.workspace.getLeaf("tab");
    if (!existing) await leaf.setViewState({ type: BOARD_VIEW, active: true });
    this.app.workspace.revealLeaf(leaf);
  }

  newExperiment(): void {
    const active = this.app.workspace.getActiveFile();
    let project = "";
    if (active) {
      const fm = this.app.metadataCache.getFileCache(active)?.frontmatter;
      if (fm?.type === "project") project = active.basename;
      else if (typeof fm?.project === "string") project = fm.project.replace(/^\[\[|\]\]$/g, "").split("|")[0];
    }
    const templates = this.experimentTemplates();
    const projects = this.projectNames();
    if (!projects.includes(project)) project = "";
    new NewExperimentModal(
      this.app,
      projects,
      templates,
      () => this.nextExperimentId(),
      async (input) => {
        try {
          const id = this.nextExperimentId();
          const template = await this.readTemplate(input.template, "experiment");
          const folder = this.settings.folderPerProject && input.project
            ? `${this.settings.experimentsFolder}/${safeFileName(input.project)}`
            : this.settings.experimentsFolder;
          const vars: Vars = {
            ...this.baseVars(),
            id,
            title: input.title,
            project: input.project ? `[[${input.project}]]` : "",
            project_name: input.project,
          };
          await this.createNote(folder, safeFileName(`${id} ${input.title}`), template, vars);
        } catch (e) {
          new Notice(`Could not create the experiment: ${(e as Error).message}`);
        }
      },
      { project, template: templates.find((t) => /synthesis/i.test(t)) ?? templates[0] },
    ).open();
  }

  private repeatExperiment(file: TFile): void {
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
    const oldId = String(fm.id ?? "");
    const oldTitle = String(fm.title ?? file.basename);
    new FieldsModal(
      this.app,
      `Repeat ${oldId || file.basename}`,
      [{ key: "title", name: "Title", placeholder: oldTitle, desc: "The copy gets the next ID, today's date and status planned; it links back to this experiment." }],
      "Create copy",
      async (v) => {
        try {
          const id = this.nextExperimentId();
          const title = v.title?.trim() || `${oldTitle} (repeat)`;
          const text = await this.app.vault.read(file);
          const fmBlock = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(text)?.[0] ?? "";
          const body = retitleHeading(stripFrontmatter(text), oldId, id, title);
          const folder = file.parent?.path ?? this.settings.experimentsFolder;
          const copy = await this.app.vault.create(await this.uniquePath(folder, safeFileName(`${id} ${title}`)), fmBlock + body);
          await this.app.fileManager.processFrontMatter(copy, (m) => {
            m.id = id;
            m.title = title;
            m.date = isoDate(new Date());
            m.status = this.statuses()[0] ?? "planned";
            m.repeat_of = `[[${file.basename}]]`;
            m.aliases = [id];
            delete m.completed;
            delete m.yield;
          });
          await this.app.workspace.getLeaf(false).openFile(copy);
        } catch (e) {
          new Notice(`Could not copy the experiment: ${(e as Error).message}`);
        }
      },
    ).open();
  }

  private insertTime(editor: Editor): void {
    const t = this.timeText();
    const line = editor.getLine(editor.getCursor().line);
    if (/^\s*\|/.test(line)) {
      const n = editor.getCursor().line;
      const cols = Math.max(2, line.split("|").length - 2);
      const row = `| ${t} |${" |".repeat(cols - 1)}`;
      editor.replaceRange(`\n${row}`, { line: n, ch: line.length });
      editor.setCursor({ line: n + 1, ch: row.indexOf("|", 2) + 2 });
    } else editor.replaceSelection(t);
  }

  private insertDataBlock(editor: Editor): void {
    const files = this.app.vault.getFiles().filter((f) => DATA_EXT.test(f.name) || /\.(mol|sdf|smi)$/i.test(f.name));
    if (!files.length) {
      new Notice(`No data files found (put .csv/.txt instrument exports in ${this.settings.dataFolder}/)`);
      return;
    }
    const byPath = new Map(files.map((f) => [f.path, f]));
    new ChoiceModal(this.app, [...byPath.keys()].sort(), "Data file", (path) => {
      const f = byPath.get(path)!;
      if (/\.(mol|sdf|smi)$/i.test(f.name)) {
        editor.replaceSelection("```smiles\nfile: " + f.path + "\n```\n");
        return;
      }
      const kinds: Record<string, string> = {
        "cyclic voltammogram (cv)": "```cv\nfile: {f}\nlabel: {b}\npeaks: true\n```\n",
        "electrolysis: current vs time (ca)": "```ca\nfile: {f}\n```\n",
        "spectrum or any x–y data (plot)": "```plot\nfile: {f}\nlabel: {b}\npeaks: 3\n```\n",
        "charge for Faradaic efficiency (faradaic)": "```faradaic\nfile: {f}\nproduct | 2 e | 10 µmol\n```\n",
      };
      new ChoiceModal(this.app, Object.keys(kinds), "Block", (k) => editor.replaceSelection(kinds[k].replace("{f}", f.path).replace("{b}", f.basename))).open();
    }).open();
  }

  private async copySi(file: TFile): Promise<void> {
    const text = siText(await this.app.vault.read(file), { freq: this.settings.nmrFrequency, solvent: this.settings.nmrSolvent });
    if (!text.trim()) {
      new Notice("No Characterization section with data found in this note");
      return;
    }
    await navigator.clipboard.writeText(text);
    new Notice("Characterization text copied");
  }

  private compileSi(): void {
    const all = "All experiments with status done";
    new ChoiceModal(this.app, [all, ...this.projectNames()], "Project", async (choice) => {
      const exps = this.experimentFiles()
        .map((f) => ({ f, fm: this.app.metadataCache.getFileCache(f)?.frontmatter ?? {} }))
        .filter(({ fm }) => (choice === all ? String(fm.status).toLowerCase() === "done" : String(fm.project ?? "").replace(/^\[\[|\]\]$/g, "").split("|")[0] === choice))
        .sort((a, b) => String(a.fm.id ?? a.f.basename).localeCompare(String(b.fm.id ?? b.f.basename), undefined, { numeric: true }));
      const parts: string[] = [];
      let n = 0;
      for (const { f, fm } of exps) {
        const text = siText(await this.app.vault.read(f), { freq: this.settings.nmrFrequency, solvent: this.settings.nmrSolvent });
        if (!text.trim()) continue;
        n++;
        const product = fm.product ? ` — ${String(fm.product).replace(/^\[\[|\]\]$/g, "").split("|").pop()}` : "";
        parts.push(`### ${fm.title ?? f.basename}${product}\n*From [[${f.basename}|${fm.id ?? f.basename}]].*\n\n${text}\n`);
      }
      if (!n) {
        new Notice("None of these experiments has a Characterization section with data yet");
        return;
      }
      const date = isoDate(new Date());
      const title = choice === all ? "Supporting information" : `Supporting information — ${choice}`;
      const body = `---\ntype: si\ndate: ${date}\nsource: ${JSON.stringify(choice)}\n---\n# ${title}\n\nCompiled ${date} from ${n} experiment${n === 1 ? "" : "s"}. Edit freely; run the command again for a fresh copy. Export with “Export to PDF”.\n\n## General methods\n\n(Instruments, solvents and reference standards.)\n\n## Experimental procedures and characterization data\n\n${parts.join("\n")}`;
      const file = await this.app.vault.create(await this.uniquePath(this.settings.exportsFolder, safeFileName(`${title} ${date}`)), body);
      await this.app.workspace.getLeaf(false).openFile(file);
    }).open();
  }

  private async exportCsv(): Promise<void> {
    const cols = ["id", "title", "date", "status", "completed", "project", "kind", "author", "product", "yield", "scale_mmol", "file"];
    const rows = this.experimentFiles()
      .map((f) => ({ ...(this.app.metadataCache.getFileCache(f)?.frontmatter ?? {}), file: f.path }))
      .sort((a, b) => String((a as Record<string, unknown>).id ?? "").localeCompare(String((b as Record<string, unknown>).id ?? ""), undefined, { numeric: true }));
    const path = await this.uniquePath(this.settings.exportsFolder, `experiments ${isoDate(new Date())}`, "csv");
    await this.app.vault.create(path, toCsv(rows as Record<string, unknown>[], cols));
    new Notice(`Saved ${rows.length} experiments to ${path}`);
  }

  private async exportBibtex(): Promise<void> {
    const papers = this.app.vault
      .getMarkdownFiles()
      .map((f) => this.app.metadataCache.getFileCache(f)?.frontmatter)
      .filter((fm): fm is Record<string, unknown> => fm?.type === "paper" && typeof fm.title === "string" && !String(fm.title).includes("{{"));
    if (!papers.length) {
      new Notice("No literature notes (type: paper) found");
      return;
    }
    const path = normalizePath(`${this.settings.exportsFolder}/library.bib`);
    await this.ensureFolder(this.settings.exportsFolder);
    const text = papers.map(bibtex).join("\n");
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof TFile) await this.app.vault.modify(existing, text);
    else await this.app.vault.create(path, text);
    new Notice(`Saved ${papers.length} references to ${path}`);
  }

  newProject(): void {
    new FieldsModal(
      this.app,
      "New project",
      [
        { key: "title", name: "Name", placeholder: "e.g. Electrocatalytic ketone hydrogenation", required: true },
        { key: "code", name: "Short code", placeholder: "e.g. ECH", desc: "Optional; handy in tables." },
        { key: "goal", name: "Aim", placeholder: "One sentence" },
      ],
      "Create",
      async (v) => {
        try {
          const template = await this.readTemplate("Project", "project");
          await this.createNote(this.settings.projectsFolder, safeFileName(v.title), template, { ...this.baseVars(), ...v });
        } catch (e) {
          new Notice(`Could not create the project: ${(e as Error).message}`);
        }
      },
    ).open();
  }

  newCompound(): void {
    new FieldsModal(
      this.app,
      "New compound",
      [
        { key: "title", name: "Name", placeholder: "e.g. [Cp*Ir(bpy)Cl]Cl", required: true },
        { key: "smiles", name: "SMILES", placeholder: "optional; fills formula, MW and InChIKey", desc: "Drawn with the bundled RDKit." },
        { key: "formula", name: "Formula", placeholder: "e.g. C20H23Cl2IrN2 or [Cp*Ir(bpy)Cl]Cl", onInput: formulaPreview },
        { key: "cas", name: "CAS number", placeholder: "optional" },
      ],
      "Create",
      async (v) => {
        try {
          const vars: Vars = { ...this.baseVars(), title: v.title, cas: v.cas, smiles: v.smiles ?? "", inchikey: "" };
          if (v.smiles?.trim() && this.settings.rdkit) {
            try {
              const rd = await getRdkit(this.app, this.pluginDir);
              const mol = readMol(rd, v.smiles);
              const info = molInfo(rd, mol);
              mol.delete();
              vars.smiles = info.smiles;
              vars.inchikey = info.inchikey ?? "";
              if (!v.formula?.trim()) v.formula = info.formula;
            } catch (e) {
              new Notice(`SMILES not used: ${(e as Error).message}`);
            }
          }
          const parsed = tryParseFormula(v.formula || v.title);
          vars.formula = parsed ? hillFormula(parsed.counts) : v.formula;
          vars.formula_input = v.formula || (parsed ? v.title : "");
          vars.mw = parsed ? formatMolarMass(molarMass(parsed.counts)) : "";
          const template = await this.readTemplate("Compound", "compound");
          await this.createNote(this.settings.compoundsFolder, safeFileName(v.title), template, vars);
        } catch (e) {
          new Notice(`Could not create the compound: ${(e as Error).message}`);
        }
      },
    ).open();
  }

  private newFromTemplate(): void {
    const skip = /^(experiment|compound|paper|project|daily)/i;
    const names = this.markdownIn(this.settings.templatesFolder).map((f) => f.basename).filter((n) => !skip.test(n)).sort();
    if (!names.length) {
      new Notice(`No other templates in ${this.settings.templatesFolder}/`);
      return;
    }
    new ChoiceModal(this.app, names, "Template", (name) => {
      new FieldsModal(this.app, name, [{ key: "title", name: "Title", placeholder: `${name} ${isoDate(new Date())}`, required: false }], "Create", async (v) => {
        const title = v.title?.trim() || `${name} ${isoDate(new Date())}`;
        const template = await this.readTemplate(name, "note");
        const file = this.markdownIn(this.settings.templatesFolder).find((f) => f.basename === name);
        const folderProp = file ? this.app.metadataCache.getFileCache(file)?.frontmatter?.folder : undefined;
        const folder = typeof folderProp === "string" && folderProp.trim() ? folderProp.trim() : name.replace(/\s.*$/, "") + "s";
        await this.createNote(folder, safeFileName(title), template.replace(/^(---[\s\S]*?)^folder:.*\r?\n/m, "$1"), { ...this.baseVars(), title, kind: name.toLowerCase() });
      }).open();
    }).open();
  }

  newPaper(): void {
    new FieldsModal(
      this.app,
      "Literature note from DOI",
      [{ key: "doi", name: "DOI or link", placeholder: "10.1021/jacs.... or https://doi.org/...", required: true, desc: this.settings.allowCrossref ? "Details are looked up at Crossref (the notebook's only online feature; it can be turned off in settings)." : "Offline mode: you fill in the details yourself." }],
      this.settings.allowCrossref ? "Look up" : "Create",
      async (v) => {
        const doi = cleanDoi(v.doi);
        if (!doi) {
          new Notice("That doesn't look like a DOI (10.xxxx/...)");
          return;
        }
        const existing = this.markdownIn(this.settings.literatureFolder).find(
          (f) => String(this.app.metadataCache.getFileCache(f)?.frontmatter?.doi ?? "").toLowerCase() === doi.toLowerCase(),
        );
        if (existing) {
          new Notice("You already have a note for this paper");
          await this.app.workspace.getLeaf(false).openFile(existing);
          return;
        }
        let vars: Vars = { doi, title: "", authors: "", journal: "", year: "", volume: "", issue: "", pages: "", abstract: "", citation: `https://doi.org/${doi}` };
        if (this.settings.allowCrossref) {
          try {
            const res = await requestUrl({ url: `https://api.crossref.org/works/${encodeURIComponent(doi)}`, throw: false });
            if (res.status === 200) vars = crossrefVars(res.json.message);
            else new Notice(res.status === 404 ? `Crossref has no record of ${doi}; fill the note in by hand` : `Crossref answered ${res.status}; fill the note in by hand`);
          } catch (e) {
            new Notice(`Could not reach Crossref (${(e as Error).message}); fill the note in by hand`);
          }
        }
        const template = await this.readTemplate("Paper", "paper");
        const name = vars.title ? paperFileName(vars) : safeFileName(doi.replace(/\//g, " "));
        const file = await this.createNote(this.settings.literatureFolder, name, template, { ...this.baseVars(), ...vars });
        if (!vars.title) await this.app.vault.process(file, (s) => s.replace(/^# *$/m, `# ${doi}`));
      },
    ).open();
  }
}
