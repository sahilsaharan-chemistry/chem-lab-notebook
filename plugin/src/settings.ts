import { App, PluginSettingTab, Setting } from "obsidian";
import type ChemNotebookPlugin from "./main.ts";

export interface ChemNotebookSettings {
  author: string;
  idPrefix: string;
  idDigits: number;
  /** notebook: IDs PREFIX-<notebook>-<page>, a folder per notebook; sequential: PREFIX-001, PREFIX-002, … */
  numbering: "notebook" | "sequential";
  /** The notebook new pages go into. */
  notebook: number;
  /** Start the next notebook automatically after this many pages (0: never). */
  pagesPerNotebook: number;
  experimentsFolder: string;
  projectsFolder: string;
  compoundsFolder: string;
  literatureFolder: string;
  templatesFolder: string;
  dataFolder: string;
  exportsFolder: string;
  folderPerProject: boolean;
  statuses: string;
  /** The one feature that uses the internet: DOI look-up at Crossref. */
  allowCrossref: boolean;
  nmrFrequency: number;
  nmrSolvent: string;
  nmrPicture: boolean;
  cvConvention: "IUPAC" | "US";
  isotopePattern: boolean;
  rdkit: boolean;
  timeFormat: "24h" | "12h";
  /** Weekly update email: greeting and signature. */
  supervisorName: string;
  supervisorEmail: string;
  signature: string;
  /** The week ends on this weekday (0 Sunday … 4 Thursday) at this hour. */
  weekEndDay: number;
  weekEndHour: number;
  checkinsFolder: string;
  reportsFolder: string;
  /** Remind once a day to answer the check-in. */
  checkinReminder: boolean;
  /** Record what changed in which note, for the weekly update. */
  activityLog: boolean;
}

export const DEFAULT_SETTINGS: ChemNotebookSettings = {
  author: "",
  idPrefix: "EX",
  idDigits: 3,
  numbering: "notebook",
  notebook: 1,
  pagesPerNotebook: 0,
  experimentsFolder: "Experiments",
  projectsFolder: "Projects",
  compoundsFolder: "Compounds",
  literatureFolder: "Literature",
  templatesFolder: "Templates",
  dataFolder: "Data",
  exportsFolder: "Exports",
  folderPerProject: false,
  statuses: "planned, running, analysis, done, failed, on hold",
  allowCrossref: true,
  nmrFrequency: 400,
  nmrSolvent: "CDCl3",
  nmrPicture: true,
  cvConvention: "IUPAC",
  isotopePattern: true,
  rdkit: true,
  timeFormat: "24h",
  supervisorName: "",
  supervisorEmail: "",
  signature: "",
  weekEndDay: 4,
  weekEndHour: 17,
  checkinsFolder: "Check-ins",
  reportsFolder: "Reports",
  checkinReminder: true,
  activityLog: true,
};

export class ChemNotebookSettingTab extends PluginSettingTab {
  plugin: ChemNotebookPlugin;

