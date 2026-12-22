# Chemistry lab notebook for Obsidian

An electronic lab notebook for synthetic chemistry and electrochemistry. Notes are plain Markdown files,
opened in [Obsidian](https://obsidian.md) (free). It comes with an example project and three experiments.

## Get started

1. Download the vault: the green **Code** button → **Download ZIP**, then unzip it. You need only the `vault` folder;
   rename it as you like. (Or download the `Chemistry-Lab-Notebook` file from the latest run under **Actions**.)
2. In Obsidian: **Open folder as vault** → choose that folder → **Trust author and enable plugins**.
3. Open the note `Start here`. It explains every command and code block.
4. Settings → **Chem Notebook**: enter your name and an ID prefix (your initials give experiments AB-001, AB-002, …).

The example project, EX-001 to EX-003, the three compounds and the files in `Data/` are made up or simulated.
Delete them when you start.

## What it does

- **Experiments** get the next ID and a template: synthesis, electrochemistry or general. Each links to its project.
- **Reagent tables** compute mmol, mass and volume from equivalents, mol%, density, molarity and purity, and the
  yield of the product.
- **Formulas** with ligand abbreviations (`[Cp*IrCl2]2`, `Pd(PPh3)4`, `[nBu4N][PF6]`, solvates) give the molar mass,
  exact mass and the "Anal. Calcd" sentence, and flag elemental analyses off by more than ±0.4%.
- **HRMS** blocks give the calculated m/z for `[M+H]+`, `[M-Cl]+`, `[M]2+` and so on, the ppm error and the SI sentence.
- **Voltammograms** are plotted straight from CH Instruments, BioLogic, Gamry or CSV exports, referenced to Fc⁺/Fc,
  with Epa, Epc, E½ and ΔEp.
- **Faradaic efficiencies** of each electrolysis product, from the charge passed.
- **Dashboards** (Dataview) list running experiments, the characterization still to do, yields by project,
  electrochemistry runs and the compound inventory.
- **Literature notes** from a DOI, with an ACS-style citation from Crossref.

## Repository layout

| Path | What |
| ---- | ---- |
| [`vault/`](vault) | The Obsidian vault: templates, dashboards, example notes and both plugins, ready to open. |
| [`plugin/`](plugin) | TypeScript source and tests of the Chem Notebook plugin. See [`plugin/README.md`](plugin/README.md). |

The vault ships with [Dataview](https://github.com/blacksmithgu/obsidian-dataview) 0.5.68 (MIT, © 2021 Michael
Brenan; its license is in `vault/.obsidian/plugins/dataview/LICENSE`).

## Change the plugin

```bash
cd plugin
npm ci
npm test
npm run build
```

`npm run build` writes the plugin into `vault/.obsidian/plugins/chem-notebook/`. Commit the rebuilt `main.js` with
the source change: CI checks that they match.
