---
type: meeting
folder: Meetings
date: "{{date}}"
author: "{{author}}"
attendees: []
project:
tags:
  - meeting
---
# {{title}}

## Agenda
1. 

## Results shown
Link the experiments you present; their key numbers stay in the experiment notes.
- 

## Discussion


## Decisions


## Action items
- [ ] 

## Experiments touched since the last meeting
```dataview
TABLE WITHOUT ID link(file.path, id) AS "ID", title AS "Experiment", status AS "Status", file.mtime AS "Last edit"
FROM "Experiments"
WHERE type = "experiment" AND file.mtime >= date(today) - dur(14 days)
SORT file.mtime DESC
```
