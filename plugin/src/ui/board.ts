/** Experiment board: one column per status, cards you drag to change the status property. */
import { ItemView, Notice, TFile, type WorkspaceLeaf } from "obsidian";
import { isoDate } from "../notes/template.ts";

export const BOARD_VIEW = "chem-notebook-board";

export interface BoardHost {
  statuses(): string[];
  experiments(): TFile[];
}

interface Card {
  file: TFile;
  id: string;
  title: string;
  status: string;
  project: string;
  date: string;
  kind: string;
}

const linkText = (v: unknown) => (typeof v === "string" ? v.replace(/^\[\[|\]\]$/g, "").split("|")[0] : "");

export class BoardView extends ItemView {
  private host: BoardHost;
  private project = "";
  private query = "";
  private timer: number | undefined;

  constructor(leaf: WorkspaceLeaf, host: BoardHost) {
    super(leaf);
    this.host = host;
  }

  getViewType(): string {
    return BOARD_VIEW;
  }
  getDisplayText(): string {
    return "Experiment board";
  }
  getIcon(): string {
    return "kanban-square";
  }

  async onOpen(): Promise<void> {
    this.registerEvent(this.app.metadataCache.on("changed", () => this.schedule()));
    this.registerEvent(this.app.vault.on("delete", () => this.schedule()));
    this.registerEvent(this.app.vault.on("rename", () => this.schedule()));
    this.render();
  }

  private schedule(): void {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.render(), 300);
  }

  private cards(): Card[] {
    return this.host.experiments().map((file) => {
      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
      return {
        file,
        id: String(fm.id ?? ""),
        title: String(fm.title ?? file.basename),
        status: String(fm.status ?? "planned").toLowerCase(),
        project: linkText(fm.project),
        date: String(fm.date ?? ""),
        kind: String(fm.kind ?? ""),
      };
    });
  }

  render(): void {
    const root = this.contentEl;
    root.empty();
    root.addClass("chem-nb-board-view");
    const all = this.cards();
    const projects = [...new Set(all.map((c) => c.project).filter(Boolean))].sort();
    const bar = root.createDiv({ cls: "chem-nb-board-bar" });
    const sel = bar.createEl("select", { cls: "dropdown" });
    sel.createEl("option", { value: "", text: "All projects" });
    for (const p of projects) sel.createEl("option", { value: p, text: p });
    sel.value = this.project;
    sel.addEventListener("change", () => {
      this.project = sel.value;
      this.render();
    });
    const search = bar.createEl("input", { type: "search", placeholder: "Filter by ID or title", value: this.query });
    search.addEventListener("input", () => {
      this.query = search.value;
      const pos = search.selectionStart;
      this.render();
      const again = this.contentEl.querySelector<HTMLInputElement>(".chem-nb-board-bar input");
      again?.focus();
      if (pos !== null) again?.setSelectionRange(pos, pos);
    });
    const q = this.query.toLowerCase();
    const shown = all.filter((c) => (!this.project || c.project === this.project) && (!q || `${c.id} ${c.title}`.toLowerCase().includes(q)));
    bar.createSpan({ cls: "chem-nb-muted", text: `${shown.length} experiment${shown.length === 1 ? "" : "s"} · drag a card to change its status` });

    const statuses = this.host.statuses();
    const extra = [...new Set(shown.map((c) => c.status))].filter((s) => !statuses.includes(s));
    const cols = root.createDiv({ cls: "chem-nb-board" });
    for (const status of [...statuses, ...extra]) {
      const col = cols.createDiv({ cls: "chem-nb-board-col" });
      const items = shown.filter((c) => c.status === status).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
      const head = col.createDiv({ cls: "chem-nb-board-head" });
      head.createSpan({ text: status });
      head.createSpan({ cls: "chem-nb-board-count", text: String(items.length) });
      const list = col.createDiv({ cls: "chem-nb-board-list" });
      col.addEventListener("dragover", (e) => {
        e.preventDefault();
        col.addClass("is-over");
      });
      col.addEventListener("dragleave", () => col.removeClass("is-over"));
      col.addEventListener("drop", async (e) => {
        e.preventDefault();
        col.removeClass("is-over");
        const path = e.dataTransfer?.getData("text/plain");
        const file = path ? this.app.vault.getAbstractFileByPath(path) : null;
        if (!(file instanceof TFile)) return;
        await this.app.fileManager.processFrontMatter(file, (fm) => {
          fm.status = status;
          if (status === "done" && !fm.completed) fm.completed = isoDate(new Date());
        });
        new Notice(`${file.basename}: ${status}`);
      });
      for (const c of items) {
        const card = list.createDiv({ cls: "chem-nb-card", attr: { draggable: "true" } });
        card.addEventListener("dragstart", (e) => e.dataTransfer?.setData("text/plain", c.file.path));
        card.createDiv({ cls: "chem-nb-card-id", text: [c.id, c.kind].filter(Boolean).join(" · ") });
        card.createDiv({ cls: "chem-nb-card-title", text: c.title });
        const meta = [c.project, c.date].filter(Boolean).join(" · ");
        if (meta) card.createDiv({ cls: "chem-nb-card-meta", text: meta });
        card.addEventListener("click", (e) => this.app.workspace.getLeaf(e.ctrlKey || e.metaKey).openFile(c.file));
      }
      if (items.length === 0) list.createDiv({ cls: "chem-nb-card-empty", text: "—" });
    }
  }
}
