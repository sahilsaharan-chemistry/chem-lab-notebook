---
type: experiment
kind: screening
id: "{{id}}"
notebook: "{{notebook}}"
page: "{{page}}"
title: "{{title}}"
date: "{{date}}"
author: "{{author}}"
project: "{{project}}"
status: planned
variable:
best_entry:
best_yield:
tags:
  - experiment
  - screening
aliases:
  - "{{id}}"
---
# {{id}} · {{title}}

> [!abstract] Aim
> Which variable is screened, against which standard conditions, and what counts as better.

## Standard conditions
```reagents
scale: 0.10 mmol
Substrate | C8H8O | 1.0 equiv | limiting
Acid | C6H6O | 10 equiv | acid
Catalyst | C20H23Cl2IrN2 | 5 mol% | catalyst
MeCN | 1.0 mL | solvent
```

## Stock solutions
```solution
10 mL | 0.10 M | C8H8O
1.0 M → 0.10 M | 5 mL
```

## Screening table
Entry 1 is the reference; changed conditions are highlighted and the best outcome is marked. Keep one row per vial.

```screen
outcome: yield
entry | catalyst | solvent | T (°C) | t (h) | yield (%)
1 | 5 mol% | MeCN | 25 | 16 |
2 | 5 mol% | DMF | 25 | 16 |
3 | 5 mol% | THF | 25 | 16 |
4 | 10 mol% | MeCN | 25 | 16 |
5 | none | MeCN | 25 | 16 |
```

## Analysis
Yields by ¹H NMR against an internal standard (one block per entry, or just the best ones):

```qnmr
standard: 1,3,5-trimethoxybenzene | 0.033 mmol | C9H12O3 | 3H | 1.00
scale: 0.10 mmol
Product | 1H | 0.00
```

## Conclusion and next steps
- [ ] 
