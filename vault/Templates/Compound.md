---
type: compound
name: "{{title}}"
formula: "{{formula}}"
mw: "{{mw}}"
smiles: "{{smiles}}"
inchikey: "{{inchikey}}"
cas: "{{cas}}"
state: solid
density:
storage: glovebox
location:
amount:
supplier:
hazards: []
tags:
  - compound
---
# {{title}}

```smiles
```

```formula
{{formula_input}}
found:
```

## Safety
Put the H statements in the `hazards` property (e.g. `[H225, H319]`); reagent tables that link this note then show them too.

```hazards
```

## Handling
- Air / moisture / light sensitivity:
- Stability and decomposition notes:

## Characterization
```nmr
nucleus: 1H
freq: 400
solvent: CDCl3
```

```hrms
formula: {{formula_input}}
ion: [M+H]+
found:
```

- E½ (V vs Fc⁺/Fc):

## Made or used in
```dataview
TABLE WITHOUT ID link(file.path, id) AS "ID", title AS "Experiment", status AS "Status", yield AS "Yield (%)"
FROM [[]]
WHERE type = "experiment"
SORT notebook DESC, page DESC, id DESC
```
