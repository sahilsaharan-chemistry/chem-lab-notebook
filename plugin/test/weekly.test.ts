import { test } from "node:test";
import assert from "node:assert/strict";
import { buildWeek, changedProps, changedSections, mergeEdit, parseLog, sectionsOf, type ActivityEvent, type NoteInfo } from "../src/notes/activity.ts";
import { checkinNote, DEFAULT_WEEKLY_EMAIL, emailSubject, fillWeekly, parseCheckin, reportWindow, weekOfDay, weeklyVars, weekWindow, windowDays, windowLabel } from "../src/notes/weekly.ts";

const at = (s: string) => new Date(s);

test("the week runs from Thursday 5 pm to Thursday 5 pm", () => {
  // Wednesday 23 Dec 2026
  const w = weekWindow(at("2026-12-23T10:00:00"));
  assert.equal(w.from.toString(), at("2026-12-17T17:00:00").toString());
  assert.equal(w.to.toString(), at("2026-12-24T17:00:00").toString());
  assert.deepEqual(windowDays(w), ["2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24"]);
  assert.equal(windowLabel(w), "Fri 18 Dec – Thu 24 Dec 2026, 5:00 pm");
  // Thursday 4 pm is still this week; 6 pm is the next one
  assert.equal(weekWindow(at("2026-12-24T16:00:00")).to.toString(), at("2026-12-24T17:00:00").toString());
  assert.equal(weekWindow(at("2026-12-24T18:00:00")).to.toString(), at("2026-12-31T17:00:00").toString());
  // an update written on Friday is about the week that just ended
  assert.equal(reportWindow(at("2026-12-25T09:00:00")).to.toString(), at("2026-12-24T17:00:00").toString());
  assert.equal(reportWindow(at("2026-12-24T15:00:00")).to.toString(), at("2026-12-24T17:00:00").toString());
  assert.equal(reportWindow(at("2026-12-29T09:00:00")).to.toString(), at("2026-12-31T17:00:00").toString());
  // a Thursday check-in belongs to the week ending that Thursday
  assert.equal(weekOfDay("2026-12-24").to.toString(), at("2026-12-24T17:00:00").toString());
  assert.equal(weekOfDay("2026-12-18").to.toString(), at("2026-12-24T17:00:00").toString());
  assert.equal(emailSubject(w, "S. Saharan"), "Weekly update, 18–24 Dec 2026 (S. Saharan)");
});

