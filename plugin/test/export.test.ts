import { test } from "node:test";
import assert from "node:assert/strict";
import { bibtex, citeKey, codeBlocks, eaSentence, extractSection, retitleHeading, siText, toCsv } from "../src/notes/export.ts";
import { matchMass } from "../src/chem/massmatch.ts";
import { countsFromRdkitJson, tanimoto } from "../src/chem/molecule.ts";
import { nextNotebook, nextPage, notebookName, pageId, pageOf, parsePageId, parsePageQuery } from "../src/notes/numbering.ts";

test("csv quoting and links", () => {
  const csv = toCsv([{ id: "EX-1", title: 'a, "b"', project: "[[P|alias]]", tags: ["x", "y"] }], ["id", "title", "project", "tags"]);
  assert.equal(csv, 'id,title,project,tags\nEX-1,"a, ""b""",P,x; y\n');
});

test("sections and code blocks", () => {
  const md = "---\na: 1\n---\n# T\n## Procedure\nstir\n```nmr\n## not a heading\n```\n## Characterization\nline\n```hrms\nformula: C10H8N2\nion: [M+H]+\nfound: 157.0761\n```\n## Result\nx";
  assert.equal(extractSection(md, /procedure/i), "stir\n```nmr\n## not a heading\n```");
  const ch = extractSection(md, /characteri[sz]ation/i)!;
  assert.equal(codeBlocks(ch).length, 1);
  const si = siText(md);
  assert.match(si, /^line\n\nHRMS \(ESI\) m\/z: \[M\+H\]\+ calcd for C10H9N2\+ 157\.0760; found 157\.0761\.$/);
});

test("EA sentence", () => {
  assert.equal(eaSentence("C10H8N2\nfound: C 76.80, H 5.20, N 17.90"), "Anal. Calcd for C10H8N2: C, 76.90; H, 5.16; N, 17.94. Found: C, 76.80; H, 5.20; N, 17.90.");
});

test("bibtex", () => {
  const fm = { authors: ["Navar M. White", "Kate M. Waldie"], title: "Electrochemical hydrogenation of ketones", year: 2026, journal: "J. Example", doi: "10.1/x" };
  assert.equal(citeKey(fm), "White2026Electrochemical");
  assert.match(bibtex(fm), /author = \{Navar M\. White and Kate M\. Waldie\}/);
});

test("retitle", () => {
  assert.equal(retitleHeading("intro\n# EX-001 · Old\nbody", "EX-001", "EX-007", "New"), "intro\n# EX-007 · New\nbody");
});

test("mass match", () => {
  const m = matchMass(157.0760, [{ name: "bpy", formula: "C10H8N2" }, { name: "Fc", formula: "C10H10Fe" }]);
  assert.equal(m[0].name, "bpy");
  assert.equal(m[0].ion, "[M+H]+");
  const ir = matchMass(519.1166, [{ name: "Ir cation", formula: "[Cp*Ir(bpy)Cl]+" }, { name: "Ir salt", formula: "[Cp*Ir(bpy)Cl]Cl" }]);
  assert.ok(ir.some((x) => x.name === "Ir cation" && Math.abs(x.ppm) < 3));
  assert.ok(ir.some((x) => x.name === "Ir salt" && x.ion === "[M-Cl]+"));
});

test("rdkit json counts and tanimoto", () => {
  const json = JSON.stringify({ defaults: { atom: { z: 6, impHs: 0, chg: 0, isotope: 0 } }, molecules: [{ atoms: [{ impHs: 3 }, { z: 7, chg: 1 }, { impHs: 3 }, { impHs: 3 }, { impHs: 2 }, {}, { z: 8 }, { z: 8, chg: -1 }, { z: 1, isotope: 2 }] }] });
  const r = countsFromRdkitJson(json);
  assert.deepEqual(r.counts, { C: 5, H: 11, N: 1, O: 2, D: 1 });
  assert.equal(r.charge, 0);
  assert.equal(tanimoto("1100", "1010"), 1 / 3);
});


test("notebook and page numbering", () => {
  assert.equal(pageId("SS", 3, 47, 3), "SS-3-047");
  assert.equal(notebookName(3), "Notebook 03");
  assert.equal(notebookName(12), "Notebook 12");
  assert.deepEqual(parsePageId("SS-3-047"), { notebook: 3, page: 47 });
  assert.deepEqual(parsePageId("SS-3-047 Synthesis of X"), { notebook: 3, page: 47 });
  assert.equal(parsePageId("EX-001"), undefined);
  assert.deepEqual(pageOf({ notebook: 2, page: "5", id: "SS-9-009" }), { notebook: 2, page: 5 });
  assert.deepEqual(pageOf({ id: "SS-9-009" }), { notebook: 9, page: 9 });
  assert.deepEqual(pageOf({}, "AC-1-012 Title"), { notebook: 1, page: 12 });
  assert.equal(pageOf({ id: "EX-004" }), undefined);
  const used = [{ notebook: 1, page: 1 }, { notebook: 1, page: 2 }, { notebook: 2, page: 7 }];
  assert.deepEqual(nextPage(used, 1), { notebook: 1, page: 3, newNotebook: false });
  assert.deepEqual(nextPage(used, 2), { notebook: 2, page: 8, newNotebook: false });
  assert.deepEqual(nextPage(used, 3), { notebook: 3, page: 1, newNotebook: false });
  assert.deepEqual(nextPage([], 0), { notebook: 1, page: 1, newNotebook: false });
  // a full notebook moves on by itself
  assert.deepEqual(nextPage(used, 1, 2), { notebook: 3, page: 1, newNotebook: true });
  assert.deepEqual(nextPage(used, 2, 150), { notebook: 2, page: 8, newNotebook: false });
  assert.equal(nextNotebook(used, 1), 3);
  assert.equal(nextNotebook(used, 1, [4]), 5);
  for (const q of ["3-47", "3.47", "3/47", "3 47", "nb 3 p 47", "notebook 3 page 47", "SS-3-047"]) assert.deepEqual(parsePageQuery(q), { notebook: 3, page: 47 }, q);
  assert.equal(parsePageQuery("hello"), undefined);
});
