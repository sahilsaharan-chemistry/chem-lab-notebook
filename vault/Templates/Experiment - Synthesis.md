---
type: experiment
kind: synthesis
id: "{{id}}"
notebook: "{{notebook}}"
page: "{{page}}"
title: "{{title}}"
date: "{{date}}"
author: "{{author}}"
project: "{{project}}"
status: planned
product:
yield:
scale_mmol:
atmosphere: N2 (glovebox)
nmr: pending
hrms: pending
ea: n/a
xray: n/a
tags:
  - experiment
aliases:
  - "{{id}}"
---
# {{id}} · {{title}}

> [!abstract] Aim
> What this experiment should show, and how it builds on earlier work (link the experiment or paper).

## Scheme
Write the reaction as SMILES (drawn by the bundled RDKit), or paste a scheme image (saved in `Data/`), or link a ChemDraw file: `[[{{id}} scheme.cdxml]]`.

```scheme
c1ccccc1Br >> c1ccc(-c2ccccc2)cc1
above: PhB(OH)2, Pd(PPh3)4 (5 mol%)
below: K2CO3, THF/H2O, 65 °C
```

## Reagents
```reagents
scale: 0.50 mmol
Starting material | C10H8N2 | 1.0 equiv | limiting
Reagent | 1.2 equiv | 1.6 M in hexanes
Catalyst | Pd(PPh3)4 | 5 mol%
THF | 5 mL | solvent
Product | C10H8N2 | product
```

## Hazards and controls
H statements from the SDS (or link compound notes that have a `hazards` property); the block collects pictograms and the signal word.

```hazards
THF | H225, H302, H319, H335, H351, EUH019
ppe: lab coat, nitrile gloves, safety glasses; fume hood
```
- Air/moisture sensitivity, pyrophorics, toxic gases, quench procedure:

## Procedure
1. 

## Observations
| Time | Observation |
| ---- | ----------- |
| {{time}} |  |

## Work-up and purification


## Monitoring (TLC / NMR aliquots)
```tlc
eluent: 20% EtOAc in hexanes
stain: UV, KMnO4
front: 5.0 cm
SM | 3.0
co | 3.0
rxn |
```


## Characterization
```nmr
nucleus: 1H
freq: 400
solvent: CDCl3
```

```nmr
nucleus: 13C{1H}
freq: 101
solvent: CDCl3
```

```hrms
formula: C10H8N2
ion: [M+H]+
found:
```

```formula
C10H8N2
found:
```

## Result
Yield: — mg (— %). Appearance:

## Conclusion and next steps
- [ ] 
