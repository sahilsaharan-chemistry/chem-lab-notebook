import { Notice } from "obsidian";
import { formulaPieces } from "../chem/formula.ts";

/** Appends a formula with subscript counts and superscript charge. */
export function appendFormula(parent: HTMLElement, formula: string): HTMLElement {
  const span = parent.createSpan({ cls: "chem-nb-formula" });
  for (const piece of formulaPieces(formula)) {
    if (piece.kind === "sub") span.createEl("sub", { text: piece.text });
    else if (piece.kind === "sup") span.createEl("sup", { text: piece.text });
    else span.appendText(piece.text);
  }
  return span;
}

/** A small "Copy" button that puts `text()` on the clipboard. */
export function copyButton(parent: HTMLElement, label: string, text: () => string): HTMLButtonElement {
  const btn = parent.createEl("button", { cls: "chem-nb-copy", text: label });
  btn.addEventListener("click", async (evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    try {
      await navigator.clipboard.writeText(text());
      new Notice("Copied");
    } catch {
      new Notice("Could not copy to the clipboard");
    }
  });
  return btn;
}

/** A box listing problems with the block's input. */
export function errorBox(parent: HTMLElement, messages: string[]): void {
  if (messages.length === 0) return;
  const box = parent.createDiv({ cls: "chem-nb-errors" });
  for (const m of messages) richText(box.createDiv(), m);
}

/** Root element for a rendered block. */
export function blockRoot(el: HTMLElement, kind: string): HTMLElement {
  return el.createDiv({ cls: ["chem-nb-block", `chem-nb-${kind}`] });
}

/** Turns `code` spans inside a message into <code>. */
export function richText(parent: HTMLElement, text: string): void {
  const parts = text.split(/(`[^`]+`)/);
  for (const p of parts) {
    if (p.startsWith("`") && p.endsWith("`") && p.length > 1) parent.createEl("code", { text: p.slice(1, -1) });
    else if (p) parent.appendText(p);
  }
}

export type Cell = string | ((td: HTMLTableCellElement) => void);

/** A table with header [label, numeric] pairs; cells are text or a fill function. */
export function simpleTable(parent: HTMLElement, headers: [string, boolean][], rows: Cell[][], cls = ""): HTMLTableElement {
  const table = parent.createDiv({ cls: "chem-nb-table-wrap" }).createEl("table", { cls: `chem-nb-table ${cls}`.trim() });
  const hr = table.createEl("thead").createEl("tr");
  for (const [h, n] of headers) hr.createEl("th", { text: h, cls: n ? "chem-nb-num" : "" });
  const tb = table.createEl("tbody");
  for (const r of rows) {
    const tr = tb.createEl("tr");
    r.forEach((c, k) => {
      const td = tr.createEl("td", { cls: headers[k]?.[1] ? "chem-nb-num" : "" });
      if (typeof c === "string") td.setText(c);
      else c(td);
    });
  }
  return table;
}

/** A label/value grid. */
export function kvGrid(parent: HTMLElement, rows: [string, string | ((el: HTMLElement) => void)][]): HTMLElement {
  const grid = parent.createDiv({ cls: "chem-nb-kv" });
  for (const [k, v] of rows) {
    grid.createDiv({ cls: "chem-nb-k", text: k });
    const cell = grid.createDiv({ cls: "chem-nb-v" });
    if (typeof v === "string") cell.setText(v);
    else v(cell);
  }
  return grid;
}

/** A muted line for a block that has no data yet (templates), instead of an error. */
export function hint(parent: HTMLElement, text: string): void {
  richText(parent.createDiv({ cls: "chem-nb-muted chem-nb-hint" }), text);
}
