---
type: experiment
kind: synthesis
id: EX-1-001
notebook: 1
page: 1
title: "Synthesis of [Cp*Ir(bpy)Cl]Cl"
date: 2026-12-15
author: Example
project: "[[Example - Ir bipyridine complexes]]"
status: done
completed: 2026-12-16
product: "[[Ir-bpy-Cl]]"
yield: 83
scale_mmol: 0.5
atmosphere: air
nmr: done
hrms: done
ea: submitted
xray: n/a
tags:
  - experiment
  - example
aliases:
  - EX-1-001
---
# EX-1-001 · Synthesis of [Cp*Ir(bpy)Cl]Cl

> [!example] Example note: the quantities, observations and data are illustrative, not a real record.

> [!abstract] Aim
> Make the bipyridine complex [[Ir-bpy-Cl]] from the chloride-bridged dimer for the electrochemistry in [[EX-1-002]] and [[EX-1-003]].

## Scheme
```scheme
c1ccc(-c2ccccn2)nc1 >> C[C-]1C(C)=C(C)C(C)=C1C.c1ccc(-c2ccccn2)nc1.Cl[Ir+2].[Cl-]
above: ½ [Cp*IrCl2]2
below: MeOH, rt, 2 h, 83%
size: 120
```

## Reagents
```reagents
scale: 0.50 mmol
[Cp*IrCl2]2 | 0.5 equiv
[[2,2'-Bipyridine|bpy]] | 1.05 equiv
MeOH | 10 mL | solvent
[Cp*Ir(bpy)Cl]Cl | product | 230 mg
```

```hazards
Methanol | H225, H301, H311, H331, H370
Diethyl ether | H224, H302, H336, EUH019, EUH066
[[2,2'-Bipyridine]]
ppe: nitrile gloves, goggles; weigh the iridium dimer in the fume hood; no hot plates near the ether
```

## Procedure
1. [Cp*IrCl2]2 (199 mg, 0.250 mmol) and bpy (82.0 mg, 0.525 mmol) were weighed into a 25 mL round-bottom flask with a stir bar.
2. MeOH (10 mL) was added; the orange suspension turned into a clear yellow solution within 5 min.
3. Stirred at room temperature for 2 h.
4. Concentrated to ~1 mL under reduced pressure; Et₂O (15 mL) was added to precipitate a yellow solid.
5. Filtered, washed with Et₂O (3 × 5 mL), dried under vacuum overnight.

## Observations
| Time | Observation |
| ---- | ----------- |
| 10:05 | dimer + bpy in MeOH, orange suspension |
| 10:10 | clear yellow solution |
| 12:10 | concentrated, Et₂O added, yellow precipitate |

## Characterization
```nmr
nucleus: 1H
freq: 400
solvent: CD3OD
formula: C20H23ClIrN2
9.02 | d | 5.6 | 2H | bpy H6
8.64 | d | 8.0 | 2H | bpy H3
8.31 | td | 7.9, 1.4 | 2H | bpy H4
7.86 | ddd | 7.4, 5.6, 1.2 | 2H | bpy H5
1.72 | s | | 15H | Cp*
```

```hrms
formula: [Cp*Ir(bpy)Cl]Cl
ion: [M-Cl]+
found: 519.1180
```

```formula
[Cp*Ir(bpy)Cl]Cl
found: C 43.10, H 4.25, N 4.98
```

## Result
Yellow powder, 230 mg (83%).

## Conclusion and next steps
- [x] Record a ferrocene CV for referencing ([[EX-1-002]])
- [ ] Grow crystals from MeOH/Et₂O vapor diffusion
