import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { App } from "../src/obsidian.ts";
import { PageIndex, runQuery } from "../src/dataview.ts";
import { analyze, toggleTask, updateFrontmatter } from "../src/meta.ts";
import { evaluate, parseExpr, toText, type Value } from "../src/expr.ts";

const VAULT = new URL("../../vault/", import.meta.url).pathname;

/** A read-only store over the repository's vault folder. */
function diskStore() {
  const list = () => {
    const out: { path: string; kind: "file" | "folder"; mtime: number; size: number }[] = [];
    const walk = (dir: string, prefix: string) => {
      for (const name of readdirSync(dir)) {
        if (name.startsWith(".")) continue;
        const full = join(dir, name);
        const path = prefix ? `${prefix}/${name}` : name;
        const st = statSync(full);
        if (st.isDirectory()) {
          out.push({ path, kind: "folder", mtime: 0, size: 0 });
          walk(full, path);
        } else out.push({ path, kind: "file", mtime: Date.now(), size: st.size });
      }
    };
    walk(VAULT, "");
    return out;
  };
  return {
    kind: "browser",
    name: "test",
    list: async () => list(),
    readText: async (p: string) => readFileSync(join(VAULT, p), "utf8"),
    readBinary: async (p: string) => readFileSync(join(VAULT, p)).buffer,
    write: async () => ({ mtime: Date.now(), size: 0 }),
    exists: async () => true,
    stat: async () => null,
    mkdir: async () => undefined,
    remove: async () => undefined,
    rename: async () => undefined,
  };
}

async function loaded() {
  const app = new App(diskStore() as never, []);
  await app.vault.load();
  return { app, index: new PageIndex(app) };
}

test("frontmatter, links, tags and tasks are parsed", () => {
  const m = analyze("---\ntype: experiment\nproject: \"[[P1]]\"\ntags:\n  - a\n---\n# Title #t1\n- [ ] do [[X|x]] `[[not]]`\n> - [x] quoted\n```\n[[nope]]\n```\n![[img.png]]\n");
  assert.equal(m.frontmatter?.type, "experiment");
  assert.deepEqual(m.links?.map((l) => l.link), ["X"]);
  assert.deepEqual(m.embeds?.map((l) => l.link), ["img.png"]);
  assert.deepEqual(m.frontmatterLinks?.map((l) => l.link), ["P1"]);
  assert.deepEqual(m.tags?.map((t) => t.tag), ["#t1"]);
  assert.deepEqual(m.tasks?.map((t) => [t.status, t.line]), [[" ", 7], ["x", 8]]);
  assert.equal(toggleTask("a\n> - [x] b", 1), "a\n> - [ ] b");
});

test("frontmatter updates keep the rest of the note", () => {
  const text = "---\n# comment\ntype: experiment\nstatus: planned\n---\nBody\n";
  const out = updateFrontmatter(text, (fm) => {
    fm.status = "done";
    fm.completed = "2026-12-23";
  });
  assert.match(out, /# comment/);
  assert.match(out, /status: done/);
  assert.match(out, /completed: 2026-12-23/);
  assert.ok(out.endsWith("---\nBody\n"));
  assert.equal(updateFrontmatter("Body", (fm) => (fm.type = "x")), "---\ntype: x\n---\nBody");
});

test("expressions", () => {
  const scope = { get: (n: string): Value | undefined => ({ hazards: ["H314", "H302"], n: 3 } as Record<string, Value>)[n] };
  const ev = (s: string) => evaluate(parseExpr(s), scope);
  assert.equal(ev('any(map(hazards, (h) => regextest("^H31[14]$", string(h))))'), true);
  assert.equal(ev('contains(list("a", "b"), "b") AND n >= 3'), true);
  assert.equal(ev("!missing"), true);
  assert.equal(toText(ev("round(10 / 3, 2)")), "3.33");
  assert.equal(ev("date(today) - dur(7 days) < date(today)"), true);
});

test("dashboard queries run over the example vault", async () => {
  const { index } = await loaded();
  const all = runQuery(index, 'TABLE WITHOUT ID link(file.path, id) AS "ID", title AS "Experiment", status AS "Status"\nFROM "Experiments"\nWHERE type = "experiment"\nSORT id DESC', "Dashboards/Lab dashboard.md");
  assert.deepEqual(all.rows.map((r) => r.id), ["EX-1-003", "EX-1-002", "EX-1-001"]);
  const hz = runQuery(index, 'LIST\nFROM "Compounds"\nWHERE type = "compound" AND length(hazards) > 0\nSORT file.name ASC', "Dashboards/Safety.md");
  assert.ok(hz.rows.length >= 3, `hazard compounds: ${hz.rows.length}`);
  const papers = runQuery(index, 'TABLE WITHOUT ID file.link AS "Paper", journal AS "Journal", year AS "Year"\nFROM "Literature"\nWHERE type = "paper" AND !read\nSORT year DESC', "Dashboards/Lab dashboard.md");
  assert.equal(papers.rows.length, 4);
  const tasks = runQuery(index, 'TASK\nFROM "Experiments"\nWHERE !completed\nGROUP BY file.link', "Dashboards/Lab dashboard.md");
  assert.ok(tasks.groups);
  const linked = runQuery(index, "LIST title\nFROM [[]]\nWHERE type = \"experiment\"", "Compounds/Acetophenone.md");
  assert.deepEqual(linked.rows.map((r) => r.id), ["EX-1-003"]);
});

test("notebook contents and notebook list", async () => {
  const { index } = await loaded();
  const src = "Experiments/Notebook 01/Notebook 01.md";
  const pages = runQuery(index, 'TABLE WITHOUT ID page AS "Page", link(file.path, id) AS "ID", title AS "Title"\nFROM "Experiments"\nWHERE type = "experiment" AND notebook = this.notebook\nSORT page ASC', src);
  assert.deepEqual(pages.rows.map((r) => r.id), ["EX-1-001", "EX-1-002", "EX-1-003"]);
  const byProject = runQuery(index, 'TABLE WITHOUT ID key AS "Project", length(rows) AS "Pages", min(rows.page) AS "First page", max(rows.page) AS "Last page"\nFROM "Experiments"\nWHERE type = "experiment" AND notebook = this.notebook\nGROUP BY project', src);
  assert.equal(byProject.groups?.length, 1);
  const el = { rows: byProject.groups![0].rows.length };
  assert.equal(el.rows, 3);
  const nbs = runQuery(index, 'TABLE WITHOUT ID link(file.path, "Notebook " + string(notebook)) AS "Notebook"\nFROM "Experiments"\nWHERE type = "notebook"\nSORT notebook DESC', "Dashboards/Lab dashboard.md");
  assert.equal(nbs.rows.length, 1);
});
