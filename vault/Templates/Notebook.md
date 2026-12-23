---
type: notebook
notebook: "{{notebook}}"
started: "{{date}}"
author: "{{author}}"
description: "{{description}}"
tags:
  - notebook
---
# {{title}}

> [!info] Contents
> Every experiment in this notebook is one page, numbered in order. New experiments go on the next free page. **Start a new notebook** (command list) moves on to the next notebook.

```dataview
TABLE WITHOUT ID page AS "Page", link(file.path, id) AS "ID", title AS "Title", date AS "Date", status AS "Status", yield AS "Yield (%)"
FROM "{{experiments_folder}}"
WHERE type = "experiment" AND notebook = this.notebook
SORT page ASC
```

## Pages per project
```dataview
TABLE WITHOUT ID key AS "Project", length(rows) AS "Pages", min(rows.page) AS "First page", max(rows.page) AS "Last page"
FROM "{{experiments_folder}}"
WHERE type = "experiment" AND notebook = this.notebook
GROUP BY project
```
