/**
 * Keeps the activity record in the notebook folder (.chem-notebook/activity/YYYY-MM.jsonl), so the
 * weekly update knows what was done on which page, also when the notebook is opened on another computer.
 */
import { type App, normalizePath, TAbstractFile, TFile } from "obsidian";
import { type ActivityEvent, changedProps, changedSections, logMonths, mergeEdit, parseLog } from "./notes/activity.ts";

export const LOG_DIR = ".chem-notebook/activity";
const QUIET_MS = 90_000;

export class ActivityLog {
  private app: App;
  private enabled: () => boolean;
  private ignore: (path: string) => boolean;
  /** Properties and text of notes as last seen. */
  private props = new Map<string, Record<string, unknown>>();
  private texts = new Map<string, string>();
  private pending = new Map<string, { event: ActivityEvent; timer: number }>();
  private queue: ActivityEvent[] = [];
  private writing: Promise<void> = Promise.resolve();

  constructor(app: App, enabled: () => boolean, ignore: (path: string) => boolean) {
    this.app = app;
    this.enabled = enabled;
    this.ignore = ignore;
  }

  /** Remembers how every note looks now. Call when the vault is loaded. */
  start(register: (unsub: () => void) => void): void {
    for (const f of this.app.vault.getMarkdownFiles()) {
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      if (fm) this.props.set(f.path, strip(fm));
    }
    const on = <T extends unknown[]>(source: { on(name: string, cb: (...a: T) => unknown): unknown; offref(ref: unknown): void }, name: string, cb: (...a: T) => unknown) => {
      const ref = source.on(name, cb);
      register(() => source.offref(ref));
    };
    on(this.app.vault as never, "create", (f: TAbstractFile) => {
      if (f instanceof TFile && this.wanted(f.path)) this.add({ t: now(), kind: "create", path: f.path });
    });
    on(this.app.vault as never, "delete", (f: TAbstractFile) => {
      if (!(f instanceof TFile) || !this.wanted(f.path)) return;
      this.flushOne(f.path);
      this.props.delete(f.path);
      this.texts.delete(f.path);
      this.add({ t: now(), kind: "delete", path: f.path });
    });
    on(this.app.vault as never, "rename", (f: TAbstractFile, from: string) => {
      if (!(f instanceof TFile) || !this.wanted(f.path)) return;
      this.flushOne(from);
      for (const m of [this.props, this.texts] as Map<string, unknown>[]) {
        if (m.has(from)) {
          m.set(f.path, m.get(from));
          m.delete(from);
        }
      }
      this.add({ t: now(), kind: "rename", path: f.path, from });
    });
    on(this.app.workspace as never, "file-open", (f: TFile | null) => {
      if (f && f.extension === "md" && this.wanted(f.path)) void this.app.vault.cachedRead(f).then((t) => this.texts.set(f.path, t));
    });
    on(this.app.metadataCache as never, "changed", (f: TFile, data: string) => {
      if (!this.wanted(f.path)) return;
      const fm = strip(this.app.metadataCache.getFileCache(f)?.frontmatter ?? {});
      const before = this.props.get(f.path);
      const oldText = this.texts.get(f.path);
      this.props.set(f.path, fm);
      this.texts.set(f.path, data);
      if (!this.enabled()) return;
      const props = before ? changedProps(before, fm) : {};
      const sections = oldText !== undefined ? changedSections(oldText, data) : [];
      if (oldText !== undefined && oldText === data) return;
      this.edit({ t: now(), kind: "edit", path: f.path, sections: sections.length ? sections : undefined, props: Object.keys(props).length ? props : undefined });
    });
  }

  private wanted(path: string): boolean {
    return !path.startsWith(".") && !path.includes("/.") && !this.ignore(path);
  }

  private edit(e: ActivityEvent): void {
    const p = this.pending.get(e.path);
    if (p) window.clearTimeout(p.timer);
    const event = p ? mergeEdit(p.event, e) : e;
    this.pending.set(e.path, { event, timer: window.setTimeout(() => this.flushOne(e.path), QUIET_MS) });
  }

  private flushOne(path: string): void {
    const p = this.pending.get(path);
    if (!p) return;
    window.clearTimeout(p.timer);
    this.pending.delete(path);
    this.add(p.event);
  }

  /** Writes pending edits now (on unload, and before a weekly update). */
  async flush(): Promise<void> {
    for (const path of [...this.pending.keys()]) this.flushOne(path);
    await this.writing;
  }

  private add(e: ActivityEvent): void {
    if (!this.enabled()) return;
    this.queue.push(e);
    this.writing = this.writing.then(() => this.write()).catch((err) => console.error("Chem Notebook activity log:", err));
  }

  private async write(): Promise<void> {
    const batch = this.queue.splice(0);
    if (!batch.length) return;
    const adapter = this.app.vault.adapter;
    for (const dir of [".chem-notebook", LOG_DIR]) if (!(await adapter.exists(dir))) await adapter.mkdir(dir);
    const byMonth = new Map<string, ActivityEvent[]>();
    for (const e of batch) {
      const m = e.t.slice(0, 7);
      byMonth.set(m, [...(byMonth.get(m) ?? []), e]);
    }
    for (const [m, events] of byMonth) {
      const path = normalizePath(`${LOG_DIR}/${m}.jsonl`);
      const lines = events.map((e) => JSON.stringify(e)).join("\n") + "\n";
      const old = (await adapter.exists(path)) ? await adapter.read(path) : "";
      await adapter.write(path, old + (old && !old.endsWith("\n") ? "\n" : "") + lines);
    }
  }

  /** Events between two times, read from the monthly files. */
  async read(from: Date, to: Date): Promise<ActivityEvent[]> {
    await this.flush();
    const out: ActivityEvent[] = [];
    for (const m of logMonths(from, to)) {
      const path = normalizePath(`${LOG_DIR}/${m}.jsonl`);
      if (await this.app.vault.adapter.exists(path)) out.push(...parseLog(await this.app.vault.adapter.read(path)));
    }
    return out.filter((e) => {
      const t = Date.parse(e.t);
      return t >= from.getTime() && t < to.getTime();
    });
  }
}

function now(): string {
  return new Date().toISOString();
}

function strip(fm: Record<string, unknown>): Record<string, unknown> {
  const { position: _p, ...rest } = fm as Record<string, unknown> & { position?: unknown };
  return JSON.parse(JSON.stringify(rest)) as Record<string, unknown>;
}
