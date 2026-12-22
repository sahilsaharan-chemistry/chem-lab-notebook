import type { App } from "obsidian";
import { parseFaradaic } from "../blocks/faradaic.ts";
import { currentFactor, parseColumns, timeFactor } from "../blocks/data.ts";
import { trapezoid } from "../chem/stats.ts";
import { resolveFile } from "./render-cv.ts";
import { formatAmount, formatCharge, sig } from "../chem/units.ts";
import { blockRoot, copyButton, errorBox } from "./dom.ts";

/** Charge integrated from a current–time file named by `file:`, if any. */
async function chargeFromFile(app: App, source: string, sourcePath: string, warnings: string[]): Promise<{ charge?: number; from?: string }> {
  const m = /^\s*file\s*:\s*(.+)$/im.exec(source);
  if (!m || /^\s*(charge|q)\s*:/im.test(source)) return {};
  const link = m[1].trim().replace(/^\[\[(.*)\]\]$/, "$1");
  const file = resolveFile(app, link, sourcePath);
  if (!file) {
    warnings.push(`file not found: ${link}`);
    return {};
  }
  const cols = parseColumns(await app.vault.cachedRead(file), "time", "current");
  if (cols.x.length < 2) {
    warnings.push(`${file.name}: no time–current data`);
    return {};
  }
  const tf = timeFactor(cols.xHeader) ?? 1;
  const cf = currentFactor(cols.yHeader) ?? 1;
  const q = trapezoid(cols.x.map((v) => v * tf), cols.y.map((v) => v * cf));
  return { charge: q, from: `integrated from ${file.name}` };
}

export async function renderFaradaic(app: App, source: string, el: HTMLElement, sourcePath: string): Promise<void> {
  const root = blockRoot(el, "faradaic");
  const fileWarnings: string[] = [];
  const injected = await chargeFromFile(app, source, sourcePath, fileWarnings);
  const r = parseFaradaic(source, injected);
  r.messages.unshift(...fileWarnings);
  const head = root.createDiv({ cls: "chem-nb-foot" });
  const facts: string[] = [];
  if (r.charge !== undefined) facts.push(`Charge passed ${formatCharge(Math.abs(r.charge))}${r.chargeFrom && r.chargeFrom !== "charge" ? ` (${r.chargeFrom})` : ""}`);
  if (r.catalystMol !== undefined) facts.push(`catalyst ${formatAmount(r.catalystMol)}`);
  if (r.electronsMol !== undefined) facts.push(`${formatAmount(r.electronsMol)} e⁻`);
  if (r.chargeEquiv !== undefined) facts.push(`${sig(r.chargeEquiv)}× the charge for full conversion of the substrate`);
  head.createSpan({ text: facts.join(" · ") });

  if (r.products.length > 0) {
    const table = root.createDiv({ cls: "chem-nb-table-wrap" }).createEl("table", { cls: "chem-nb-table" });
    const hr = table.createEl("thead").createEl("tr");
    const ton = r.catalystMol !== undefined;
    for (const [h, num] of [["Product", false], ["n e⁻", true], ["Amount", true], ["Charge", true], ["FE (%)", true], ...(ton ? [["TON", true]] : [])] as [string, boolean][]) {
      hr.createEl("th", { text: h, cls: num ? "chem-nb-num" : "" });
    }
    const tb = table.createEl("tbody");
    for (const p of r.products) {
      const tr = tb.createEl("tr");
      const name = tr.createEl("td", { text: p.name });
      for (const e of p.errors) name.createDiv({ cls: "chem-nb-row-error", text: e });
      if (p.notes.length) name.createDiv({ cls: "chem-nb-sub", text: p.notes.join("; ") });
      tr.createEl("td", { cls: "chem-nb-num", text: p.electrons !== undefined ? String(p.electrons) : "" });
      tr.createEl("td", { cls: "chem-nb-num", text: p.mol !== undefined ? formatAmount(p.mol) : "" });
      tr.createEl("td", { cls: "chem-nb-num", text: p.charge !== undefined ? formatCharge(p.charge) : "" });
      tr.createEl("td", { cls: "chem-nb-num chem-nb-strong", text: p.fe !== undefined ? p.fe.toFixed(1) : "" });
      if (ton) tr.createEl("td", { cls: "chem-nb-num", text: p.ton !== undefined ? sig(p.ton) : "" });
    }
    if (r.totalFe !== undefined) {
      const tf = table.createEl("tfoot").createEl("tr");
      tf.createEl("td", { text: "Total" });
      tf.createEl("td");
      tf.createEl("td");
      tf.createEl("td");
      tf.createEl("td", { cls: "chem-nb-num chem-nb-strong", text: r.totalFe.toFixed(1) });
      if (ton) tf.createEl("td");
    }
    if (r.totalFe !== undefined && r.totalFe > 105) {
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "⚠ Total above 100%: check the charge, the amounts and the electron counts." });
    }
    const md = () =>
      [
        "| Product | n | Amount | Charge | FE (%) |",
        "|---|---:|---:|---:|---:|",
        ...r.products.map((p) => `| ${p.name} | ${p.electrons ?? ""} | ${p.mol !== undefined ? formatAmount(p.mol) : ""} | ${p.charge !== undefined ? formatCharge(p.charge) : ""} | ${p.fe !== undefined ? p.fe.toFixed(1) : ""} |`),
        ...(r.totalFe !== undefined ? [`| Total | | | | ${r.totalFe.toFixed(1)} |`] : []),
      ].join("\n");
    copyButton(head, "Copy table", md);
  }
  errorBox(root, r.messages);
}
