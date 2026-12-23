---
type: report
folder: Reports
date: "{{date}}"
author: "{{author}}"
tags:
  - report
---
# {{title}}

## Summary
Three sentences: what worked, what didn't, what's next.

## Experiments this week
```dataview
TABLE WITHOUT ID link(file.path, id) AS "ID", title AS "Experiment", status AS "Status", yield AS "Yield (%)", fe_percent AS "FE (%)"
FROM "Experiments"
WHERE type = "experiment" AND date >= date(today) - dur(7 days)
SORT notebook ASC, page ASC, id ASC
```

## Finished this week
```dataview
LIST title
FROM "Experiments"
WHERE type = "experiment" AND completed AND completed >= date(today) - dur(7 days)
```

## Problems and ideas


## Plan for next week
- [ ] 

## Open tasks across experiments
```dataview
TASK
FROM "Experiments"
WHERE !completed
GROUP BY file.link
LIMIT 30
```
