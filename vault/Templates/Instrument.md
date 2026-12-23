---
type: instrument
folder: Instruments
name: "{{title}}"
location:
model:
software:
contact:
last_service:
tags:
  - instrument
---
# {{title}}

## Booking and access


## Settings we use
| Method | Settings | Notes |
| ------ | -------- | ----- |
|  |  |  |

## Exporting data for the notebook
Which menu exports text/CSV, and which columns the notebook's `cv`, `ca` and `plot` blocks should read (`x:` and `y:` take a column number or a header word).

## Calibration
```calibration
x: standard
y: response
```

## Log
| Date | Who | What |
| ---- | --- | ---- |
| {{date}} |  | note created |

## Experiments that used it
```dataview
LIST title
FROM [[]]
WHERE type = "experiment"
SORT notebook DESC, page DESC, id DESC
```
