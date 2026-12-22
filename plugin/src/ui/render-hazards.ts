import { TFile, type App } from "obsidian";
import { buildHazards, codesFromProperty, parseHazardRows } from "../blocks/hazards.ts";
import { H_STATEMENTS, PICTOGRAMS } from "../chem/ghs.ts";
import { blockRoot, copyButton, errorBox, hint, simpleTable } from "./dom.ts";

/** A GHS pictogram badge: red-bordered diamond with the pictogram number and name. */
export function pictogram(parent: HTMLElement, code: string): HTMLElement {
  const b = parent.createSpan({ cls: "chem-nb-ghs", attr: { title: `${code}: ${PICTOGRAMS[code] ?? ""}` } });
  b.createSpan({ cls: "chem-nb-ghs-diamond" }).createSpan({ cls: "chem-nb-ghs-num", text: code.replace("GHS0", "") });
  b.createSpan({ cls: "chem-nb-ghs-name", text: PICTOGRAMS[code] ?? code });
  return b;
}

/** Hazard codes of a note named by a link, from its hazards (or ghs) property. */
export function noteHazards(app: App, link: string, sourcePath: string): string[] {
  const file = app.metadataCache.getFirstLinkpathDest(link, sourcePath);
  if (!file) return [];
  const fm = app.metadataCache.getFileCache(file)?.frontmatter;
  if (!fm) return [];
  return [...codesFromProperty(fm.hazards), ...codesFromProperty(fm.ghs)];
}

export function renderHazards(app: App, source: string, el: HTMLElement, sourcePath: string): void {
  const root = blockRoot(el, "hazards");
  const parsed = parseHazardRows(source);
  for (const r of parsed.rows) if (r.link && r.codes.length === 0) r.codes = noteHazards(app, r.link, sourcePath);
  if (parsed.rows.length === 0) {
    // an empty block summarizes the note it is in (compound notes)
    const own = app.vault.getAbstractFileByPath(sourcePath);
    if (own instanceof TFile) {
      const fm = app.metadataCache.getFileCache(own)?.frontmatter;
      const codes = fm ? [...codesFromProperty(fm.hazards), ...codesFromProperty(fm.ghs)] : [];
      if (codes.length) parsed.rows.push({ line: 0, name: String(fm?.name ?? own.basename), codes });
    }
  }
  const t = buildHazards(parsed.rows, parsed.ppe, parsed.messages);
  if (t.rows.length === 0) {
    hint(root, "Hazards: add one line per chemical, `THF | H225, H302, H319` or `[[Compound note]]`; in a compound note, fill its `hazards` property.");
    errorBox(root, t.messages);
    return;
  }
  const head = root.createDiv({ cls: "chem-nb-ghs-row" });
  for (const p of t.total.pictograms) pictogram(head, p);
  if (t.total.signal) head.createSpan({ cls: `chem-nb-signal chem-nb-signal-${t.total.signal.toLowerCase()}`, text: t.total.signal });
  simpleTable(
    root,
    [["Chemical", false], ["Pictograms", false], ["Statements", false]],
    t.rows.map((r) => [
      r.name,
      (td) => { td.setText(r.summary.pictograms.join(" ")); },
      (td) => { td.addClass("chem-nb-notes"); td.setText(r.summary.codes.join(", ")); },
    ]),
  );
  if (t.statements.length) {
    const list = root.createDiv({ cls: "chem-nb-statements" });
    for (const s of t.statements) {
      const d = list.createDiv();
      d.createSpan({ cls: "chem-nb-strong", text: `${s.code} ` });
      d.appendText(s.text);
    }
  }
  if (t.ppe) root.createDiv({ cls: "chem-nb-sub", text: `PPE / precautions: ${t.ppe}` });
  const text = [
    `Hazards (${t.total.signal ?? "no signal word"}): ${t.total.pictograms.map((p) => `${p} ${PICTOGRAMS[p]}`).join(", ")}`,
    ...t.statements.map((s) => `${s.code} ${H_STATEMENTS[s.code] ?? s.text}`),
  ].join("\n");
  const foot = root.createDiv({ cls: "chem-nb-foot" });
  foot.createSpan({ cls: "chem-nb-muted", text: "Derived from the H statements; the supplier's SDS is the authority." });
  copyButton(foot, "Copy", () => text);
  errorBox(root, t.messages);
}
