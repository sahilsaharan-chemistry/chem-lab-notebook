import { parseScreen, screenMarkdown } from "../blocks/screen.ts";
import { num } from "../blocks/common.ts";
import { blockRoot, copyButton, errorBox } from "./dom.ts";

/** ```screen``` — optimization table with best entry, changed conditions and bars. */
export function renderScreen(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "screen");
  const t = parseScreen(source);
  if (t.rows.length === 0) {
    errorBox(root, t.messages);
    return;
  }
  const max = Math.max(0, ...t.values.filter((v): v is number => v !== undefined));
  const wrap = root.createDiv({ cls: "chem-nb-table-wrap" });
  const table = wrap.createEl("table", { cls: "chem-nb-table chem-nb-screen" });
  const hr = table.createEl("thead").createEl("tr");
  t.headers.forEach((h, c) => hr.createEl("th", { text: h, cls: c === t.outcomeCol ? "chem-nb-num" : "" }));
  if (t.outcomeCol >= 0) hr.createEl("th", { text: "" });
  const tb = table.createEl("tbody");
  t.rows.forEach((r, i) => {
    const tr = tb.createEl("tr", { cls: i === t.best ? "chem-nb-best" : i === t.referenceRow ? "chem-nb-ref" : "" });
    r.forEach((cell, c) => {
      const td = tr.createEl("td", { text: cell, cls: c === t.outcomeCol ? "chem-nb-num chem-nb-strong" : "" });
      if (t.changed[i]?.[c]) td.addClass("chem-nb-changed");
      if (c === 0 && i === t.best) td.createSpan({ cls: "chem-nb-chip", text: "best" });
      if (c === 0 && i === t.referenceRow && t.rows.length > 1) td.createSpan({ cls: "chem-nb-chip chem-nb-chip-muted", text: "ref." });
    });
    if (t.outcomeCol >= 0) {
      const td = tr.createEl("td", { cls: "chem-nb-bar-cell" });
      const v = t.values[i];
      if (v !== undefined && max > 0) {
        const bar = td.createDiv({ cls: `chem-nb-bar${i === t.best ? " chem-nb-bar-best" : ""}` });
        bar.style.width = `${Math.max(0, (100 * v) / max)}%`;
      }
    }
  });
  const foot = root.createDiv({ cls: "chem-nb-foot" });
  const best = t.best !== undefined ? t.rows[t.best] : undefined;
  foot.createSpan({
    text: best
      ? `Best: entry ${best[0]} (${t.headers[t.outcomeCol] || "outcome"} ${best[t.outcomeCol]}). Highlighted cells differ from entry ${t.rows[t.referenceRow][0]}.`
      : "No numeric outcome column found.",
  });
  copyButton(foot, "Copy table", () => screenMarkdown(t));
  errorBox(root, t.messages);
  void num;
}
