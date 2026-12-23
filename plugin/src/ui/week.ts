/** The weekly page: today's check-in questions, the days of the week, and the weekly update email. */
import { ItemView, Notice, type TFile, type WorkspaceLeaf } from "obsidian";
import { type Checkin, dayLabel, isoDay, QUESTIONS, reportWindow, type Window, weekWindow, windowDays, windowLabel } from "../notes/weekly.ts";

export const WEEK_VIEW = "chem-notebook-week";

export interface WeekHost {
  endDay(): number;
  endHour(): number;
  supervisorEmail(): string;
  checkinFile(day: string): TFile | null;
  readCheckin(day: string): Promise<Checkin | null>;
  lastCheckinBefore(day: string): Promise<Checkin | null>;
  saveCheckin(c: Checkin): Promise<TFile>;
  todayLines(): Promise<string[]>;
  writeWeekly(w: Window): Promise<{ file: TFile; text: string; subject: string }>;
  saveWeeklyText(file: TFile, text: string): Promise<void>;
  openFile(file: TFile): Promise<void>;
}

export class WeekView extends ItemView {
  private host: WeekHost;
  private day = isoDay(new Date());
  private dirty = false;

  constructor(leaf: WorkspaceLeaf, host: WeekHost) {
    super(leaf);
    this.host = host;
  }

  getViewType(): string {
    return WEEK_VIEW;
  }
  getDisplayText(): string {
    return "Check-in and weekly update";
  }
  getIcon(): string {
    return "calendar-check";
  }

  async onOpen(): Promise<void> {
    this.day = isoDay(new Date());
    await this.render();
  }

  /** Opens the form for another day (to fill a missed check-in). */
  async showDay(day: string): Promise<void> {
    if (this.dirty && !window.confirm("Leave without saving this check-in?")) return;
    this.day = day;
    await this.render();
  }

  private async render(): Promise<void> {
    this.dirty = false;
    const root = this.contentEl;
    root.empty();
    root.addClass("chem-nb-week-view");
    const today = isoDay(new Date());
    const week = weekWindow(new Date(`${this.day}T12:00:00`), this.host.endDay(), this.host.endHour());

    // ---- header and week strip
    const head = root.createDiv("chem-nb-week-head");
    head.createEl("h2", { text: this.day === today ? "Daily check-in" : `Check-in for ${dayLabel(this.day, true)}` });
    const due = this.dueText(week);
    head.createDiv({ cls: "chem-nb-muted", text: `${this.day === today ? dayLabel(today, true) + " · " : ""}Week ${windowLabel(week)}${due ? " · " + due : ""}` });
    const strip = root.createDiv({ cls: "chem-nb-week-strip", attr: { role: "list", "aria-label": "Check-ins this week" } });
    for (const d of windowDays(week)) {
      const done = !!this.host.checkinFile(d);
      const b = strip.createEl("button", {
        cls: `chem-nb-week-day${done ? " is-done" : ""}${d === this.day ? " is-current" : ""}${d > today ? " is-future" : ""}`,
        attr: { type: "button", role: "listitem", title: done ? `${dayLabel(d, true)}: answered` : `${dayLabel(d, true)}: not answered yet`, "aria-current": d === this.day ? "date" : "false" },
      });
      b.createDiv({ cls: "chem-nb-week-dayname", text: dayLabel(d).split(" ")[0] });
      b.createDiv({ cls: "chem-nb-week-date", text: dayLabel(d).split(" ").slice(1).join(" ") });
      b.createDiv({ cls: "chem-nb-week-mark", text: done ? "✓" : d > today ? "" : "–" });
      if (d <= today) b.addEventListener("click", () => void this.showDay(d));
      else b.disabled = true;
    }

    // ---- the questions
    const existing = await this.host.readCheckin(this.day);
    const previous = existing ? null : await this.host.lastCheckinBefore(this.day);
    const form = root.createEl("form", { cls: "chem-nb-checkin" });
    form.addEventListener("submit", (e) => e.preventDefault());
    const status = document.createElement("span");
    status.className = "chem-nb-muted";
    if (existing) status.setText("Saved. Change anything and save again.");
    const fields = new Map<string, HTMLTextAreaElement>();
    let expected!: HTMLInputElement;
    for (const [i, q] of QUESTIONS.entries()) {
      const box = form.createDiv("chem-nb-question");
      const id = `chem-nb-q-${q.key}`;
      box.createEl("label", { text: `${i + 1}. ${q.question}`, attr: { for: id } });
      const carried = !existing && previous && (q.key === "working" || q.key === "priorities") && previous[q.key].length;
      box.createDiv({ cls: "chem-nb-muted chem-nb-question-hint", text: carried ? `Carried over from ${dayLabel(previous!.date)}; edit what changed.` : q.hint });
      if (q.key === "completed" && this.day === today) {
        const lines = await this.host.todayLines();
        if (lines.length) {
          const rec = box.createDiv("chem-nb-recorded");
          rec.createDiv({ cls: "chem-nb-recorded-title", text: "Recorded in the notebook today" });
          const ul = rec.createEl("ul");
          for (const l of lines) ul.createEl("li", { text: l });
          const add = rec.createEl("button", { text: "Add these to my answer", attr: { type: "button" } });
          add.addEventListener("click", () => {
            const ta = fields.get("completed")!;
            const have = new Set(ta.value.split("\n").map((x) => x.trim()));
            ta.value = [...ta.value.split("\n").filter((x) => x.trim()), ...lines.filter((l) => !have.has(l))].join("\n");
            this.dirty = true;
            ta.focus();
          });
        }
      }
      const value = existing ? existing[q.key] : carried ? previous![q.key] : [];
      const ta = box.createEl("textarea", { attr: { id, rows: String(Math.max(2, Math.min(8, value.length + 1))), placeholder: q.key === "challenges" || q.key === "support" ? "Leave empty if none" : "One item per line" } });
      ta.value = value.join("\n");
      ta.addEventListener("input", () => {
        this.dirty = true;
        status.setText("Not saved yet");
      });
      fields.set(q.key, ta);
      if (q.key === "working") {
        const row = box.createDiv("chem-nb-expected");
        row.createEl("label", { text: "Expected completion", attr: { for: "chem-nb-expected" } });
        expected = row.createEl("input", { type: "date", attr: { id: "chem-nb-expected" } });
        expected.value = (existing?.expected ?? previous?.expected ?? "").match(/^\d{4}-\d{2}-\d{2}$/) ? (existing?.expected ?? previous?.expected ?? "") : "";
        expected.addEventListener("input", () => (this.dirty = true));
      }
    }
    const actions = form.createDiv("chem-nb-checkin-actions");
    const save = actions.createEl("button", { cls: "mod-cta", text: existing ? "Save changes" : "Save check-in", attr: { type: "submit" } });
    actions.appendChild(status);
    const file = this.host.checkinFile(this.day);
    if (file) {
      const open = actions.createEl("button", { text: "Open the note", attr: { type: "button" } });
      open.addEventListener("click", () => void this.host.openFile(file));
    }
    save.addEventListener("click", async () => {
      const get = (k: string) =>
        fields
          .get(k)!
          .value.split("\n")
          .map((x) => x.replace(/^\s*[-*•]\s*/, "").trim())
          .filter(Boolean);
      const c: Checkin = { date: this.day, completed: get("completed"), working: get("working"), expected: expected.value, challenges: get("challenges"), support: get("support"), priorities: get("priorities") };
      try {
        save.disabled = true;
        await this.host.saveCheckin(c);
        this.dirty = false;
        new Notice(`Check-in for ${dayLabel(this.day)} saved`);
        await this.render();
      } catch (e) {
        new Notice(`Could not save: ${(e as Error).message}`);
        save.disabled = false;
      }
    });

    // ---- the weekly update
    const wk = root.createDiv("chem-nb-weekly");
    wk.createEl("h2", { text: "Weekly update" });
    const reportWeek = reportWindow(new Date(), this.host.endDay(), this.host.endHour());
    const choices: [string, Window][] = [[`Week ${windowLabel(reportWeek)}`, reportWeek]];
    const before = weekWindow(new Date(reportWeek.from.getTime() - 1), this.host.endDay(), this.host.endHour());
    choices.push([`Week before (${windowLabel(before)})`, before]);
    wk.createEl("p", { cls: "chem-nb-muted", text: "Written in your email format from this week's check-ins and what the notebook recorded (pages started and finished, yields, characterization). Edit it before sending." });
    const row = wk.createDiv("chem-nb-weekly-row");
    const select = row.createEl("select", { cls: "dropdown", attr: { "aria-label": "Which week" } });
    choices.forEach(([label], i) => select.createEl("option", { text: label, value: String(i) }));
    const write = row.createEl("button", { cls: "mod-cta", text: "Write the weekly update", attr: { type: "button" } });
    const out = wk.createDiv("chem-nb-weekly-out");
    write.addEventListener("click", async () => {
      write.disabled = true;
      try {
        const w = choices[parseInt(select.value, 10)][1];
        const { file, text, subject } = await this.host.writeWeekly(w);
        this.showEmail(out, file, text, subject);
      } catch (e) {
        new Notice(`Could not write the update: ${(e as Error).message}`);
      } finally {
        write.disabled = false;
      }
    });
  }

