---
type: guide
---
# Chemistry lab notebook

An electronic lab notebook for synthetic and electrochemistry work, kept as plain Markdown files in this folder. Open it in either of two ways; both read and write the same files:

- **The website**, <https://sahilsaharan-chemistry.github.io/chem-lab-notebook/>, in Edge or Chrome: *Open a folder on this computer* and choose this folder. Nothing is uploaded; the page reads and writes the folder on your computer. It can be installed as an app (Settings → Install) and then works without internet.
- **[Obsidian](https://obsidian.md)**, with the two plugins that ship with the folder: **Dataview** (tables of your notes) and **Chem Notebook** (the chemistry tools below).

Keep the folder inside **Box Drive** (or OneDrive) and Box backs up every change.

> [!tip] First time
> 1. In Obsidian only: when it asks whether you trust this vault's author, choose **Trust author and enable plugins**.
> 2. Settings → **Chem Notebook**: your name, an ID prefix (your initials: `SS` gives pages SS-1-001, SS-1-002, …), and for the weekly update your supervisor's name and your signature.
> 3. Look through the example project, [[Example - Ir bipyridine complexes]], and the [[Block gallery]]. When you are done, delete the project, `Experiments/Notebook 01` with EX-1-001 to EX-1-003, the example compounds and the files in `Data/` (they are tagged `example`; the data files are simulated). Your own first page will then be SS-1-001 again.

## Notebooks and pages
Like a paper lab notebook: every experiment is the next **page** of the current **notebook**. Page 47 of notebook 3 has the ID `SS-3-047`, the properties `notebook: 3` and `page: 47`, and lives in `Experiments/Notebook 03/`. Each notebook has a contents page (`Notebook 03.md`) that lists its pages.

- *Start a new notebook*: the next notebook; pages start again at 1. Settings → *Pages per notebook* moves on by itself after, say, 150 pages.
- *Go to notebook page*: type `3-47` (or `3.47`, or the ID).
- Settings → *Numbering* → *Plain* gives one running number instead (SS-001, SS-002, …).

## Daily check-in and weekly update
The **Check-in** button (calendar with a tick; on the website it is in the top bar) asks five questions once a day, the sections of the weekly email to your supervisor:

1. What did you complete today?
2. What are you working on now, and when do you expect to finish?
3. Any challenges or issues?
4. Do you need feedback, a decision or guidance?
5. Your top 2–3 priorities.

What the notebook saw that day (pages started or finished, sections edited, yields, NMR done …) is listed above the first question, ready to add. Answers are saved in `Check-ins/` (one note per day).

The week runs **Friday to Thursday 5:00 pm** (Settings → *The week ends on*). On Thursday, *Write the weekly update* fills the email from the week's check-ins and the notebook's record, saves it in `Reports/`, and lets you copy it or open it in your email app. The wording comes from [[Weekly update]] in `Templates/`; change it there.

The record of what changed is kept inside this folder, in `.chem-notebook/activity/` (switch it off in Settings).

## Daily use
| To… | Do this |
| --- | ------- |
| Start an experiment | Flask icon, or Ctrl/Cmd+P → *New experiment*. It becomes the next page of the current notebook, with a template (synthesis, electrochemistry, screening, general) and a link to its project. |
| Repeat one | Ctrl/Cmd+P → *Repeat this experiment*: a copy on the next page, with today's date and a `repeat_of` link back. |
| Answer today's check-in | **Check-in** button, or *Daily check-in* |
| Write the weekly email | **Check-in** button → *Write the weekly update* |
| See all experiments by status | Board icon in the ribbon, or *Open experiment board*. Drag a card to another column to change its status. |
| Change a status | *Set experiment status* (the list is in Settings → Chem Notebook → Statuses) |
| Log an observation | *Insert time stamp*: inside the Observations table it adds a new row with the time. |
| Start a project | *New project* |
| Add a compound | *New compound*: a SMILES fills in the formula, molar mass and InChIKey (offline, with the bundled RDKit). |
| Find a structure | *Structure search*: substructure, similarity or exact match over every note with a `smiles` property. |
| Identify an MS peak | *What is this peak?*: compares an m/z with [M]⁺, [M+H]⁺, [M+Na]⁺, [M−Cl]⁺ … of every note with a formula. |
| File a paper | *New literature note from DOI* (details from Crossref; see "Offline" below) |
| Meetings, reports, protocols, instruments | *New note from template* |
| Plot an instrument file | Drop the file into `Data/`, then *Insert a block for a data file*. |
| Weigh something | *Molar mass calculator* |
| Write up | *Copy characterization text* (one note) or *Compile supporting information* (a whole project), *Export experiments as CSV*, *Export literature notes as BibTeX*. Files go to `Exports/`. |
| Keep a day log | *Open today's daily note* (in `Journal/`) |
| See everything open | [[Lab dashboard]], [[Electrochemistry]], [[Compounds]], [[Inventory]], [[Safety]], [[Yields and products]]; sortable tables in [[Experiments.base|Experiments]] and [[Compounds.base|Compounds]] |

## The chemistry blocks
Type these as fenced code blocks in any note, or Ctrl/Cmd+P → *Insert …*. They recalculate as you type. **[[Block gallery]] shows every one with an example**; the most used are described below.

| Block | What it does |
| ----- | ------------ |
| `reagents` | stoichiometry table: equivalents, mmol, mass, volume, yield; reads formulas and densities from compound notes |
| `solution` | how much to weigh or pipette for a solution or dilution |
| `smiles`, `scheme` | structures and reaction schemes from SMILES (RDKit, offline), with formula, masses and InChIKey |
| `nmr` | NMR peak list → SI sentence, integral check, solvent/impurity flags, schematic spectrum |
| `qnmr` | NMR yield against an internal standard |
| `hrms` | calculated m/z, ppm error, isotope pattern |
| `formula` | molar mass, composition, elemental analysis |
| `tlc` | TLC plate drawing and Rf values |
| `plot` (or `spectrum`) | any x–y file: UV-vis, IR, GC traces …; peak labels, ε from Beer–Lambert |
| `cv` | voltammograms from potentiostat files, peak analysis |
| `scanrate` | Randles–Ševčík: ip vs v^½, diffusion coefficient, log–log slope |
| `potential` | convert potentials between SCE, Ag/AgCl, SHE, RHE, Fc⁺/Fc and pseudo-references |
| `ca` | electrolysis current vs time, charge passed, F per mol substrate |
| `faradaic` | Faradaic efficiency (charge typed or integrated from a file), gas products from headspace %, TON |
| `turnover` | TON and TOF |
| `calibration` | linear calibration with standard errors; reads unknowns |
| `thermo` | hydricity, pKa, E°, ΔG and K conversions; H₂ evolution vs hydrogenation driving force |
| `electrons` | 18-electron count, oxidation state, d count, MLX class |
| `screen` | optimization table: highlights the best entry and what changed |
| `hazards` | GHS pictograms, signal word and H statements for a procedure |
| `chemref` | reference tables: periodic table, NMR solvents, impurities, electrodes, liquids, ligands, GHS, constants |

### `reagents`: stoichiometry table
````
```reagents
4-bromoanisole | C7H7BrO | 187 mg | limiting
nBuLi | 1.1 equiv | 1.6 M in hexanes
B(OiPr)3 | 1.5 equiv | 0.815 g/mL
THF | 5 mL | solvent
4-methoxyphenylboronic acid | C7H9BO3 | product | 120 mg
```
````
One line per reagent: the name, then cells in any order separated by `|`:
- **Amount**: `1.2 equiv`, `5 mol%`, or a quantity you used (`187 mg`, `150 µL`, `0.50 mmol`).
- **Formula** (`C10H8N2`) or **molar mass** (`156.19 g/mol`). If the name is itself a formula (`bpy`, `MeOH`, `[Cp*IrCl2]2`), it is used.
- **Density** `0.726 g/mL` for neat liquids, **concentration** `1.6 M` for solutions, **purity** `60 wt%` (NaH in oil).
- **Role**: `limiting`, `catalyst`, `ligand`, `additive`, `base`, `acid`, `electrolyte`, `standard`, `solvent`, `product`.

The scale (1.00 equiv) is the `scale:` line, or else the reagent marked `limiting`, or else the first reagent with an amount. A `product` line with the mass you isolated gives the yield. Catalysts usually go in as `5 mol%`. Solvent volumes (or `volume: 10 mL`) give the concentration. **Copy table** gives a Markdown table for reports.

### `formula`: molar mass and elemental analysis
````
```formula
C20H24Cl2IrN2·0.5CH2Cl2
found: C 42.10, H 4.31, N 4.85
```
````
Molar mass, exact mass, composition and the "Anal. Calcd for … Found: …" sentence. Differences above ±0.4% are flagged.

### `hrms`: calculated m/z
````
```hrms
formula: C25H19Cl2N3
ion: [M+H]+
found: 432.1053
```
````
`formula` is the neutral molecule M (or write a charged formula such as `[Ru(bpy)3]2+` and leave out `ion`). Ions: `[M+H]+`, `[M+Na]+`, `[M+K]+`, `[M+NH4]+`, `[M-Cl]+`, `[M-H]-`, `[2M+Na]+`, `[M+2H]2+`, `M+`. The SI sentence and the ppm error are computed with the electron mass included.

### `cv`: voltammograms from potentiostat files
````
```cv
title: CV, 100 mV/s
file: Data/EX-010 blank.csv
label: electrolyte only
file: Data/EX-010 catalyst.csv
label: 1 mM catalyst
peaks: true
fc: 0.090
```
````
Export your scans as text into `Data/` (drag the file onto the Obsidian window). Reads CH Instruments `.txt`/`.csv`, BioLogic `.mpt` (pick columns with `x: Ewe/V` and `y: <I>/mA`), Gamry `.DTA` (`x: Vf`, `y: Im`) and any two-column CSV. Options:
- `fc: 0.090`: E½ of Fc⁺/Fc against your reference, so the axis reads vs Fc⁺/Fc. Or `reference: Ag/AgCl` to only label the axis, or `shift: -0.2` to offset.
- `convention: US` for cathodic-positive data (the potential axis is reversed).
- `area: 0.0707 cm2` plots current density.
- `peaks: true` lists Epa, Epc, E½ and ΔEp. Put it under a `file:` line to do this for that file only.
- `y_unit: mA` (or `µA`) when the file's header doesn't give the current unit.

### `faradaic`: Faradaic efficiency
````
```faradaic
charge: 15.0 C
substrate: 100 µmol | 2 e
1-phenylethanol | 2 e | 48.0 µmol
H2 | 2 e | 22.5 µmol
formate | 2 e | 3.1 mM | 5 mL
```
````
FE = n·F·amount / charge for each product, plus the total. For a constant-current run write `current: 2 mA` and `time: 90 min` instead of `charge`.

### Formulas the tools understand
Brackets, dimers, charges and solvates: `[Cp*IrCl2]2`, `[Ru(bpy)3]2+`, `CuSO4·5H2O`, `C20H24Cl2IrN2·0.5CH2Cl2`. Abbreviations: Me, Et, nPr, iPr, Bu, nBu, tBu, Cy, Ph, Bn, Mes, Dipp, Ad, Ac, Bz, Piv, Tf, Ts, Ms, Boc, Cbz, Fmoc, TMS, TES, TBS, TIPS, TBDPS, pin, Cp, Cp*, Ind, Tp, Tp*, cod, nbd, dba, acac, hfac, py, bpy, dtbbpy, phen, tpy, en, tmeda, dppm, dppe, dppp, dppf, dmpe, Xantphos, IMes, SIMes, IPr, SIPr, BArF, THF, DMF, DMSO, DME, DCM, TFA, DMAP, DBU, DIPEA, so `Pd(PPh3)4`, `PtBu3`, `Cu(OTf)2`, `[nBu4N][PF6]` and `HBpin` all work. Molar masses use IUPAC standard atomic weights; exact masses use the most abundant isotope of each element.

## How the notes are organized
| Folder | What's in it |
| ------ | ------------ |
| `Experiments/` | one folder per notebook (`Notebook 01`, `Notebook 02`, …), one note per page, named by ID |
| `Check-ins/` | the daily check-in answers |
| `Reports/` | weekly update emails |
| `Projects/` | one note per project; lists its experiments and open tasks |
| `Compounds/` | inventory and characterization, linked from the experiments that make or use them |
| `Literature/` | paper notes from DOIs |
| `Journal/` | daily notes |
| `Data/` | spectra, CV exports, photos, ChemDraw files (pasted images land here too) |
| `Templates/` | the note templates; edit them freely. A template whose name starts with "Experiment" appears in the New experiment dialog |
| `Dashboards/` | Dataview tables and Bases views across the notebook |
| `Reference/` | the [[Block gallery]], periodic table, NMR solvent and electrochemistry tables |
| `Exports/` | CSV, BibTeX and compiled SI notes the export commands write |

Properties at the top of each note (`status`, `yield`, `product`, `nmr`, `hrms`, `e_half_vs_fc`, …) feed the dashboards. Link generously: `[[EX-1-001]]` works as well as the full file name, and links in properties (`product: "[[Ir-bpy-Cl]]"`) count.

## Good practice
- Write the procedure as you go, with times. Don't tidy afterwards; add a dated note instead.
- Keep raw instrument files in `Data/` with the experiment ID in the file name.
- Back up: keep the folder in Box Drive, OneDrive or another synced folder, or download a ZIP from the website's Settings. Check what your institution requires for notebooks (retention, witnessing). Export a note with *Export to PDF* when you need a fixed copy.

## Offline
Everything runs on your computer: the element data, NMR tables, the GHS list and RDKit (for structures) are inside the plugin folder, and the website keeps a copy of itself for use without internet. The one feature that goes online is *New literature note from DOI*, which asks Crossref (api.crossref.org) for a paper's details. Turn it off in Settings → Chem Notebook → **Look up DOIs at Crossref** to keep the notebook fully offline; the command then makes a note with the DOI for you to fill in.

## Settings worth knowing
Settings → Chem Notebook: your name and ID prefix, notebook numbering (current notebook, pages per notebook), the weekly update (supervisor, signature, when the week ends, the daily reminder), the status list (board columns), default NMR frequency and solvent, voltammogram convention (IUPAC or US), isotope patterns in `hrms`, structure drawing, 12/24-hour time stamps, and every folder name.

## Included software
- **Dataview** 0.5.68 by Michael Brenan, MIT License (`.obsidian/plugins/dataview/`).
- **RDKit** MinimalLib 2026.9.3, BSD 3-Clause License (`.obsidian/plugins/chem-notebook/rdkit/`, with its license text).
- **Chem Notebook**, the plugin made for this notebook; its source is in the `plugin/` folder of the repository this vault comes from.
