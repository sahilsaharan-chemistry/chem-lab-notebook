---
type: dashboard
---
# Inventory

Stock is recorded on each compound note (`amount`, `location`, `storage`, `supplier`). New compound: *Chem Notebook: New compound* (a SMILES fills in the formula, molar mass and InChIKey). Find a structure: *Chem Notebook: Structure search*.

## By location
```dataview
TABLE WITHOUT ID file.link AS "Compound", amount AS "Amount", state AS "State", supplier AS "Supplier"
FROM "Compounds"
WHERE type = "compound"
GROUP BY location
```

## Liquids (density used by reagent tables)
```dataview
TABLE WITHOUT ID file.link AS "Compound", formula AS "Formula", density AS "ρ (g/mL)", amount AS "Amount"
FROM "Compounds"
WHERE type = "compound" AND state = "liquid"
SORT file.name ASC
```

## Missing structure (no SMILES)
```dataview
LIST
FROM "Compounds"
WHERE type = "compound" AND !smiles
SORT file.name ASC
```

## Made in this notebook
```dataview
TABLE WITHOUT ID product AS "Product", link(file.path, id) AS "Experiment", yield AS "Yield (%)", completed AS "Finished"
FROM "Experiments"
WHERE type = "experiment" AND product
SORT completed DESC
```
