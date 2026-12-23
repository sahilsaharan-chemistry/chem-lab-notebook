---
type: experiment
kind: electrochemistry
id: EX-1-003
notebook: 1
page: 3
title: CPE of acetophenone with Ir-bpy-Cl
date: 2026-12-18
author: Example
project: "[[Example - Ir bipyridine complexes]]"
status: running
technique: CPE
analyte: "[[Ir-bpy-Cl]]"
substrate: "[[Acetophenone]]"
product: "[[1-Phenylethanol]]"
solvent: MeCN
electrolyte: 0.1 M [nBu4N][PF6]
working_electrode: carbon cloth (1 cm2)
counter_electrode: Pt mesh (fritted compartment)
reference_electrode: Ag/AgNO3 (0.01 M in MeCN)
potential_v: -1.60
charge_c: 14.9
fe_percent: 61.7
tags:
  - experiment
  - electrochemistry
  - example
aliases:
  - EX-1-003
---
# EX-1-003 · CPE of acetophenone with Ir-bpy-Cl

> [!example] Example note: the conditions and numbers are illustrative, not a real record.

> [!abstract] Aim
> Test [[Ir-bpy-Cl]] (from [[EX-1-001]]) as a precatalyst for electrocatalytic hydrogenation of acetophenone, and see how much charge goes to H₂.

## Cell and solutions
| Item | Details |
| ---- | ------- |
| Cell | H-cell, glass frit, 10 mL per side |
| Working electrode | carbon cloth, 1 cm² geometric |
| Counter electrode | Pt mesh, 0.1 M [nBu4N][PF6] + 0.1 M Et₃N in MeCN |
| Atmosphere | N₂, headspace sampled by GC at the end |

```reagents
volume: 10 mL
[[Acetophenone]] | 100 µmol | limiting
[Cp*Ir(bpy)Cl]Cl | 2 mol% | catalyst
[nBu4N][PF6] | 0.10 M | 10 mL | electrolyte
Phenol | C6H6O | 10 equiv | acid
MeCN | 10 mL | solvent
1,3,5-trimethoxybenzene | C9H12O3 | 0.5 equiv | standard
```

## Controlled-potential electrolysis
- Potential: −1.60 V vs Ag/AgNO₃ = −1.69 V vs Fc⁺/Fc (Fc⁺/Fc at +0.090 V, [[EX-1-002]]), 3 h, stirred.
- The current trace below is **simulated** (see the header of the file in `Data/`).

```scheme
CC(=O)c1ccccc1 >> CC(O)c1ccccc1
above: [Cp*Ir(bpy)Cl]Cl (2 mol%), PhOH
below: −1.69 V vs Fc⁺/Fc, MeCN, 3 h
labels: 1 | 2
```

```ca
title: Example: simulated electrolysis trace
file: Data/EX-1-003 CPE current (simulated).csv
substrate: 100 µmol | 2 e
```

```faradaic
file: Data/EX-1-003 CPE current (simulated).csv
catalyst: 2.0 µmol
substrate: 100 µmol | 2 e
1-phenylethanol | 2 e | 48.0 µmol
H2 | 2 e | 22.5 µmol
pinacol | 2 e | 3.0 µmol
```

## Product analysis
1-Phenylethanol and pinacol by ¹H NMR against 1,3,5-trimethoxybenzene (0.050 mmol, added after electrolysis):

```qnmr
standard: 1,3,5-trimethoxybenzene | 0.050 mmol | C9H12O3 | 3H | 1.00
scale: 100 µmol
1-phenylethanol | 1H | 0.32 | C8H10O
pinacol | 2H | 0.04 | C16H18O2
```

H₂ by GC of the headspace against a calibration curve (example values):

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

```turnover
catalyst: 2.0 µmol
time: 3 h
1-phenylethanol | 48.0 µmol
H2 | 22.5 µmol
```

## Does the catalyst have the driving force?
Illustrative values (not measured here): pKa and E°(M⁺/M⁻) of the iridium hydride in MeCN give its hydricity; with an acid of pKa 18 in MeCN, ketone hydrogenation is downhill while H₂ evolution is uphill. The `hydrogenation` line uses the default H⁺/H⁻ affinity of acetone (88 kcal/mol); give `substrate 85` to change it.

```thermo
hydricity: pKa 23.3 | E -1.22 V
H2: hydricity 55.1 | pKa 18.0
hydrogenation: hydricity 55.1 | pKa 18.0
```

## Conclusion and next steps
- [ ] Repeat without catalyst (background reduction on carbon cloth)
- [ ] Repeat at −1.50 V to see if less H₂ forms
