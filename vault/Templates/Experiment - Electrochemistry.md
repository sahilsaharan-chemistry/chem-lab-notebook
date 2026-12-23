---
type: experiment
kind: electrochemistry
id: "{{id}}"
notebook: "{{notebook}}"
page: "{{page}}"
title: "{{title}}"
date: "{{date}}"
author: "{{author}}"
project: "{{project}}"
status: planned
technique: CV
analyte:
solvent: MeCN
electrolyte: 0.1 M [nBu4N][PF6]
working_electrode: glassy carbon (3 mm)
counter_electrode: Pt wire
reference_electrode: Ag/AgNO3 (0.01 M in MeCN)
e_half_vs_fc:
potential_v:
charge_c:
fe_percent:
tags:
  - experiment
  - electrochemistry
aliases:
  - "{{id}}"
---
# {{id}} · {{title}}

> [!abstract] Aim
> What this measurement should tell you.

## Cell and solutions
| Item | Details |
| ---- | ------- |
| Cell | single compartment / H-cell (frit) — volume |
| Working electrode | polishing (alumina 0.05 µm), area |
| Counter electrode |  |
| Reference electrode | filling solution, last checked |
| Atmosphere | N2 / Ar sparge, glovebox |
| iR compensation | % / Ru = Ω |

```reagents
volume: 5 mL
[nBu4N][PF6] | 0.10 M | 5 mL | electrolyte
Analyte | C10H8N2 | 1.0 mM | 5 mL
Ferrocene | FeCp2 | 1.0 mM | 5 mL | standard
MeCN | 5 mL | solvent
```

## Referencing
Record a CV of ferrocene in the same electrolyte (or add it at the end) and put its E½ vs. your reference in `fc:` below; the plot then reads vs Fc⁺/Fc.

```potential
fc: 0.000 V vs Ag/AgNO3
-1.50 V vs Ag/AgNO3
```

## Cyclic voltammetry
Export each scan from the potentiostat as text/CSV into `Data/` and list it here (one `file:` line per trace).

```cv
title: CV, 100 mV/s
file: Data/{{id}} blank.csv
label: electrolyte only
file: Data/{{id}} analyte.csv
label: 1 mM analyte
fc: 0.000
peaks: true
```

Scan-rate study (peak currents from the CVs; delete if not needed):

```scanrate
n: 1
area: 0.0707 cm2
conc: 1.0 mM
v (mV/s) | ipa (µA) | ipc (µA)
```

## Controlled-potential electrolysis
- Potential: — V vs Fc⁺/Fc, time: —, stirring:
- Export the current–time trace to `Data/` and name it below; the charge is integrated from it (or write `charge: 10.0 C` instead of `file:`).

```ca
file: Data/{{id}} CPE.csv
substrate: 100 µmol | 2 e
```

```faradaic
file: Data/{{id}} CPE.csv
catalyst: 1.0 µmol
substrate: 100 µmol | 2 e
H2 | 2 e | 0 µmol
Product | 2 e | 0 µmol
```

## Product analysis
NMR yield against an internal standard added after electrolysis:

```qnmr
standard: 1,3,5-trimethoxybenzene | 0.050 mmol | C9H12O3 | 3H | 1.00
scale: 100 µmol
Product | 1H | 0.00
```

```turnover
catalyst: 1.0 µmol
time: 3 h
Product | 0 µmol
```

## Conclusion and next steps
- [ ] 