  private dueText(week: Window): string {
    const now = Date.now();
    if (now > week.to.getTime()) return "";
    const hours = (week.to.getTime() - now) / 3600_000;
    if (hours < 24) return `weekly update due today at ${week.to.getHours() % 12 || 12}:${String(week.to.getMinutes()).padStart(2, "0")} ${week.to.getHours() < 12 ? "am" : "pm"}`;
    const days = Math.ceil(hours / 24);
    return `weekly update due in ${days} day${days === 1 ? "" : "s"}`;
  }

  private showEmail(out: HTMLElement, file: TFile, text: string, subject: string): void {
    out.empty();
    const subj = out.createDiv("chem-nb-weekly-subject");
    subj.createSpan({ cls: "chem-nb-muted", text: "Subject: " });
    subj.createSpan({ text: subject });
    const ta = out.createEl("textarea", { cls: "chem-nb-weekly-text", attr: { rows: "24", "aria-label": "Weekly update email" } });
    ta.value = text;
    let timer: number | undefined;
    ta.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void this.host.saveWeeklyText(file, ta.value), 800);
    });
    const actions = out.createDiv("chem-nb-checkin-actions");
    const copy = actions.createEl("button", { cls: "mod-cta", text: "Copy email", attr: { type: "button" } });
    copy.addEventListener("click", async () => {
      await navigator.clipboard.writeText(ta.value);
      new Notice("Copied. Paste it into your email.");
    });
    const mail = actions.createEl("button", { text: "Open in my email app", attr: { type: "button" } });
    mail.addEventListener("click", () => {
      const to = this.host.supervisorEmail();
      window.open(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(ta.value)}`, "_self");
    });
    const open = actions.createEl("button", { text: "Open the saved note", attr: { type: "button" } });
    open.addEventListener("click", () => void this.host.openFile(file));
    actions.createSpan({ cls: "chem-nb-muted", text: `Saved as ${file.path}` });
  }
}
