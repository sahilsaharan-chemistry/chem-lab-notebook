# Chemistry lab notebook for Obsidian

An electronic lab notebook for synthetic chemistry, electrochemistry and organometallic chemistry. Notes are plain
Markdown files, opened in [Obsidian](https://obsidian.md) (free). Everything it needs is in this repository and it
works offline; the only online feature, DOI look-up at Crossref, can be switched off in the settings.

## Get started

1. Download the vault: the green **Code** button → **Download ZIP**, then unzip it. You need only the `vault` folder;
   rename it as you like. (Or download the `Chemistry-Lab-Notebook` file from the latest run under **Actions**.)
2. In Obsidian: **Open folder as vault** → choose that folder → **Trust author and enable plugins**.
3. Open the note `Start here`, then `Reference/Block gallery`, which shows every calculator with an example.
4. Settings → **Chem Notebook**: enter your name and an ID prefix (your initials give experiments AB-001, AB-002, …).

The example project, EX-001 to EX-003, the example compounds and the files in `Data/` are made up or simulated
(they are tagged `example`). Delete them when you start.

## What it does

**Notebook**
- **Experiments** get the next ID and a template (synthesis, electrochemistry, screening, general) and link to
  their project. Repeat one with a click; drag cards between status columns on the **experiment board**.
- **Templates** for compounds, projects, papers, meetings, weekly reports, protocols and instruments.
- **Dashboards** (Dataview) and **Bases** views: running experiments, characterization still to do, yields,
  electrochemistry runs, inventory by location, safety, papers to read.
- **Exports**: experiments as CSV, literature as BibTeX, and a compiled **supporting information** note that turns
  the NMR, HRMS and elemental-analysis blocks of a project into SI text.

**Calculators and plots** (code blocks that update as you type)
- `reagents` (stoichiometry, reading formulas and densities from compound notes), `solution` (weighing and dilution).
- `smiles` and `scheme`: structures and reaction schemes drawn by RDKit, bundled for offline use, with formula,
  masses and InChIKey; **structure search** (substructure, similarity) across compound notes.
- `nmr` (SI sentence, integral check, solvent and impurity flags, schematic spectrum), `qnmr` (NMR yield),
  `hrms` (m/z, ppm error, isotope pattern), `formula` (molar mass, elemental analysis), `tlc` (drawn plate, Rf).
- `cv` (CH Instruments, BioLogic, Gamry or CSV files; Fc⁺/Fc referencing; peak analysis), `scanrate`
  (Randles–Ševčík, diffusion coefficient), `potential` (reference-electrode conversions), `ca` (electrolysis trace,
  charge), `faradaic` (Faradaic efficiency, gas products, TON), `turnover`, `calibration`, `plot` (UV-vis, IR, any
  x–y data; ε from Beer–Lambert).
- `thermo` (hydricity, pKa, E°, ΔG and K; H₂ evolution vs hydrogenation driving force), `electrons` (electron count,
  oxidation state, d count, MLX class), `screen` (optimization tables), `hazards` (GHS pictograms and statements).
- `chemref` reference tables: periodic table with isotopes, NMR solvents and impurities, reference electrodes,
  liquid densities, ligand classes, GHS statements, constants.
- A peak finder that matches an m/z against [M+H]⁺, [M+Na]⁺, [M−Cl]⁺ … of every compound in the notebook.

## Repository layout

| Path | What |
| ---- | ---- |
| [`vault/`](vault) | The Obsidian vault: templates, dashboards, example notes and both plugins, ready to open. |
| [`plugin/`](plugin) | TypeScript source and tests of the Chem Notebook plugin. See [`plugin/README.md`](plugin/README.md). |

The vault ships with two third-party components, each with its license next to it:

- [Dataview](https://github.com/blacksmithgu/obsidian-dataview) 0.5.68, MIT License, © 2021 Michael Brenan
  (`vault/.obsidian/plugins/dataview/LICENSE`).
- [RDKit](https://www.rdkit.org) MinimalLib 2026.9.3 (WebAssembly build from the npm package `@rdkit/rdkit`),
  BSD 3-Clause License (`vault/.obsidian/plugins/chem-notebook/rdkit/LICENSE.txt`).

## Change the plugin

```bash
cd plugin
npm ci
npm test
npm run build
```

`npm run build` writes the plugin into `vault/.obsidian/plugins/chem-notebook/`. Commit the rebuilt `main.js` with
the source change: CI checks that they match.
