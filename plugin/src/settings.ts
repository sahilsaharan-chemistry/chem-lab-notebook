import { App, PluginSettingTab, Setting } from "obsidian";
import type ChemNotebookPlugin from "./main.ts";

export interface ChemNotebookSettings {
  author: string;
  idPrefix: string;
  idDigits: number;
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
}

export const DEFAULT_SETTINGS: ChemNotebookSettings = {
  author: "",
  idPrefix: "EX",
  idDigits: 3,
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
      .setDesc("IDs are PREFIX-001, PREFIX-002, … Your initials work well (e.g. AC gives AC-001). Changing it starts a new series.")
      .addText((t) => t.setValue(s.idPrefix).onChange(async (v) => { s.idPrefix = v.trim().replace(/[^A-Za-z0-9.]/g, "") || "EX"; await save(); }));
    new Setting(containerEl)
      .setName("Digits in the number")
      .addDropdown((d) => d.addOptions({ "3": "3 (001)", "4": "4 (0001)" }).setValue(String(s.idDigits)).onChange(async (v) => { s.idDigits = parseInt(v, 10); await save(); }));
    new Setting(containerEl)
      .setName("Subfolder per project")
      .setDesc("Put new experiments in Experiments/<project>/ instead of one folder.")
      .addToggle((t) => t.setValue(s.folderPerProject).onChange(async (v) => { s.folderPerProject = v; await save(); }));
    new Setting(containerEl)
      .setName("Statuses")
      .setDesc("Columns of the experiment board and choices of “Set experiment status”, in order, separated by commas.")
      .addText((t) => t.setValue(s.statuses).onChange(async (v) => { s.statuses = v || DEFAULT_SETTINGS.statuses; await save(); }));
    new Setting(containerEl)
      .setName("Time stamps")
      .addDropdown((d) => d.addOptions({ "24h": "24-hour (14:05)", "12h": "12-hour (2:05 PM)" }).setValue(s.timeFormat).onChange(async (v) => { s.timeFormat = v as "24h" | "12h"; await save(); }));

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
  }
}
