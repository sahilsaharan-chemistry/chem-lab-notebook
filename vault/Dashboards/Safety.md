---
type: dashboard
---
# Safety

Hazards come from the `hazards` property of each compound note (H statements such as `[H225, H319]`). Experiments summarize theirs in a `hazards` block.

## Everything in the notebook with recorded hazards
```dataview
TABLE WITHOUT ID file.link AS "Compound", hazards AS "H statements", storage AS "Storage", location AS "Location"
FROM "Compounds"
WHERE type = "compound" AND length(hazards) > 0
SORT file.name ASC
```

## Compounds without hazard data
Check the SDS and fill these in.
```dataview
LIST
FROM "Compounds"
WHERE type = "compound" AND (!hazards OR length(hazards) = 0)
SORT file.name ASC
```

## Flammable, acutely toxic or corrosive (H22x, H30x/H31x/H33x, H314)
```dataview
TABLE WITHOUT ID file.link AS "Compound", hazards AS "H statements", location AS "Location"
FROM "Compounds"
WHERE type = "compound" AND any(map(hazards, (h) => regextest("^H(22[0-9]|30[01]|31[01]|314|33[01])$", string(h))))
SORT file.name ASC
```

## GHS pictograms and statements
```chemref
ghs
```
