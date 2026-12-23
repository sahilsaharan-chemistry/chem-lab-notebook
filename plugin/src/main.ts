import { Editor, MarkdownView, normalizePath, Notice, Plugin, requestUrl, TFile, TFolder, type MarkdownPostProcessorContext } from "obsidian";
import type { ReagentInfo } from "./blocks/reagents.ts";
import { codesFromProperty } from "./blocks/hazards.ts";
import { hillFormula, molarMass, tryParseFormula } from "./chem/formula.ts";
import { formatMolarMass } from "./chem/units.ts";
import { bibtex, retitleHeading, siText, stripFrontmatter, toCsv } from "./notes/export.ts";
import { ActivityLog } from "./activity-log.ts";
import { buildWeek, type NoteInfo } from "./notes/activity.ts";
import { type Checkin, checkinNote, DEFAULT_WEEKLY_EMAIL, dayLines, emailSubject, fillWeekly, isoDay, parseCheckin, weekOfDay, weeklyVars, type Window } from "./notes/weekly.ts";
import { WEEK_VIEW, WeekView } from "./ui/week.ts";
import { nextNotebook, nextPage, notebookName, type PageRef, pageId, pageOf, parsePageQuery } from "./notes/numbering.ts";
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
  notebook:
    "---\ntype: notebook\nnotebook: {{notebook}}\nstarted: {{date}}\nauthor: {{author}}\ndescription: {{description}}\ntags:\n  - notebook\n---\n# {{title}}\n\n```dataview\nTABLE WITHOUT ID page AS \"Page\", link(file.path, id) AS \"ID\", title AS \"Title\", date AS \"Date\", status AS \"Status\"\nFROM \"{{experiments_folder}}\"\nWHERE type = \"experiment\" AND notebook = this.notebook\nSORT page ASC\n```\n",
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
  activity!: ActivityLog;

  get pluginDir(): string {
    return this.manifest.dir ?? `${this.app.vault.configDir}/plugins/${this.manifest.id}`;
  }

  async onload(): Promise<void> {
    await this.loadSettings();
    this.addSettingTab(new ChemNotebookSettingTab(this.app, this));
    this.registerBlocks();
    this.registerView(BOARD_VIEW, (leaf) => new BoardView(leaf, { statuses: () => this.statuses(), experiments: () => this.experimentFiles() }));

    this.registerView(WEEK_VIEW, (leaf) => new WeekView(leaf, this.weekHost()));
    this.activity = new ActivityLog(this.app, () => this.settings.activityLog, (path) => this.isLogExcluded(path));
    this.app.workspace.onLayoutReady(() => {
      this.activity.start((unsub) => this.register(unsub));
      this.remindCheckin();
    });

    this.addRibbonIcon("flask-conical", "New experiment", () => this.newExperiment());
    this.addRibbonIcon("kanban-square", "Experiment board", () => this.openBoard());
    this.addRibbonIcon("calendar-check", "Daily check-in and weekly update", () => this.openWeek());
    this.addCommand({ id: "new-experiment", name: "New experiment", callback: () => this.newExperiment() });
    this.addCommand({ id: "new-project", name: "New project", callback: () => this.newProject() });
    this.addCommand({ id: "new-compound", name: "New compound", callback: () => this.newCompound() });
    this.addCommand({ id: "new-paper", name: "New literature note from DOI", callback: () => this.newPaper() });
    this.addCommand({ id: "new-from-template", name: "New note from template (meeting, protocol, instrument…)", callback: () => this.newFromTemplate() });
    this.addCommand({ id: "open-board", name: "Open experiment board", callback: () => this.openBoard() });
    this.addCommand({ id: "daily-checkin", name: "Daily check-in (questions for the weekly update)", callback: () => this.openWeek() });
    this.addCommand({ id: "weekly-update", name: "Write the weekly update email", callback: () => this.openWeek() });
    this.addCommand({ id: "new-notebook", name: "Start a new notebook (pages start again at 1)", callback: () => this.startNotebook() });
    this.addCommand({ id: "goto-page", name: "Go to notebook page…", callback: () => this.gotoPage() });
    this.addCommand({ id: "open-notebook", name: "Open the contents of the current notebook", callback: () => void this.openNotebookContents(this.settings.notebook) });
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
    return this.allocate().id;
  }

  /** Notebook pages in use (from the experiments' notebook/page properties or IDs). */
  usedPages(): PageRef[] {
    const out: PageRef[] = [];
    for (const f of this.experimentFiles()) {
      const p = pageOf(this.app.metadataCache.getFileCache(f)?.frontmatter, f.basename);
      if (p) out.push(p);
    }
    return out;
  }

  /** Notebook numbers that have a contents note. */
  private notebookNotes(): Map<number, TFile> {
    const out = new Map<number, TFile>();
    for (const f of this.app.vault.getMarkdownFiles()) {
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      const n = typeof fm?.notebook === "number" ? fm.notebook : parseInt(String(fm?.notebook ?? ""), 10);
      if (fm?.type === "notebook" && n > 0 && !f.path.startsWith(normalizePath(this.settings.templatesFolder) + "/")) out.set(n, f);
    }
    return out;
  }

  /** The ID, folder and (with notebook numbering) notebook and page of the next experiment. */
  private allocate(project = ""): { id: string; folder: string; notebook?: number; page?: number; newNotebook?: boolean } {
    const s = this.settings;
    if (s.numbering === "notebook") {
      const next = nextPage(this.usedPages(), s.notebook, s.pagesPerNotebook);
      return { id: pageId(s.idPrefix, next.notebook, next.page, s.idDigits), folder: `${s.experimentsFolder}/${notebookName(next.notebook)}`, notebook: next.notebook, page: next.page, newNotebook: next.newNotebook };
    }
    const ids: string[] = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      ids.push(f.basename);
      const id = this.app.metadataCache.getFileCache(f)?.frontmatter?.id;
      if (typeof id === "string") ids.push(id);
    }
    const folder = s.folderPerProject && project ? `${s.experimentsFolder}/${safeFileName(project)}` : s.experimentsFolder;
    return { id: nextId(ids, s.idPrefix, s.idDigits), folder };
  }

  /** Writes notebook and page into a new experiment and makes sure its notebook has a contents note. */
  private async placeOnPage(file: TFile, slot: { notebook?: number; page?: number; newNotebook?: boolean }): Promise<void> {
    await this.app.fileManager.processFrontMatter(file, (m) => {
      if (slot.notebook && slot.page) {
        m.notebook = slot.notebook;
        m.page = slot.page;
      } else {
        if (m.notebook === "" || m.notebook === null) delete m.notebook;
        if (m.page === "" || m.page === null) delete m.page;
      }
    });
    if (!slot.notebook) return;
    if (slot.notebook !== this.settings.notebook) {
      this.settings.notebook = slot.notebook;
      await this.saveSettings();
    }
    if (!this.notebookNotes().has(slot.notebook)) await this.createNotebookContents(slot.notebook, "", false);
    if (slot.newNotebook) new Notice(`Notebook ${slot.notebook - 1} is full (${this.settings.pagesPerNotebook} pages); started ${notebookName(slot.notebook)}`);
  }

  private async createNotebookContents(n: number, description: string, open: boolean): Promise<TFile> {
    const template = await this.readTemplate("Notebook", "notebook");
    const vars: Vars = { ...this.baseVars(), notebook: String(n), title: notebookName(n), description, experiments_folder: this.settings.experimentsFolder };
    const folder = `${this.settings.experimentsFolder}/${notebookName(n)}`;
    const file = await this.app.vault.create(await this.uniquePath(folder, notebookName(n)), renderTemplate(template, vars));
    await this.app.fileManager.processFrontMatter(file, (m) => {
      m.notebook = n;
    });
    if (open) await this.app.workspace.getLeaf(false).openFile(file);
    return file;
  }

  private async openNotebookContents(n: number): Promise<void> {
    const f = this.notebookNotes().get(n) ?? (await this.createNotebookContents(n, "", false));
    await this.app.workspace.getLeaf(false).openFile(f);
  }

  startNotebook(): void {
    const n = nextNotebook(this.usedPages(), this.settings.notebook, [...this.notebookNotes().keys()]);
    new FieldsModal(
      this.app,
      `Start ${notebookName(n)}`,
      [{ key: "description", name: "What it is for (optional)", placeholder: "e.g. Ir hydrides, year 2", desc: `New experiments then become pages ${this.settings.idPrefix}-${n}-${"1".padStart(this.settings.idDigits, "0")}, ${this.settings.idPrefix}-${n}-${"2".padStart(this.settings.idDigits, "0")}, … in ${this.settings.experimentsFolder}/${notebookName(n)}/.` }],
      "Start notebook",
      async (v) => {
        try {
          this.settings.numbering = "notebook";
          this.settings.notebook = n;
          await this.saveSettings();
          await this.createNotebookContents(n, v.description?.trim() ?? "", true);
          new Notice(`${notebookName(n)} started`);
        } catch (e) {
          new Notice(`Could not start the notebook: ${(e as Error).message}`);
        }
      },
    ).open();
  }

  gotoPage(): void {
    new FieldsModal(
      this.app,
      "Go to notebook page",
      [{ key: "q", name: "Notebook and page", placeholder: `e.g. ${this.settings.notebook}-12`, desc: "Notebook, then page: 3-47, 3.47 or an ID like SS-3-047. A notebook number alone opens its contents." }],
      "Open",
      async (v) => {
        const q = v.q?.trim() ?? "";
        if (/^\d+$/.test(q)) return this.openNotebookContents(parseInt(q, 10));
        const want = parsePageQuery(q);
        const hit = want && this.experimentFiles().find((f) => {
          const p = pageOf(this.app.metadataCache.getFileCache(f)?.frontmatter, f.basename);
          return p?.notebook === want.notebook && p.page === want.page;
        });
        if (hit) await this.app.workspace.getLeaf(false).openFile(hit);
        else new Notice(want ? `No page ${want.page} in notebook ${want.notebook} yet` : "Type the notebook and page, e.g. 3-47");
      },
    ).open();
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

  // ---- check-ins and weekly update ---------------------------------------

  onunload(): void {
    void this.activity?.flush();
  }

  private isLogExcluded(path: string): boolean {
    const under = (folder: string) => path.startsWith(normalizePath(folder) + "/");
    return under(this.settings.templatesFolder) || under(this.settings.checkinsFolder) || under(this.settings.reportsFolder) || under(this.settings.exportsFolder);
  }

  async openWeek(): Promise<void> {
    const existing = this.app.workspace.getLeavesOfType(WEEK_VIEW)[0];
    const leaf = existing ?? this.app.workspace.getLeaf("tab");
    if (!existing) await leaf.setViewState({ type: WEEK_VIEW, active: true });
    this.app.workspace.revealLeaf(leaf);
  }

  checkinPath(day: string): string {
    return normalizePath(`${this.settings.checkinsFolder}/${day}.md`);
  }

  /** True when today's check-in is not answered yet. */
  needsCheckin(): boolean {
    return !this.app.vault.getAbstractFileByPath(this.checkinPath(isoDay(new Date())));
  }

  /** In Obsidian: a notice once a day. The website shows its own banner. */
  private remindCheckin(): void {
    if (!this.settings.checkinReminder || (this.app as unknown as { isWebApp?: boolean }).isWebApp || !this.needsCheckin()) return;
    const key = `chem-notebook-reminded-${this.app.vault.getName()}`;
    const today = isoDay(new Date());
    if (window.localStorage.getItem(key) === today) return;
    window.localStorage.setItem(key, today);
    const n = new Notice("Daily check-in: 5 quick questions for your weekly update. Click to answer.", 15000);
    n.noticeEl.addEventListener("click", () => void this.openWeek());
  }

  private noteInfos(): NoteInfo[] {
    const out: NoteInfo[] = [];
    for (const f of this.app.vault.getFiles()) {
      if (this.isLogExcluded(f.path)) continue;
      const fm = f.extension === "md" ? this.app.metadataCache.getFileCache(f)?.frontmatter : undefined;
      // the example pages that come with the notebook are not your work
      if (Array.isArray(fm?.tags) && fm.tags.includes("example")) continue;
      const str = (v: unknown) => (v === undefined || v === null ? undefined : String(v));
      const page = pageOf(fm, f.basename);
      out.push({
        path: f.path,
        type: str(fm?.type),
        id: str(fm?.id),
        title: str(fm?.title) ?? (f.extension === "md" ? f.basename : f.name),
        notebook: page?.notebook,
        page: page?.page,
        status: str(fm?.status),
        project: str(fm?.project),
        date: str(fm?.date),
        completed: str(fm?.completed),
        yield: fm?.yield,
        mtime: f.stat.mtime,
      });
    }
    return out;
  }

  private async weekReport(w: Window) {
    const events = await this.activity.read(w.from, w.to);
    const data = normalizePath(this.settings.dataFolder) + "/";
    return buildWeek(events, this.noteInfos(), w.from, w.to, (p) => p.startsWith(data) || !/\.(md|base)$/.test(p));
  }

  private async readCheckinFile(day: string): Promise<Checkin | null> {
    const f = this.app.vault.getAbstractFileByPath(this.checkinPath(day));
    return f instanceof TFile ? parseCheckin(await this.app.vault.read(f), day) : null;
  }

  private weekHost() {
    const s = this.settings;
    return {
      endDay: () => s.weekEndDay,
      endHour: () => s.weekEndHour,
      supervisorEmail: () => s.supervisorEmail,
      checkinFile: (day: string) => {
        const f = this.app.vault.getAbstractFileByPath(this.checkinPath(day));
        return f instanceof TFile ? f : null;
      },
      readCheckin: (day: string) => this.readCheckinFile(day),
      lastCheckinBefore: async (day: string) => {
        const prefix = normalizePath(s.checkinsFolder) + "/";
        const days = this.app.vault
          .getMarkdownFiles()
          .filter((f) => f.path.startsWith(prefix) && /^\d{4}-\d{2}-\d{2}$/.test(f.basename) && f.basename < day)
          .map((f) => f.basename)
          .sort();
        return days.length ? this.readCheckinFile(days[days.length - 1]) : null;
      },
      saveCheckin: async (c: Checkin) => {
        const text = checkinNote(c, weekOfDay(c.date, s.weekEndDay, s.weekEndHour));
        const path = this.checkinPath(c.date);
        const f = this.app.vault.getAbstractFileByPath(path);
        if (f instanceof TFile) {
          await this.app.vault.modify(f, text);
          return f;
        }
        await this.ensureFolder(s.checkinsFolder);
        return this.app.vault.create(path, text);
      },
      todayLines: async () => {
        const from = new Date();
        from.setHours(0, 0, 0, 0);
        const to = new Date(from);
        to.setDate(to.getDate() + 1);
        return dayLines(await this.weekReport({ from, to }));
      },
      writeWeekly: (w: Window) => this.writeWeekly(w),
      saveWeeklyText: async (file: TFile, text: string) => {
        const old = await this.app.vault.read(file);
        const fm = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(old)?.[0] ?? "";
        await this.app.vault.modify(file, fm + text);
      },
      openFile: (file: TFile) => this.app.workspace.getLeaf(false).openFile(file),
    };
  }

  /** Writes the weekly update for a week into Reports/ and returns the email text. */
  async writeWeekly(w: Window): Promise<{ file: TFile; text: string; subject: string }> {
    const s = this.settings;
    const checkins: Checkin[] = [];
    const prefix = normalizePath(s.checkinsFolder) + "/";
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!f.path.startsWith(prefix) || !/^\d{4}-\d{2}-\d{2}$/.test(f.basename)) continue;
      const wk = weekOfDay(f.basename, s.weekEndDay, s.weekEndHour);
      if (wk.to.getTime() === w.to.getTime()) checkins.push(parseCheckin(await this.app.vault.read(f), f.basename));
    }
    const report = await this.weekReport(w);
    const name = s.signature || s.author;
    const vars = weeklyVars(checkins, report, { supervisor: s.supervisorName, name }, w);
    const tf = this.app.vault.getAbstractFileByPath(normalizePath(`${s.templatesFolder}/Weekly update.md`));
    const template = tf instanceof TFile ? await this.app.vault.read(tf) : DEFAULT_WEEKLY_EMAIL;
    const text = fillWeekly(template, vars);
    const subject = emailSubject(w, name);
    const end = isoDay(w.to);
    const fm = `---\ntype: report\nkind: weekly-update\nweek_ending: ${end}\ncheckins: ${checkins.length}\ntags:\n  - report\n---\n`;
    const path = normalizePath(`${s.reportsFolder}/Weekly update ${end}.md`);
    let file = this.app.vault.getAbstractFileByPath(path);
    if (file instanceof TFile) await this.app.vault.modify(file, fm + text);
    else {
      await this.ensureFolder(s.reportsFolder);
      file = await this.app.vault.create(path, fm + text);
    }
    return { file: file as TFile, text, subject };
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
          const slot = this.allocate(input.project);
          const id = slot.id;
          const template = await this.readTemplate(input.template, "experiment");
          const vars: Vars = {
            ...this.baseVars(),
            id,
            title: input.title,
            project: input.project ? `[[${input.project}]]` : "",
            project_name: input.project,
            notebook: slot.notebook ? String(slot.notebook) : "",
            page: slot.page ? String(slot.page) : "",
          };
          const file = await this.createNote(slot.folder, safeFileName(`${id} ${input.title}`), template, vars);
          await this.placeOnPage(file, slot);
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
          const project = String(fm.project ?? "").replace(/^\[\[|\]\]$/g, "").split("|")[0];
          const slot = this.allocate(project);
          const id = slot.id;
          const title = v.title?.trim() || `${oldTitle} (repeat)`;
          const text = await this.app.vault.read(file);
          const fmBlock = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(text)?.[0] ?? "";
          const body = retitleHeading(stripFrontmatter(text), oldId, id, title);
          const folder = slot.notebook ? slot.folder : (file.parent?.path ?? this.settings.experimentsFolder);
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
          await this.placeOnPage(copy, slot);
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