  constructor(app: App, plugin: ChemNotebookPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    const s = this.plugin.settings;
    const save = () => this.plugin.saveSettings();

    new Setting(containerEl).setName("Experiments").setHeading();
    new Setting(containerEl)
      .setName("Your name or initials")
      .setDesc("Written into the author property of new notes.")
      .addText((t) => t.setPlaceholder("e.g. A. Chemist").setValue(s.author).onChange(async (v) => { s.author = v.trim(); await save(); }));
    new Setting(containerEl)
      .setName("Experiment ID prefix")
      .setDesc("Your initials work well: SS gives SS-3-047 (notebook 3, page 47), or SS-001 with plain numbering.")
      .addText((t) => t.setValue(s.idPrefix).onChange(async (v) => { s.idPrefix = v.trim().replace(/[^A-Za-z0-9.]/g, "") || "EX"; await save(); }));
    new Setting(containerEl)
      .setName("Numbering")
      .setDesc("Notebook and page: like a paper notebook, each experiment is the next page of the current notebook and is saved in Experiments/Notebook 03/. Plain: one running number in one folder.")
      .addDropdown((d) =>
        d.addOptions({ notebook: "Notebook and page (SS-3-047)", sequential: "Plain (SS-047)" }).setValue(s.numbering).onChange(async (v) => {
          s.numbering = v as "notebook" | "sequential";
          await save();
          this.display();
        }),
      );
    if (s.numbering === "notebook") {
      new Setting(containerEl)
        .setName("Current notebook")
        .setDesc("New pages go into this notebook. “Start a new notebook” in the command list moves on to the next one.")
        .addText((t) => t.setValue(String(s.notebook)).onChange(async (v) => { const n = parseInt(v, 10); if (n > 0) { s.notebook = n; await save(); } }));
      new Setting(containerEl)
        .setName("Pages per notebook")
        .setDesc("Start the next notebook automatically after this many pages, e.g. 150 to match a paper notebook. 0 never moves on by itself.")
        .addText((t) => t.setValue(String(s.pagesPerNotebook)).onChange(async (v) => { s.pagesPerNotebook = Math.max(0, parseInt(v, 10) || 0); await save(); }));
    }
    new Setting(containerEl)
      .setName(s.numbering === "notebook" ? "Digits in the page number" : "Digits in the number")
      .addDropdown((d) => d.addOptions({ "3": "3 (001)", "4": "4 (0001)" }).setValue(String(s.idDigits)).onChange(async (v) => { s.idDigits = parseInt(v, 10); await save(); }));
    if (s.numbering === "sequential") {
      new Setting(containerEl)
        .setName("Subfolder per project")
        .setDesc("Put new experiments in Experiments/<project>/ instead of one folder.")
        .addToggle((t) => t.setValue(s.folderPerProject).onChange(async (v) => { s.folderPerProject = v; await save(); }));
    }
    new Setting(containerEl)
      .setName("Statuses")
      .setDesc("Columns of the experiment board and choices of “Set experiment status”, in order, separated by commas.")
      .addText((t) => t.setValue(s.statuses).onChange(async (v) => { s.statuses = v || DEFAULT_SETTINGS.statuses; await save(); }));
    new Setting(containerEl)
      .setName("Time stamps")
      .addDropdown((d) => d.addOptions({ "24h": "24-hour (14:05)", "12h": "12-hour (2:05 PM)" }).setValue(s.timeFormat).onChange(async (v) => { s.timeFormat = v as "24h" | "12h"; await save(); }));

    new Setting(containerEl).setName("Check-ins and weekly update").setHeading();
    new Setting(containerEl)
      .setName("Supervisor's name")
      .setDesc("For the greeting: “Dear Dr. …,”.")
      .addText((t) => t.setPlaceholder("e.g. Smith").setValue(s.supervisorName).onChange(async (v) => { s.supervisorName = v.trim().replace(/^dr\.?\s+/i, ""); await save(); }));
    new Setting(containerEl)
      .setName("Supervisor's email (optional)")
      .setDesc("Fills the “To” field when you choose “Open in my email app”. Stays in this notebook.")
      .addText((t) => t.setValue(s.supervisorEmail).onChange(async (v) => { s.supervisorEmail = v.trim(); await save(); }));
    new Setting(containerEl)
      .setName("Your name for the signature")
      .addText((t) => t.setPlaceholder(s.author || "Your name").setValue(s.signature).onChange(async (v) => { s.signature = v.trim(); await save(); }));
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    new Setting(containerEl)
      .setName("The week ends on")
      .setDesc("Check-ins and notebook changes up to this time go into that week's update. Default: Thursday 5 pm, so the week runs Friday to Thursday.")
      .addDropdown((d) => d.addOptions(Object.fromEntries(days.map((x, i) => [String(i), x]))).setValue(String(s.weekEndDay)).onChange(async (v) => { s.weekEndDay = parseInt(v, 10); await save(); }))
      .addDropdown((d) =>
        d
          .addOptions(Object.fromEntries(Array.from({ length: 24 }, (_, h) => [String(h), `${h % 12 || 12}:00 ${h < 12 ? "am" : "pm"}`])))
          .setValue(String(s.weekEndHour))
          .onChange(async (v) => { s.weekEndHour = parseInt(v, 10); await save(); }),
      );
    new Setting(containerEl)
      .setName("Daily reminder")
      .setDesc("Once a day, ask the check-in questions if today's check-in is not answered yet.")
      .addToggle((t) => t.setValue(s.checkinReminder).onChange(async (v) => { s.checkinReminder = v; await save(); }));
    new Setting(containerEl)
      .setName("Keep a record of changes")
      .setDesc("Notes which pages you created, which sections you edited and which properties changed (status, yield, NMR…), so the weekly update can list them. Saved inside the notebook in .chem-notebook/activity.")
      .addToggle((t) => t.setValue(s.activityLog).onChange(async (v) => { s.activityLog = v; await save(); }));

    new Setting(containerEl).setName("Blocks").setHeading();
    new Setting(containerEl)
      .setName("Default NMR frequency (MHz)")
      .setDesc("Used by nmr blocks that do not say freq:. ¹³C and other nuclei are scaled from the ¹H value.")
      .addText((t) => t.setValue(String(s.nmrFrequency)).onChange(async (v) => { s.nmrFrequency = parseFloat(v) || 400; await save(); }));
    new Setting(containerEl)
      .setName("Default NMR solvent")
      .addText((t) => t.setValue(s.nmrSolvent).onChange(async (v) => { s.nmrSolvent = v.trim() || "CDCl3"; await save(); }));
    new Setting(containerEl)
      .setName("Draw schematic NMR spectra")
      .addToggle((t) => t.setValue(s.nmrPicture).onChange(async (v) => { s.nmrPicture = v; await save(); }));
    new Setting(containerEl)
      .setName("Voltammogram convention")
      .setDesc("IUPAC: positive potentials to the right, oxidation current positive. US: the axis is reversed.")
      .addDropdown((d) => d.addOptions({ IUPAC: "IUPAC", US: "US (polarographic)" }).setValue(s.cvConvention).onChange(async (v) => { s.cvConvention = v as "IUPAC" | "US"; await save(); }));
    new Setting(containerEl)
      .setName("Isotope pattern in HRMS blocks")
      .addToggle((t) => t.setValue(s.isotopePattern).onChange(async (v) => { s.isotopePattern = v; await save(); }));
    new Setting(containerEl)
      .setName("Structures with RDKit")
      .setDesc("Draws smiles and scheme blocks and runs structure search with the RDKit copy in the plugin folder (no internet).")
      .addToggle((t) => t.setValue(s.rdkit).onChange(async (v) => { s.rdkit = v; await save(); }));

    new Setting(containerEl).setName("Internet").setHeading();
    new Setting(containerEl)
      .setName("Look up DOIs at Crossref")
      .setDesc("The only feature that goes online: “New literature note from DOI” asks api.crossref.org for the title, authors and journal. Turn off to keep the notebook fully offline; the command then makes a note you fill in by hand.")
      .addToggle((t) => t.setValue(s.allowCrossref).onChange(async (v) => { s.allowCrossref = v; await save(); }));

    new Setting(containerEl).setName("Folders").setHeading();
    const folder = (name: string, key: keyof ChemNotebookSettings) =>
      new Setting(containerEl).setName(name).addText((t) =>
        t.setValue(String(s[key])).onChange(async (v) => {
          (s as unknown as Record<string, string>)[key] = v.trim().replace(/^\/+|\/+$/g, "") || String(DEFAULT_SETTINGS[key]);
          await save();
        }),
      );
    folder("Experiments", "experimentsFolder");
    folder("Projects", "projectsFolder");
    folder("Compounds", "compoundsFolder");
    folder("Literature", "literatureFolder");
    folder("Templates", "templatesFolder");
    folder("Instrument data", "dataFolder");
    folder("Exports (CSV, BibTeX, SI)", "exportsFolder");
    folder("Daily check-ins", "checkinsFolder");
    folder("Weekly updates", "reportsFolder");
  }
}