test("check-in notes are written and read back", () => {
  const c = { date: "2026-12-23", completed: ["Ran CPE of acetophenone (EX-1-003)", "Wrote the methods section"], working: ["Ir hydride pKa"], expected: "2027-01-08", challenges: [], support: ["Which acid to use next"], priorities: ["Finish EX-1-004", "Order TBAPF6"] };
  const note = checkinNote(c, weekOfDay(c.date));
  assert.match(note, /^---\ntype: checkin\ndate: 2026-12-23\nweek_ending: 2026-12-24/);
  assert.match(note, /## Completed today\n- Ran CPE/);
  const back = parseCheckin(note, c.date);
  assert.deepEqual(back, c);
  // headings typed by hand also work
  const hand = parseCheckin("# Today\n## Done\n* made the ligand\n## Next priorities\n1. NMR\n", "2026-12-22");
  assert.deepEqual(hand.completed, ["made the ligand"]);
  assert.deepEqual(hand.priorities, ["NMR"]);
});

test("the weekly email follows the template", () => {
  const w = weekWindow(at("2026-12-23T10:00:00"));
  const checkins = [
    { date: "2026-12-21", completed: ["Made ligand L1"], working: ["Old task"], expected: "", challenges: ["Glovebox down on Monday"], support: [], priorities: ["Old priority"] },
    { date: "2026-12-23", completed: ["Ran CPE (EX-1-003)"], working: ["Ir hydride pKa"], expected: "2027-01-08", challenges: [], support: [], priorities: ["Finish EX-1-004", "Order TBAPF6"] },
  ];
  const notes: NoteInfo[] = [
    { path: "Experiments/Notebook 01/EX-1-003 CPE.md", type: "experiment", id: "EX-1-003", title: "CPE of acetophenone", notebook: 1, page: 3, status: "done", date: "2026-12-18", completed: "2026-12-23", yield: 48, mtime: at("2026-12-23T11:00:00").getTime() },
    { path: "Experiments/Notebook 01/EX-1-004 Repeat.md", type: "experiment", id: "EX-1-004", title: "Repeat with TFA", notebook: 1, page: 4, status: "running", date: "2026-12-22", mtime: at("2026-12-22T11:00:00").getTime() },
    { path: "Experiments/Notebook 01/EX-1-001 Old.md", type: "experiment", id: "EX-1-001", title: "Old", notebook: 1, page: 1, status: "done", date: "2026-11-01", mtime: at("2026-11-01T11:00:00").getTime() },
  ];
  const events: ActivityEvent[] = [
    { t: at("2026-12-22T15:00:00").toISOString(), kind: "edit", path: "Experiments/Notebook 01/EX-1-004 Repeat.md", props: { nmr: ["pending", "done"] }, sections: ["Procedure"] },
  ];
  const r = buildWeek(events, notes, w.from, w.to, (p) => p.startsWith("Data/"));
  assert.deepEqual(r.experiments.map((a) => a.note.id), ["EX-1-003", "EX-1-004"]);
  const vars = weeklyVars(checkins, r, { supervisor: "Smith", name: "Sahil" }, w);
  const email = fillWeekly(DEFAULT_WEEKLY_EMAIL, vars);
  assert.match(email, /^Dear Dr\. Smith,\n\nI hope you are well\./);
  // own words first; EX-1-003 is already mentioned, so the notebook line for it is left out
  assert.match(email, /1\. Completed this week\n\* Made ligand L1\n\* Ran CPE \(EX-1-003\)\n\* NMR for EX-1-004, Repeat with TFA\n\n/);
  assert.match(email, /2\. Currently working on\n\* Ir hydride pKa\n\* EX-1-004, Repeat with TFA \(running\)\n\* Expected completion: Fri 8 Jan 2027/);
  assert.match(email, /3\. Challenges\/Issues\n\* Glovebox down on Monday/);
  assert.match(email, /4\. Support\/Feedback needed\n\* No immediate support needed this week\./);
  assert.match(email, /5\. Priorities for next week\n\* Finish EX-1-004\n\* Order TBAPF6\n/);
  assert.match(email, /Best regards,\nSahil\n$/);
  // without check-ins the template's own brackets remain, to be filled in by hand
  const empty = fillWeekly(DEFAULT_WEEKLY_EMAIL, weeklyVars([], undefined, { supervisor: "", name: "" }, w));
  assert.match(empty, /Dear Dr\. \[Supervisor's Name\]/);
  assert.match(empty, /\* \[Your top 2–3 priorities\]/);
  // comments in a template are dropped
  assert.equal(fillWeekly("%%\nhelp {{name}}\n%%\nHi {{name}} {{unknown}}", { name: "A" }), "Hi A {{unknown}}");
});

test("activity: sections, properties and merging", () => {
  const a = "---\nstatus: planned\n---\n# EX\nintro\n## Procedure\nstep 1\n```\n# not a heading\n```\n## Results\nnone\n";
  const b = "---\nstatus: running\n---\n# EX\nintro\n## Procedure\nstep 1\nstep 2\n```\n# not a heading\n```\n## Results\nnone\n## Conclusion\nok\n";
  assert.deepEqual([...sectionsOf(a).keys()], ["EX", "Procedure", "Results"]);
  assert.deepEqual(changedSections(a, b), ["Procedure", "Conclusion"]);
  assert.deepEqual(changedProps({ status: "planned", tags: ["x"], aliases: ["A"] }, { status: "running", tags: ["x"], aliases: ["B"] }), { status: ["planned", "running"] });
  const m = mergeEdit({ t: "1", kind: "edit", path: "p", sections: ["A"], props: { status: ["planned", "running"] } }, { t: "2", kind: "edit", path: "p", sections: ["B"], props: { status: ["running", "planned"], yield: [null, 40] } });
  assert.deepEqual(m.sections, ["A", "B"]);
  assert.deepEqual(m.props, { yield: [null, 40] });
  assert.equal(parseLog('{"t":"x","kind":"edit","path":"a"}\nbroken\n\n{"t":"y","kind":"create","path":"b"}').length, 2);
});
