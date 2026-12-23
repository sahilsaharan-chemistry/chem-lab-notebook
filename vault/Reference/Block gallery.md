---
type: reference
tags:
  - reference
---
# Block gallery

Every calculator and plot the notebook adds, each with a small example. Switch to editing view (Ctrl/Cmd + E) to see what was typed; copy any block into your own notes, or insert it with the command palette ("Chem Notebook: Insert …"). Everything here works offline.

> [!example] Numbers on this page are made up to show the blocks; the data files marked *simulated* are not measurements.

## Structures and schemes

### `smiles`: structure, formula, masses, InChIKey
Drawn by the RDKit copy inside the plugin. One SMILES per line, with an optional label after `|`. `highlight:` takes SMARTS.

```smiles
c1ccc(-c2ccccn2)nc1 | 2,2′-bipyridine (bpy)
CC(=O)c1ccccc1 | acetophenone
highlight: C=O
```

### `scheme`: reaction scheme
```scheme
CC(=O)c1ccccc1 >> CC(O)c1ccccc1
above: [Cp*Ir(bpy)Cl]Cl (2 mol%)
below: PhOH, MeCN, −1.69 V vs Fc⁺/Fc
labels: 1 | 2
```

## Stoichiometry and solutions

### `reagents`: reagent table
Amounts from equivalents; densities of common liquids and the formula of any compound note you link are filled in for you (marked *).

```reagents
scale: 0.50 mmol
[[Acetophenone]] | 1.0 equiv | limiting
Triethylamine | 2.0 equiv
[[TBAPF6]] | 0.10 M | 5 mL | electrolyte
MeCN | 5 mL | solvent
1-Phenylethanol | C8H10O | product
```

### `solution`: making and diluting solutions
```solution
10 mL | 0.10 M | TBAPF6
1.0 M → 10 mM | 10 mL
12.3 mg | 5 mL | C10H8N2
150 µL | Et3N
```

## Characterization

### `nmr`: NMR data → SI sentence, checks and a picture
Peaks as `shift | multiplicity | J | integral | assignment`, or paste a literature sentence. Signals of common solvents and impurities are flagged.

```nmr
nucleus: 1H
freq: 400
solvent: CDCl3
formula: C8H10O
7.38–7.25 | m | | 5H | Ph
4.89 | q | 6.5 | 1H | CH
1.95 | br s | | 1H | OH
1.49 | d | 6.5 | 3H | CH3
```

```nmr
¹³C{¹H} NMR (101 MHz, CDCl3) δ 145.9, 128.6, 127.5, 125.5, 70.5, 25.2.
```

### `qnmr`: NMR yield with an internal standard
```qnmr
standard: 1,3,5-trimethoxybenzene | 0.050 mmol | C9H12O3 | 3H | 1.00
scale: 0.100 mmol
1-phenylethanol | 1H | 0.96 | C8H10O
pinacol | 2H | 0.12 | C16H18O2
```

### `hrms`: exact mass and isotope pattern
```hrms
formula: [Cp*Ir(bpy)Cl]Cl
ion: [M-Cl]+
found: 519.1170
```

### `formula`: molar mass and elemental analysis
```formula
C20H23Cl2IrN2·0.5CH2Cl2
found: C 41.10, H 4.12, N 4.70
```

### `tlc`: TLC plate and Rf values
```tlc
eluent: 20% EtOAc in hexanes
stain: KMnO4
front: 5.0 cm
SM | 3.1
co | 3.1, 1.6
rxn | 1.6, 0.4 faint
```

### `plot`: spectra and any x–y data
`peaks:` labels the tallest maxima; with `conc:` and `path:` you get ε.

```plot
file: Data/UV-vis Ir-bpy-Cl in MeCN (simulated).csv
label: [Cp*Ir(bpy)Cl]Cl, 50 µM (simulated)
xlabel: λ (nm)
ylabel: A
peaks: 3
conc: 50 µM
path: 1 cm
```

## Electrochemistry

### `cv`: voltammograms
```cv
file: Data/EX-1-002 ferrocene (simulated).csv
label: 1 mM ferrocene (simulated)
peaks: true
```

### `scanrate`: Randles–Ševčík analysis
```scanrate
n: 1
area: 0.0707 cm2
conc: 1.0 mM
v (mV/s) | ipa (µA) | ipc (µA)
25 | 10.2 | -9.9
50 | 14.4 | -14.0
100 | 20.4 | -19.8
200 | 28.8 | -28.0
400 | 40.8 | -39.6
```

### `potential`: reference electrode conversions
```potential
fc: 0.090 V vs Ag/AgNO3
-1.60 V vs Ag/AgNO3
-1.20 V vs SCE
```

### `ca`: electrolysis trace and charge
```ca
file: Data/EX-1-003 CPE current (simulated).csv
substrate: 100 µmol | 2 e
```

### `faradaic`: Faradaic efficiency (charge typed, or integrated from a file)
```faradaic
file: Data/EX-1-003 CPE current (simulated).csv
catalyst: 2.0 µmol
1-phenylethanol | 2 e | 48.0 µmol
H2 | 2 e | 22.5 µmol
```

### `turnover`: TON and TOF
```turnover
catalyst: 2 mol% | of 100 µmol
time: 3 h
1-phenylethanol | 48.0 µmol
```

### `calibration`: calibration curve and unknowns
```calibration
x: H2 (µmol)
y: GC peak area
0 | 0
5 | 10400
10 | 20900
20 | 41300
40 | 83100
unknown: EX-1-003 headspace | 46600
```

## Thermochemistry and bonding

### `thermo`: hydricity, pKa, E°, ΔG
```thermo
hydricity: pKa 23.3 | E -1.22 V
H2: hydricity 62 | pKa 12.65
acid: pKa 12.65
E: -1.22 V | n 2
K: 1e5
```

### `electrons`: electron count, oxidation state, d count, MLX class
```electrons
metal: Ir
charge: +1
Cp* | bpy | Cl
```

## Planning and safety

### `screen`: optimization table
```screen
outcome: yield
entry | catalyst | acid | E (V vs Fc) | yield (%)
1 | 2 mol% | PhOH | −1.69 | 48
2 | 2 mol% | TFE | −1.69 | 31
3 | 5 mol% | PhOH | −1.69 | 63
4 | 5 mol% | PhOH | −1.59 | 57
5 | none | PhOH | −1.69 | 4
```

### `hazards`: GHS summary
Rows can be compound notes (`[[TBAPF6]]`): their `hazards` property is used.

```hazards
Acetonitrile | H225, H302, H312, H332, H319
[[TBAPF6]]
Phenol | H301, H311, H331, H314, H341, H373
ppe: nitrile gloves, goggles, fume hood
```

## Reference tables (`chemref`)
Write one of: `elements`, `element: Ir`, `nmr-solvents`, `impurities`, `nmr-references`, `electrodes`, `liquids`, `ligands`, `abbreviations`, `ghs`, `constants`. Add `filter:` to narrow a long table.

```chemref
elements
```
