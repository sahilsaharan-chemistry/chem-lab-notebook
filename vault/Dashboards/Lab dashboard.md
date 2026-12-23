---
type: dashboard
---
# Lab dashboard

New experiment: the flask icon in the left ribbon, or the command palette (Ctrl/Cmd+P) → *Chem Notebook: New experiment*. Each experiment is the next page of the current notebook; *Start a new notebook* moves on to the next one, and *Go to notebook page* jumps to a page such as 1-3.

Experiment board (drag cards between status columns): the board icon in the ribbon, or *Chem Notebook: Open experiment board*. Table views you can sort and filter: [[Experiments.base|Experiments]], [[Compounds.base|Compounds]].

## Notebooks
```dataview
TABLE WITHOUT ID link(file.path, "Notebook " + string(notebook)) AS "Notebook", description AS "For", started AS "Started", author AS "By"
FROM "Experiments"
WHERE type = "notebook"
SORT notebook DESC
```

## Running and planned
```dataview
TABLE WITHOUT ID link(file.path, id) AS "ID", title AS "Experiment", project AS "Project", status AS "Status", date AS "Started"
FROM "Experiments"
WHERE type = "experiment" AND (status = "running" OR status = "planned" OR status = "analysis" OR status = "on hold")
SORT status DESC, notebook DESC, page DESC, id DESC
```

## Changed in the last 14 days
```dataview
TABLE WITHOUT ID link(file.path, id) AS "ID", title AS "Experiment", status AS "Status", file.mtime AS "Last edit"
FROM "Experiments"
WHERE type = "experiment" AND file.mtime >= date(today) - dur(14 days)
SORT file.mtime DESC
LIMIT 25
```

## Characterization still to do
Experiments marked done whose NMR, HRMS, EA or X-ray is still `pending` or `submitted`.
```dataview
TABLE WITHOUT ID link(file.path, id) AS "ID", product AS "Product", nmr AS "NMR", hrms AS "HRMS", ea AS "EA", xray AS "X-ray"
FROM "Experiments"
WHERE type = "experiment" AND status = "done" AND (contains(list("pending", "submitted"), nmr) OR contains(list("pending", "submitted"), hrms) OR contains(list("pending", "submitted"), ea) OR contains(list("pending", "submitted"), xray))
SORT notebook ASC, page ASC, id ASC
```

## Open tasks in experiments
```dataview
TASK
FROM "Experiments"
WHERE !completed
GROUP BY file.link
```

## Active projects
```dataview
TABLE WITHOUT ID file.link AS "Project", code AS "Code", started AS "Started", length(file.inlinks) AS "Linked notes"
FROM "Projects"
WHERE type = "project" AND status = "active"
SORT started DESC
```

## Papers to read
```dataview
TABLE WITHOUT ID file.link AS "Paper", journal AS "Journal", year AS "Year"
FROM "Literature"
WHERE type = "paper" AND !read
SORT year DESC
```
